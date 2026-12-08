/**
 * Beauty Bar Varna – Cloudflare Worker (сайт, онлайн записване и админ панел).
 * Данни: Cloudflare D1 (binding DB). Статични файлове: env.ASSETS.
 *
 * Променливи/тайни (wrangler secret put ...):
 *   ADMIN_USER (по подразбиране beautybar), ADMIN_PASSWORD, RESEND_API_KEY, MAIL_FROM, NOTIFY_EMAIL, SITE_URL, NOINDEX
 */
import config from './config.json';
import catalog from './services.json';

const servicesById = new Map(catalog.services.map((s) => [s.id, s]));
const catsById = new Map(catalog.categories.map((c) => [c.id, c]));
/** почивка след услугата: services.json -> услуга.buffer, иначе категория.buffer, иначе config.bufferMinutes */
function bufferOf(s) {
  if (typeof s.buffer === 'number') return s.buffer;
  const c = catsById.get(s.cat);
  if (c && typeof c.buffer === 'number') return c.buffer;
  return config.bufferMinutes || 0;
}
const staffById = new Map(config.staff.map((s) => [s.id, s]));

/* ---------- време ---------- */
const TZ = config.timezone || 'Europe/Sofia';
const tzFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
function nowLocal() {
  const p = Object.fromEntries(tzFmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function validDate(s) {
  if (!DATE_RE.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
function weekday(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
function addDays(s, n) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
function toHHMM(min) {
  return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
}

/* ---------- база данни ---------- */
function rowToBooking(r) {
  if (!r) return null;
  let ids;
  try { ids = JSON.parse(r.serviceIds || '[]'); } catch (e) { ids = []; }
  return { ...r, serviceIds: ids.length ? ids : [r.serviceId] };
}
async function confirmedBetween(env, from, to) {
  const { results } = await env.DB.prepare(
    "SELECT id, date, staffId, start, end, buf FROM bookings WHERE status = 'confirmed' AND date >= ?1 AND date <= ?2"
  ).bind(from, to).all();
  return results || [];
}
async function blocksBetween(env, from, to) {
  const { results } = await env.DB.prepare('SELECT * FROM blocks WHERE date >= ?1 AND date <= ?2 ORDER BY date, start').bind(from, to).all();
  return results || [];
}
/** заети интервали: потвърдени часове + затворено време (staffId 'all' = за всички) */
async function busyBetween(env, from, to) {
  const [bk, bl] = await Promise.all([confirmedBetween(env, from, to), blocksBetween(env, from, to)]);
  const out = bk.slice();
  for (const b of bl) {
    const ids = b.staffId === 'all' ? config.staff.map((s) => s.id) : [b.staffId];
    for (const id of ids) out.push({ id: 'blk:' + b.id, date: b.date, staffId: id, start: b.start, end: b.end, buf: 0, block: true });
  }
  return out;
}
async function findBy(env, col, val) {
  const r = await env.DB.prepare(`SELECT * FROM bookings WHERE ${col} = ?1 LIMIT 1`).bind(val).first();
  return rowToBooking(r);
}

/* ---------- свободни часове ---------- */
const BUFFER = config.bufferMinutes || 0;
const STEP = config.slotStepMinutes || 15;

function dayWindow(date) {
  if (config.holidays && config.holidays.includes(date)) return null;
  const h = config.hours[String(weekday(date))];
  return h ? [toMin(h[0]), toMin(h[1])] : null;
}
function activeBookings(all, date, staffId) {
  return all.filter((b) => b.date === date && b.staffId === staffId);
}
function isFree(all, date, staffId, start, dur, buf) {
  const end = start + dur + buf;
  return !activeBookings(all, date, staffId).some((b) => start < b.end + (b.buf ?? BUFFER) && b.start < end);
}
function dateAllowed(date) {
  const now = nowLocal();
  if (date < now.date) return false;
  return date <= addDays(now.date, config.maxDaysAhead || 60);
}
/** all = потвърдени записвания (поне за date). Връща [{time, staff:[...]}] */
function slotsFor(all, service, date, staffChoice) {
  const win = dayWindow(date);
  if (!win || !dateAllowed(date)) return [];
  const now = nowLocal();
  const minStart = date === now.date ? now.minutes + (config.minLeadMinutes || 0) : 0;
  const candidates = staffChoice && staffChoice !== 'any' ? [staffChoice] : config.staff.map((s) => s.id);
  const out = [];
  for (let s = win[0]; s + service.dur <= win[1]; s += STEP) {
    if (s < minStart) continue;
    const free = candidates.filter((id) => isFree(all, date, id, s, service.dur, service.buf));
    if (free.length) out.push({ time: toHHMM(s), staff: free });
  }
  return out;
}
function parseServices(raw) {
  const ids = [...new Set((Array.isArray(raw) ? raw : String(raw || '').split(',')).map((x) => String(x).trim()).filter(Boolean))];
  if (!ids.length || ids.length > 6) return null;
  const list = ids.map((id) => servicesById.get(id));
  if (list.some((x) => !x)) return null;
  return { ids, list, dur: list.reduce((a, x) => a + x.dur, 0), price: list.reduce((a, x) => a + (x.price || 0), 0), buf: Math.max(...list.map(bufferOf)) };
}
function pickStaff(all, freeIds, date) {
  return freeIds
    .map((id) => ({ id, n: activeBookings(all, date, id).filter((b) => !b.block).length }))
    .sort((a, b) => a.n - b.n)[0].id;
}

/** минути от сега до началото на часа (отрицателно = минал) */
function minutesUntil(b) {
  const now = nowLocal();
  const days = Math.round((Date.UTC(...b.date.split('-').map((x, i) => (i === 1 ? x - 1 : +x))) - Date.UTC(...now.date.split('-').map((x, i) => (i === 1 ? x - 1 : +x)))) / 86400000);
  return days * 1440 + b.start - now.minutes;
}

/* ---------- имейли ---------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
async function sendMail(env, to, subject, html) {
  const key = env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail:изключен] до ${to}: ${subject}`);
    return;
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.MAIL_FROM || 'Beauty Bar <onboarding@resend.dev>', to: [to], subject, html }),
    });
    if (!r.ok) console.error('[mail] грешка', r.status, await r.text());
  } catch (e) {
    console.error('[mail] грешка', e.message);
  }
}
const T = {
  bg: {
    subject: 'Потвърдено записване – Beauty Bar Varna',
    hello: 'Здравейте',
    ok: 'Вашият час е потвърден.',
    service: 'Услуга', staff: 'Специалист', when: 'Дата и час', price: 'Цена',
    addr: 'Адрес', cancel: 'Ако не можете да дойдете, отменете часа поне 24 часа предварително:',
    cancelLink: 'Отмяна на час',
  },
  en: {
    subject: 'Booking confirmed – Beauty Bar Varna',
    hello: 'Hello',
    ok: 'Your appointment is confirmed.',
    service: 'Service', staff: 'Specialist', when: 'Date & time', price: 'Price',
    addr: 'Address', cancel: 'If you cannot make it, please cancel at least 24 hours in advance:',
    cancelLink: 'Cancel appointment',
  },
};
function bookingLines(b, lang) {
  const pk = parseServices(b.serviceIds || [b.serviceId]);
  const st = staffById.get(b.staffId);
  return {
    sv: pk ? pk.list.map((x) => x.name[lang]).join(' + ') : String(b.serviceId),
    st: st ? st.name[lang] : String(b.staffId),
    when: `${b.date} ${toHHMM(b.start)}`,
    price: pk && pk.price ? `${pk.price} €` : '—',
  };
}
function notifyBooking(env, b, opts = {}) {
  const siteUrl = (env.SITE_URL || '').replace(/\/$/, '');
  const lang = b.lang === 'en' ? 'en' : 'bg';
  const t = T[lang];
  const l = bookingLines(b, lang);
  const cancelUrl = `${siteUrl}${lang === 'en' ? '/en' : ''}/cancel.html?token=${b.token}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px">
    <h2>Beauty Bar Varna</h2><p>${t.hello}, ${esc(b.name)}! ${t.ok}</p>
    <table cellpadding="6" style="border-collapse:collapse">
      <tr><td><b>${t.service}</b></td><td>${esc(l.sv)}</td></tr>
      <tr><td><b>${t.staff}</b></td><td>${esc(l.st)}</td></tr>
      <tr><td><b>${t.when}</b></td><td>${esc(l.when)}</td></tr>
      <tr><td><b>${t.price}</b></td><td>${esc(l.price)}</td></tr>
      <tr><td><b>${t.addr}</b></td><td>${esc(config.salon.address[lang])}</td></tr>
    </table>
    <p>${t.cancel} <a href="${cancelUrl}">${t.cancelLink}</a></p></div>`;
  return Promise.all([
    sendMail(env, b.email, t.subject, html),
    opts.ownerCopy !== false && announce(env, b, 'new'),
  ]);
}

/* ---------- имейл до салона (кратка тема – чете се направо в известието на телефона) ---------- */
const DOW_BG = ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const MON_BG = ['яну', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
function whenBg(date, start) {
  const today = nowLocal().date;
  const rel = date === today ? 'днес' : date === addDays(today, 1) ? 'утре' : '';
  const [, m, d] = date.split('-').map(Number);
  return (rel || DOW_BG[weekday(date)] + ' ' + d + ' ' + MON_BG[m - 1]) + ', ' + toHHMM(start);
}
function ownerMail(env, b, kind) {
  const lb = bookingLines(b, 'bg');
  const site = (env.SITE_URL || '').replace(/\/$/, '');
  const head = kind === 'late' ? 'Късна отмяна' : kind === 'cancel' ? 'Отменен час' : kind === 'move' ? 'Преместен час' : 'Нов час';
  const subject = `${kind === 'new' ? '🌸' : kind === 'move' ? '↻' : '✖'} ${head}: ${b.name} – ${whenBg(b.date, b.start)} (${lb.st})`;
  const row = (k, v) => (v ? `<tr><td style="padding:6px 14px 6px 0;color:#6e5d54;white-space:nowrap">${k}</td><td style="padding:6px 0">${v}</td></tr>` : '');
  const tel = String(b.phone || '').replace(/[^\d+]/g, '');
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;color:#3d322c">
    <div style="background:#3d322c;color:#fff;border-radius:14px 14px 0 0;padding:18px 20px">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#b98d52">${head} · ${esc(lb.st)}</div>
      <div style="font-family:Georgia,serif;font-size:26px;margin-top:6px${kind === 'cancel' || kind === 'late' ? ';text-decoration:line-through' : ''}">${esc(whenBg(b.date, b.start))}–${toHHMM(b.end)}</div>
    </div>
    <div style="background:#faf7f2;border-radius:0 0 14px 14px;padding:14px 20px 18px">
      <table style="border-collapse:collapse;font-size:15px">
        ${b._from ? row('Беше', '<s>' + esc(whenBg(b._from.date, b._from.start)) + '</s>') : ''}
        ${row('Клиентка', '<b>' + esc(b.name) + '</b>')}
        ${row('Телефон', b.phone ? `<a href="tel:${tel}" style="color:#a35a4e">${esc(b.phone)}</a>` : '')}
        ${row('Имейл', esc(b.email || ''))}
        ${row('Услуга', esc(lb.sv))}
        ${row('Цена', lb.price !== '—' ? esc(lb.price) : '')}
        ${row('Бележка', esc(b.note || ''))}
      </table>
      ${site ? `<p style="margin:16px 0 0"><a href="${site}/admin/" style="display:inline-block;background:#a35a4e;color:#fff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:bold">Отвори графика</a></p>` : ''}
    </div></div>`;
  return sendMail(env, env.NOTIFY_EMAIL || config.salon.email, subject, html);
}

/* ---------- известия: събития + push към телефоните (Web Push, без външни услуги) ---------- */
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** VAPID ключове: генерират се веднъж и се пазят в базата (таблица settings) */
async function vapidKeys(env) {
  const row = await env.DB.prepare("SELECT v FROM settings WHERE k = 'vapid'").first();
  if (row) return JSON.parse(row.v);
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const pub = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));
  const v = { jwk, pub };
  await env.DB.prepare("INSERT OR IGNORE INTO settings (k, v) VALUES ('vapid', ?1)").bind(JSON.stringify(v)).run();
  // ако друга заявка е записала ключ междувременно – ползваме нейния
  return JSON.parse((await env.DB.prepare("SELECT v FROM settings WHERE k = 'vapid'").first()).v);
}
async function vapidAuth(env, endpoint) {
  const { jwk, pub } = await vapidKeys(env);
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const unsigned = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({
    aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:' + config.salon.email,
  });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(unsigned));
  return `vapid t=${unsigned}.${b64u(sig)}, k=${pub}`;
}
/** празно push съобщение – телефонът сам изтегля текста от /api/push/inbox (затова не е нужно криптиране) */
async function sendPush(env, row) {
  try {
    const r = await fetch(row.endpoint, {
      method: 'POST',
      headers: { TTL: '86400', Urgency: 'high', Authorization: await vapidAuth(env, row.endpoint), 'Content-Length': '0' },
    });
    if (r.status === 404 || r.status === 410) await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?1').bind(row.endpoint).run();
    else if (!r.ok) console.error('[push]', r.status, await r.text());
  } catch (e) { console.error('[push]', e.message); }
}
/** записва събитие (за панела и за телефоните) и праща push */
async function notice(env, b, kind) {
  const lb = bookingLines(b, 'bg');
  const n = {
    id: randHex(8), createdAt: new Date().toISOString(), staffId: b.staffId, kind, bookingId: b.id, date: b.date,
    title: `${kind === 'late' ? 'Късна отмяна' : kind === 'cancel' ? 'Отменен час' : kind === 'move' ? 'Преместен час' : 'Нов час'} · ${lb.st}`,
    body: `${b.name} – ${whenBg(b.date, b.start)}\n${lb.sv}`,
  };
  await env.DB.prepare('INSERT INTO notices (id, createdAt, staffId, kind, bookingId, date, title, body) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)')
    .bind(n.id, n.createdAt, n.staffId, n.kind, n.bookingId, n.date, n.title, n.body).run();
  await env.DB.prepare('DELETE FROM notices WHERE createdAt < ?1').bind(new Date(Date.now() - 30 * 86400000).toISOString()).run();
  const { results } = await env.DB.prepare("SELECT * FROM push_subs WHERE staffId = 'all' OR staffId = ?1").bind(b.staffId).all();
  await Promise.all((results || []).map((row) => sendPush(env, row)));
}
/** нови часове + имейл до салона; грешка в известията не бива да чупи записването */
function announce(env, b, kind) {
  return Promise.all([ownerMail(env, b, kind), notice(env, b, kind).catch((e) => console.error('[notice]', e.message))]);
}

/* ---------- списък за изчакване ----------
 * Когато в даден ден се освободи място (отказ, преместване), всички чакащи за този ден,
 * за чиито процедури вече има свободен час, получават имейл. Всяка – само веднъж. */
const WL_TXT = {
  bg: { subj: 'Освободи се час в Beauty Bar', hi: 'Здравейте', body: 'Освободи се място на', tail: 'Часовете се дават на първата, която се запише – побързайте!', btn: 'Запишете се', svc: 'Процедура' },
  en: { subj: 'A spot opened up at Beauty Bar', hi: 'Hello', body: 'A spot just opened up on', tail: 'The first person to book gets it – be quick!', btn: 'Book now', svc: 'Treatment' },
};
async function waitlistFreed(env, date) {
  try {
    if (!date || date < nowLocal().date) return;
    const { results } = await env.DB.prepare('SELECT * FROM waitlist WHERE date = ?1 AND notifiedAt IS NULL ORDER BY createdAt').bind(date).all();
    if (!results || !results.length) return;
    const all = await busyBetween(env, date, date);
    const site = (env.SITE_URL || '').replace(/\/$/, '');
    for (const w of results) {
      const sv = parseServices(JSON.parse(w.serviceIds || '[]'));
      if (!sv || !slotsFor(all, sv, date, w.staffId).length) continue;
      const lang = w.lang === 'en' ? 'en' : 'bg';
      const t = WL_TXT[lang];
      const when = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'bg-BG', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
      const link = `${site}${lang === 'en' ? '/en' : ''}/?s=${encodeURIComponent(sv.ids[0])}#book`;
      const html = `<div style="font-family:Arial,sans-serif;max-width:520px;color:#3d322c">
        <h2 style="font-family:Georgia,serif;font-weight:normal">Beauty Bar Varna</h2>
        <p>${t.hi}, ${esc(w.name)}! ${t.body} <b>${esc(when)}</b>.</p>
        <p>${t.svc}: ${esc(sv.list.map((x) => x.name[lang]).join(' + '))}</p>
        <p style="margin:20px 0"><a href="${link}" style="display:inline-block;background:#a35a4e;color:#fff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:bold">${t.btn}</a></p>
        <p style="color:#6e5d54;font-size:13px">${t.tail}</p></div>`;
      await env.DB.prepare('UPDATE waitlist SET notifiedAt = ?1 WHERE id = ?2').bind(new Date().toISOString(), w.id).run();
      await sendMail(env, w.email, t.subj, html);
    }
  } catch (e) { console.error('[waitlist]', e.message); }
}

/* ---------- статистика за месец (админ) ---------- */
function phoneKey(b) {
  const d = String(b.phone || '').replace(/\D/g, '').slice(-9);
  return d.length >= 6 ? 'p' + d : b.email ? 'e' + String(b.email).trim().toLowerCase() : '';
}
async function monthStats(env, month) {
  const from = `${month}-01`, to = `${month}-31`;
  const [{ results }, { results: before }] = await Promise.all([
    env.DB.prepare('SELECT * FROM bookings WHERE date >= ?1 AND date <= ?2').bind(from, to).all(),
    env.DB.prepare("SELECT phone, email FROM bookings WHERE date < ?1 AND status IN ('confirmed', 'noshow')").bind(from).all(),
  ]);
  const seen = new Set((before || []).map(phoneKey).filter(Boolean));
  const rows = results || [];
  const out = { month, count: 0, revenue: 0, minutes: 0, noshow: 0, cancelled: 0, online: 0, manual: 0, newClients: 0, returning: 0,
    capacity: 0, byService: {}, byStaff: {}, byDow: [0, 0, 0, 0, 0, 0, 0], byDay: {} };
  for (const st of config.staff) out.byStaff[st.id] = { count: 0, revenue: 0, minutes: 0 };
  for (let d = 1; d <= 31; d++) {
    const date = `${month}-${String(d).padStart(2, '0')}`;
    if (!validDate(date)) break;
    out.byDay[date] = 0;
    const w = dayWindow(date);
    if (w) out.capacity += (w[1] - w[0]) * config.staff.length;
  }
  const clients = new Map();
  for (const b of rows) {
    if (b.status === 'cancelled') { out.cancelled++; continue; }
    if (b.status === 'noshow') { out.noshow++; continue; }
    const pk = parseServices(rowToBooking(b).serviceIds);
    const price = pk ? pk.price : 0, mins = b.end - b.start;
    out.count++; out.revenue += price; out.minutes += mins;
    if (b.src) out.online++; else out.manual++;
    const s = out.byStaff[b.staffId] || (out.byStaff[b.staffId] = { count: 0, revenue: 0, minutes: 0 });
    s.count++; s.revenue += price; s.minutes += mins;
    if (pk) for (const x of pk.list) {
      const e = out.byService[x.id] || (out.byService[x.id] = { name: x.name.bg, count: 0, revenue: 0 });
      e.count++; e.revenue += x.price || 0;
    }
    out.byDow[weekday(b.date)]++;
    out.byDay[b.date] = (out.byDay[b.date] || 0) + 1;
    const k = phoneKey(b);
    if (k && !clients.has(k)) clients.set(k, seen.has(k));
  }
  for (const v of clients.values()) if (v) out.returning++; else out.newClients++;
  out.byService = Object.entries(out.byService).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.count - a.count || b.revenue - a.revenue);
  return out;
}
function csvCell(v) {
  const t = String(v == null ? '' : v);
  // защита от формули в Excel; телефон като „+359 888…“ остава както е
  const risky = /^[=@]/.test(t) || /^[+-](?![\d\s()]+$)/.test(t);
  return /[",;\n\r]/.test(t) || risky ? '"' + (risky ? "'" : '') + t.replace(/"/g, '""') + '"' : t;
}

/* ---------- помощни за HTTP ---------- */
function secHeaders(env) {
  const h = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy':
      "default-src 'self'; img-src 'self' data: https://*.googleusercontent.com; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-src https://www.openstreetmap.org; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  };
  if (env.NOINDEX) h['X-Robots-Tag'] = 'noindex, nofollow';
  return h;
}
function json(env, code, obj) {
  return new Response(JSON.stringify(obj), {
    status: code,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...secHeaders(env) },
  });
}
function unauthorized(env) {
  return new Response('Unauthorized', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Beauty Bar admin"', 'Content-Type': 'text/plain; charset=utf-8', ...secHeaders(env) },
  });
}
async function readBody(req) {
  const text = await req.text();
  if (text.length > 20000) throw new Error('too large');
  return JSON.parse(text || '{}');
}
function clientIp(req) {
  return req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
}
// Ограничение на заявките (в паметта на изолата – „най-добро усилие“)
const hits = new Map();
function rateLimited(key, max, windowMs) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  return arr.length > max;
}
function randHex(bytes) {
  const a = crypto.getRandomValues(new Uint8Array(bytes));
  return [...a].map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function sha256(s) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
}
/* защита от налучкване на паролата: брои се всяка РАЗЛИЧНА грешна комбинация от един IP за 15 мин.
   (браузърът праща една и съща грешна парола за страницата, стиловете и скрипта – това е един опит) */
const adminFails = new Map(); // ip -> Map(хеш на комбинацията -> време)
const FAIL_WINDOW = 15 * 60000, FAIL_MAX = 10;
function failsOf(ip) {
  const now = Date.now();
  const m = adminFails.get(ip) || new Map();
  for (const [k, t] of m) if (now - t > FAIL_WINDOW) m.delete(k);
  if (adminFails.size > 5000) for (const [k, v] of adminFails) if (!v.size) adminFails.delete(k);
  return m;
}
/** 'ok' | 'no' (грешни/липсващи данни) | 'locked' (твърде много опити) */
async function adminAuth(req, env) {
  const pw = env.ADMIN_PASSWORD;
  if (!pw) return 'no';
  const h = req.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return 'no';
  const ip = clientIp(req);
  const fails = failsOf(ip);
  if (fails.size >= FAIL_MAX) return 'locked';
  if (await checkPw(h, pw, env)) return 'ok';
  fails.set(h.slice(6, 200), Date.now());
  adminFails.set(ip, fails);
  return fails.size >= FAIL_MAX ? 'locked' : 'no';
}
function lockedResponse(env) {
  return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Изчакайте</title>' +
    '<body style="font-family:system-ui,sans-serif;background:#faf7f2;color:#3d322c;display:grid;place-items:center;min-height:90vh;text-align:center">' +
    '<div><h1 style="font-family:Georgia,serif;font-weight:normal">Твърде много опити</h1><p>Входът е заключен за 15 минути. Проверете потребителя и паролата и опитайте отново по-късно.</p></div>', {
    status: 429, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Retry-After': '900', ...secHeaders(env) },
  });
}
async function checkPw(h, pw, env) {
  let decoded;
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(h.slice(6)), (c) => c.charCodeAt(0)));
  } catch (e) { return false; }
  const i = decoded.indexOf(':');
  // потребител: ADMIN_USER (по подразбиране „beautybar“), без значение главни/малки букви
  const user = decoded.slice(0, i).trim().toLowerCase();
  const given = decoded.slice(i + 1);
  const a = await sha256(user + '\n' + given);
  const b = await sha256(String(env.ADMIN_USER || 'beautybar').trim().toLowerCase() + '\n' + pw);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function publicBooking(b, lang) {
  const l = bookingLines(b, lang === 'en' ? 'en' : 'bg');
  return { id: b.id, date: b.date, time: toHHMM(b.start), service: l.sv, staff: l.st, price: l.price, status: b.status };
}

/* ---------- защита от масово записване (невидима за клиентите) ---------- */
const LIM = { perSource10min: 4, perSourceDay: 8, perPhoneUpcoming: 6, ...(config.antiSpam || {}) };
/** анонимен отпечатък на източника (хеш на IP; за IPv6 – мрежата /64, за да не се заобикаля със смяна на адреса), без да пазим самия IP */
async function sourceId(req, env) {
  let ip = clientIp(req);
  if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':') + '::/64';
  const raw = ip + '|' + (env.CAL_SECRET || env.ADMIN_PASSWORD || 'bb');
  return [...(await sha256(raw)).slice(0, 10)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const digitsOf = (s) => String(s || '').replace(/\D/g, '').replace(/^(359|0)/, '');
/** връща код на грешка, ако е надвишен лимит, иначе null */
async function overLimit(env, src, phone, email) {
  const now = Date.now();
  const dayAgo = new Date(now - 86400000).toISOString();
  const tenAgo = new Date(now - 600000).toISOString();
  const { results: bySrc } = await env.DB.prepare('SELECT createdAt FROM bookings WHERE src = ?1 AND createdAt >= ?2').bind(src, dayAgo).all();
  const list = bySrc || [];
  if (list.length >= LIM.perSourceDay || list.filter((b) => b.createdAt >= tenAgo).length >= LIM.perSource10min) return 'limit_source';
  const today = nowLocal().date;
  const { results: up } = await env.DB.prepare("SELECT phone, email FROM bookings WHERE status = 'confirmed' AND date >= ?1").bind(today).all();
  const ph = digitsOf(phone), em = String(email).toLowerCase();
  const mine = (up || []).filter((b) => (ph.length >= 6 && digitsOf(b.phone) === ph) || (em && String(b.email).toLowerCase() === em));
  if (mine.length >= LIM.perPhoneUpcoming) return 'limit_phone';
  return null;
}

/* ---------- админ: помощни ---------- */
function adminBooking(b) {
  const pk = parseServices(b.serviceIds || [b.serviceId]);
  return {
    id: b.id, date: b.date, start: b.start, end: b.end, buf: b.buf ?? BUFFER, staffId: b.staffId,
    serviceIds: pk ? pk.ids : [b.serviceId], service: bookingLines(b, 'bg').sv, price: pk ? pk.price : 0,
    name: b.name, phone: b.phone, email: b.email, note: b.note, status: b.status,
    createdAt: b.createdAt, src: b.src || '',
  };
}
/** null = свободно; 'busy' = застъпва се с друг час/затворено; 'hours' = извън работното време */
async function checkSpot(env, date, staffId, start, dur, buf, ignoreId) {
  const all = (await busyBetween(env, date, date)).filter((b) => b.id !== ignoreId);
  if (!isFree(all, date, staffId, start, dur, buf || 0)) return 'busy';
  const win = dayWindow(date);
  if (!win || start < win[0] || start + dur > win[1]) return 'hours';
  return null;
}
const TC = {
  bg: {
    cancelSubj: 'Часът ви е отменен – Beauty Bar Varna',
    cancelTxt: 'За съжаление се налага да отменим часа ви:',
    moveSubj: 'Часът ви е преместен – Beauty Bar Varna',
    moveTxt: 'Часът ви беше преместен. Новите детайли са:',
    selfMoveTxt: 'Преместихте часа си успешно. Новите детайли са:',
    sorry: 'Извиняваме се за неудобството. За нов час: ',
    bookAgain: 'запишете се онлайн', orCall: 'или ни се обадете на',
  },
  en: {
    cancelSubj: 'Your appointment was cancelled – Beauty Bar Varna',
    cancelTxt: 'Unfortunately we have to cancel your appointment:',
    moveSubj: 'Your appointment was moved – Beauty Bar Varna',
    moveTxt: 'Your appointment has been moved. The new details are:',
    selfMoveTxt: 'You have moved your appointment. The new details are:',
    sorry: 'We apologise for the inconvenience. To book again: ',
    bookAgain: 'book online', orCall: 'or call us at',
  },
};
function notifyClient(env, b, kind, message) {
  const lang = b.lang === 'en' ? 'en' : 'bg';
  const t = { ...T[lang], ...TC[lang] };
  const l = bookingLines(b, lang);
  const site = (env.SITE_URL || '').replace(/\/$/, '');
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;color:#3d322c">
    <h2 style="font-family:Georgia,serif;font-weight:normal">Beauty Bar Varna</h2>
    <p>${t.hello}, ${esc(b.name)}! ${kind === 'cancel' ? t.cancelTxt : kind === 'self-move' ? t.selfMoveTxt : t.moveTxt}</p>
    <table cellpadding="6" style="border-collapse:collapse">
      <tr><td><b>${t.service}</b></td><td>${esc(l.sv)}</td></tr>
      <tr><td><b>${t.staff}</b></td><td>${esc(l.st)}</td></tr>
      <tr><td><b>${t.when}</b></td><td>${kind === 'cancel' ? '<s>' + esc(l.when) + '</s>' : '<b>' + esc(l.when) + '</b>'}</td></tr>
    </table>
    ${message ? `<p style="background:#f5efe6;padding:12px 14px;border-radius:10px">${esc(message).replace(/\n/g, '<br>')}</p>` : ''}
    ${kind === 'cancel'
      ? `<p>${t.sorry}<a href="${site}${lang === 'en' ? '/en' : ''}/#book">${t.bookAgain}</a> ${t.orCall} ${esc(config.salon.phone)}.</p>`
      : `<p>${t.cancel} <a href="${site}${lang === 'en' ? '/en' : ''}/cancel.html?token=${b.token}">${t.cancelLink}</a></p>`}
  </div>`;
  return sendMail(env, b.email, kind === 'cancel' ? t.cancelSubj : t.moveSubj, html);
}

/* ---------- календар (.ics) за Google Calendar / Apple / Outlook ---------- */
async function calToken(env, id) {
  const secret = env.CAL_SECRET || env.ADMIN_PASSWORD || '';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('cal:' + id)));
  return [...sig.slice(0, 16)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
function icsText(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
/** сгъва редовете на 75 байта (RFC 5545), без да реже UTF-8 символи */
function icsFold(line) {
  const enc = new TextEncoder();
  const out = [];
  let cur = '';
  let n = 0;
  for (const ch of line) {
    const len = enc.encode(ch).length;
    if (n + len > (out.length ? 74 : 75)) { out.push(cur); cur = ''; n = 0; }
    cur += ch; n += len;
  }
  out.push(cur);
  return out.join('\r\n ');
}
function icsDT(date, min) {
  return date.replace(/-/g, '') + 'T' + toHHMM(Math.min(min, 1439)).replace(':', '') + (min >= 1440 ? '59' : '00');
}
async function calendarFeed(env, id) {
  const from = addDays(nowLocal().date, -60);
  const to = addDays(nowLocal().date, 365);
  const [{ results }, blocks] = await Promise.all([
    env.DB.prepare("SELECT * FROM bookings WHERE status = 'confirmed' AND date >= ?1 AND date <= ?2").bind(from, to).all(),
    blocksBetween(env, from, to),
  ]);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const st = staffById.get(id);
  const L = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Beauty Bar Varna//Admin//BG', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:' + icsText('Beauty Bar' + (st ? ' – ' + st.name.bg : '')), 'X-WR-TIMEZONE:' + TZ,
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Sofia',
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0300', 'TZNAME:EEST', 'DTSTART:19700329T030000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0200', 'TZNAME:EET', 'DTSTART:19701025T040000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
    'END:VTIMEZONE',
  ];
  for (const b of (results || []).map(rowToBooking)) {
    if (id !== 'all' && b.staffId !== id) continue;
    const l = bookingLines(b, 'bg');
    const desc = [l.sv, b.phone && 'Тел: ' + b.phone, b.email && 'Имейл: ' + b.email, l.price !== '—' && 'Цена: ' + l.price, b.note && 'Бележка: ' + b.note]
      .filter(Boolean).join('\n');
    L.push('BEGIN:VEVENT', `UID:${b.id}@beautybar-varna`, 'DTSTAMP:' + stamp,
      `DTSTART;TZID=${TZ}:${icsDT(b.date, b.start)}`, `DTEND;TZID=${TZ}:${icsDT(b.date, b.end)}`,
      'SUMMARY:' + icsText(`${b.name} · ${l.sv}${id === 'all' ? ' (' + l.st + ')' : ''}`),
      'DESCRIPTION:' + icsText(desc), 'LOCATION:' + icsText(config.salon.address.bg), 'END:VEVENT');
  }
  for (const k of blocks) {
    if (id !== 'all' && k.staffId !== id && k.staffId !== 'all') continue;
    const who = k.staffId === 'all' ? 'салонът' : (staffById.get(k.staffId) || { name: { bg: k.staffId } }).name.bg;
    const allDay = k.start === 0 && k.end >= 1440;
    L.push('BEGIN:VEVENT', `UID:blk-${k.id}@beautybar-varna`, 'DTSTAMP:' + stamp,
      ...(allDay
        ? ['DTSTART;VALUE=DATE:' + k.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addDays(k.date, 1).replace(/-/g, '')]
        : [`DTSTART;TZID=${TZ}:${icsDT(k.date, k.start)}`, `DTEND;TZID=${TZ}:${icsDT(k.date, k.end)}`]),
      'SUMMARY:' + icsText('Затворено' + (id === 'all' ? ' – ' + who : '') + (k.reason ? ': ' + k.reason : '')), 'TRANSP:OPAQUE', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(icsFold).join('\r\n') + '\r\n';
}

/* ---------- отзиви от Google (Places API New) ----------
 * Тайни: GOOGLE_PLACES_KEY (задължително), GOOGLE_PLACE_ID (по желание; без него се търси по име и адрес).
 * Google дава оценката, броя и до 5 отзива. Кешира се 6 часа, за да не се плаща за всяко отваряне. */
async function googleReviews(env, ctx, lang) {
  const key = env.GOOGLE_PLACES_KEY;
  if (!key) return null;
  const cacheKey = new Request('https://cache.internal/greviews/v1/' + lang);
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit) return hit.json();
  const H = { 'X-Goog-Api-Key': key, 'Content-Type': 'application/json' };
  let id = env.GOOGLE_PLACE_ID;
  if (!id) {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST', headers: { ...H, 'X-Goog-FieldMask': 'places.id' },
      body: JSON.stringify({ textQuery: 'Beauty Bar Varna, ул. Воден 19, Варна' }),
    });
    if (!r.ok) { console.error('[reviews] търсене', r.status, await r.text()); return null; }
    id = ((await r.json()).places || [])[0]?.id;
    if (!id) return null;
  }
  const r = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=${lang}`, {
    headers: { ...H, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri' },
  });
  if (!r.ok) { console.error('[reviews] място', r.status, await r.text()); return null; }
  const g = await r.json();
  const out = {
    rating: g.rating || null,
    count: g.userRatingCount || null,
    url: g.googleMapsUri || '',
    write: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(id)}`,
    reviews: (g.reviews || []).filter((x) => x.rating >= 4 && (x.text?.text || x.originalText?.text)).map((x) => ({
      author: x.authorAttribution?.displayName || '',
      photo: /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(x.authorAttribution?.photoUri || '') ? x.authorAttribution.photoUri : '',
      link: x.authorAttribution?.uri || '',
      rating: x.rating,
      text: (x.text?.text || x.originalText?.text || '').slice(0, 600),
      when: x.relativePublishTimeDescription || '',
    })),
  };
  ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(out), { headers: { 'Cache-Control': 'max-age=21600' } })));
  return out;
}

/* ---------- API ---------- */
async function api(req, env, ctx, url) {
  const p = url.pathname;
  const q = url.searchParams;
  const m = req.method;

  if (m === 'GET' && p === '/api/reviews') {
    const lang = q.get('lang') === 'en' ? 'en' : 'bg';
    let data = null;
    try { data = await googleReviews(env, ctx, lang); } catch (e) { console.error('[reviews]', e.message); }
    return json(env, data ? 200 : 503, data || { error: 'unavailable' });
  }

  if (m === 'GET' && p === '/api/config') {
    return json(env, 200, {
      salon: config.salon,
      staff: config.staff,
      categories: catalog.categories,
      services: catalog.services.map(({ assumed, ...s }) => s),
      maxDaysAhead: config.maxDaysAhead,
      bufferMinutes: config.bufferMinutes || 0,
      hours: config.hours,
      mail: !!env.RESEND_API_KEY,
    });
  }

  if (m === 'GET' && p === '/api/availability') {
    const sv = parseServices(q.get('services') || q.get('service'));
    const date = q.get('date') || '';
    const staff = q.get('staff') || 'any';
    if (!sv || !validDate(date) || (staff !== 'any' && !staffById.has(staff))) return json(env, 400, { error: 'bad_request' });
    const all = await busyBetween(env, date, date);
    return json(env, 200, { slots: slotsFor(all, sv, date, staff).map((s) => ({ ...s, pick: staff === 'any' ? pickStaff(all, s.staff, date) : staff })) });
  }

  if (m === 'GET' && p === '/api/days') {
    const sv = parseServices(q.get('services') || q.get('service'));
    const month = q.get('month') || '';
    const staff = q.get('staff') || 'any';
    if (!sv || !/^\d{4}-\d{2}$/.test(month) || (staff !== 'any' && !staffById.has(staff))) return json(env, 400, { error: 'bad_request' });
    const all = await busyBetween(env, `${month}-01`, `${month}-31`);
    const days = {};
    for (let d = 1; d <= 31; d++) {
      const date = `${month}-${String(d).padStart(2, '0')}`;
      if (!validDate(date)) break;
      days[date] = slotsFor(all, sv, date, staff).length; // брой свободни часове (0 = няма)
    }
    return json(env, 200, { days });
  }

  if (m === 'POST' && p === '/api/bookings') {
    if (rateLimited('book:' + clientIp(req), 8, 3600000)) return json(env, 429, { error: 'too_many' });
    let body;
    try { body = await readBody(req); } catch (e) { return json(env, 400, { error: 'bad_request' }); }
    if (body.website) return json(env, 200, { ok: true }); // капан за ботове
    const sv = parseServices(body.serviceIds || body.serviceId);
    const staffChoice = body.staffId || 'any';
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const note = String(body.note || '').trim().slice(0, 500);
    const date = String(body.date || '');
    const time = String(body.time || '');
    if (!sv || !validDate(date) || !/^\d{2}:\d{2}$/.test(time)) return json(env, 400, { error: 'bad_request' });
    if (staffChoice !== 'any' && !staffById.has(staffChoice)) return json(env, 400, { error: 'bad_request' });
    if (name.length < 2 || name.length > 80) return json(env, 400, { error: 'invalid_name' });
    if (!/^[+\d][\d\s()\-]{6,20}$/.test(phone)) return json(env, 400, { error: 'invalid_phone' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return json(env, 400, { error: 'invalid_email' });
    if (body.consent !== true) return json(env, 400, { error: 'consent_required' });

    const src = await sourceId(req, env);
    const limit = await overLimit(env, src, phone, email);
    if (limit) return json(env, 429, { error: limit });

    const all = await busyBetween(env, date, date);
    const slot = slotsFor(all, sv, date, staffChoice).find((s) => s.time === time);
    if (!slot) return json(env, 409, { error: 'slot_taken' });
    const staffId = staffChoice === 'any' ? pickStaff(all, slot.staff, date) : staffChoice;
    const start = toMin(time);
    const booking = {
      id: randHex(6),
      token: randHex(16),
      serviceId: sv.ids[0], serviceIds: sv.ids, staffId, date, start, end: start + sv.dur,
      name, phone, email, note, lang: body.lang === 'en' ? 'en' : 'bg',
      status: 'confirmed', createdAt: new Date().toISOString(),
    };
    // Вмъкване само ако междувременно никой не е заел същия интервал (защита от едновременни заявки)
    const res = await env.DB.prepare(
      `INSERT INTO bookings (id, token, serviceId, serviceIds, staffId, date, start, end, name, phone, email, note, lang, status, createdAt, buf, src)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 'confirmed', ?14, ?15, ?16
       WHERE NOT EXISTS (
         SELECT 1 FROM bookings WHERE status = 'confirmed' AND date = ?6 AND staffId = ?5
           AND ?7 < end + buf AND start < ?8 + ?15
       )`
    ).bind(
      booking.id, booking.token, booking.serviceId, JSON.stringify(booking.serviceIds), staffId, date,
      start, booking.end, name, phone, email, note, booking.lang, booking.createdAt, sv.buf, src
    ).run();
    if (!res.meta || !res.meta.changes) return json(env, 409, { error: 'slot_taken' });
    ctx.waitUntil(notifyBooking(env, booking));
    return json(env, 201, { ok: true, booking: { ...publicBooking(booking, booking.lang), token: booking.token } });
  }

  /* списък за изчакване – публично записване */
  if (m === 'POST' && p === '/api/waitlist') {
    if (rateLimited('wait:' + clientIp(req), 6, 3600000)) return json(env, 429, { error: 'too_many' });
    let body;
    try { body = await readBody(req); } catch (e) { return json(env, 400, { error: 'bad_request' }); }
    if (body.website) return json(env, 200, { ok: true });
    const sv = parseServices(body.serviceIds);
    const staffChoice = String(body.staffId || 'any');
    const date = String(body.date || '');
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const today = nowLocal().date;
    if (!sv || !validDate(date) || date < today || date > addDays(today, 120)) return json(env, 400, { error: 'bad_request' });
    if (staffChoice !== 'any' && !staffById.has(staffChoice)) return json(env, 400, { error: 'bad_request' });
    if (name.length < 2 || name.length > 80) return json(env, 400, { error: 'invalid_name' });
    if (!/^[+\d][\d\s()\-]{6,20}$/.test(phone)) return json(env, 400, { error: 'invalid_phone' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return json(env, 400, { error: 'invalid_email' });
    if (body.consent !== true) return json(env, 400, { error: 'consent_required' });
    const dup = await env.DB.prepare('SELECT 1 FROM waitlist WHERE date = ?1 AND lower(email) = lower(?2) AND notifiedAt IS NULL').bind(date, email).first();
    if (!dup) {
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist WHERE lower(email) = lower(?1) AND date >= ?2').bind(email, today).first();
      if (n && n.n >= 5) return json(env, 429, { error: 'too_many' });
      await env.DB.prepare('INSERT INTO waitlist (id, date, serviceIds, staffId, name, phone, email, lang, createdAt) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)')
        .bind(randHex(6), date, JSON.stringify(sv.ids), staffChoice, name, phone, email, body.lang === 'en' ? 'en' : 'bg', new Date().toISOString()).run();
    }
    return json(env, 201, { ok: true });
  }

  if (p === '/api/cancel') {
    if (m === 'GET') {
      const b = await findBy(env, 'token', q.get('token') || '');
      if (!b) return json(env, 404, { error: 'not_found' });
      return json(env, 200, { booking: { ...publicBooking(b, q.get('lang')), minutesLeft: minutesUntil(b) } });
    }
    if (m === 'POST') {
      if (rateLimited('cancel:' + clientIp(req), 20, 3600000)) return json(env, 429, { error: 'too_many' });
      let body;
      try { body = await readBody(req); } catch (e) { return json(env, 400, { error: 'bad_request' }); }
      const b = await findBy(env, 'token', String(body.token || ''));
      if (!b) return json(env, 404, { error: 'not_found' });
      if (b.status === 'confirmed') {
        const left = minutesUntil(b);
        if (left <= 0) return json(env, 409, { error: 'too_late' }); // часът вече е започнал/минал
        await env.DB.prepare("UPDATE bookings SET status = 'cancelled', cancelledAt = ?1 WHERE id = ?2")
          .bind(new Date().toISOString(), b.id).run();
        ctx.waitUntil(Promise.all([announce(env, b, left < (config.lateCancelHours || 24) * 60 ? 'late' : 'cancel'), waitlistFreed(env, b.date)]));
      }
      return json(env, 200, { ok: true });
    }
  }

  /* ---------- преместване на час от клиента (линкът от имейла) ----------
   * Същите процедури, при същия специалист; позволено до lateCancelHours преди часа. */
  if (p === '/api/reschedule') {
    const token = m === 'GET' ? q.get('token') || '' : '';
    if (m === 'GET') {
      const b = await findBy(env, 'token', token);
      if (!b || b.status !== 'confirmed') return json(env, 404, { error: 'not_found' });
      const sv = parseServices(b.serviceIds);
      if (!sv) return json(env, 400, { error: 'bad_request' });
      const month = q.get('month') || '';
      const date = q.get('date') || '';
      if (/^\d{4}-\d{2}$/.test(month)) {
        const all = (await busyBetween(env, `${month}-01`, `${month}-31`)).filter((x) => x.id !== b.id);
        const days = {};
        for (let d = 1; d <= 31; d++) {
          const day = `${month}-${String(d).padStart(2, '0')}`;
          if (!validDate(day)) break;
          days[day] = slotsFor(all, sv, day, b.staffId).length;
        }
        return json(env, 200, { days });
      }
      if (!validDate(date)) return json(env, 400, { error: 'bad_request' });
      const all = (await busyBetween(env, date, date)).filter((x) => x.id !== b.id);
      return json(env, 200, { slots: slotsFor(all, sv, date, b.staffId).map((s) => s.time) });
    }
    if (m === 'POST') {
      if (rateLimited('move:' + clientIp(req), 10, 3600000)) return json(env, 429, { error: 'too_many' });
      let body;
      try { body = await readBody(req); } catch (e) { return json(env, 400, { error: 'bad_request' }); }
      const b = await findBy(env, 'token', String(body.token || ''));
      if (!b || b.status !== 'confirmed') return json(env, 404, { error: 'not_found' });
      if (minutesUntil(b) < (config.lateCancelHours || 24) * 60) return json(env, 409, { error: 'too_late' });
      const date = String(body.date || '');
      const time = String(body.time || '');
      if (!validDate(date) || !/^\d{2}:\d{2}$/.test(time)) return json(env, 400, { error: 'bad_request' });
      const sv = parseServices(b.serviceIds);
      const all = (await busyBetween(env, date, date)).filter((x) => x.id !== b.id);
      if (!sv || !slotsFor(all, sv, date, b.staffId).some((s) => s.time === time)) return json(env, 409, { error: 'slot_taken' });
      const start = toMin(time);
      const end = start + (b.end - b.start);
      /* записва се само ако никой друг не е заел мястото междувременно */
      const res = await env.DB.prepare(
        `UPDATE bookings SET date = ?1, start = ?2, end = ?3, remindedAt = NULL WHERE id = ?4 AND status = 'confirmed'
           AND NOT EXISTS (SELECT 1 FROM bookings o WHERE o.status = 'confirmed' AND o.id != ?4 AND o.date = ?1 AND o.staffId = ?5
             AND ?2 < o.end + o.buf AND o.start < ?3 + ?6)`
      ).bind(date, start, end, b.id, b.staffId, b.buf || 0).run();
      if (!res.meta || !res.meta.changes) return json(env, 409, { error: 'slot_taken' });
      const nb = { ...b, date, start, end, _from: { date: b.date, start: b.start } };
      ctx.waitUntil(Promise.all([
        nb.email ? notifyClient(env, nb, 'self-move') : null,
        announce(env, nb, 'move'),
        b.date !== date || b.start !== start ? waitlistFreed(env, b.date) : null,
      ]));
      return json(env, 200, { ok: true, booking: publicBooking(nb, b.lang) });
    }
  }

  /* телефонът (service worker) взима текста на известието; достъп с таен токен, без парола */
  if (m === 'GET' && p === '/api/push/inbox') {
    const row = await env.DB.prepare('SELECT token, staffId FROM push_subs WHERE token = ?1').bind(String(q.get('t') || '')).first();
    if (!row) return json(env, 404, { error: 'not_found' });
    const { results } = await env.DB.prepare(
      "SELECT * FROM notices WHERE createdAt > ?1 AND (?2 = 'all' OR staffId = ?2 OR staffId = ?3) AND (staffId NOT LIKE 'tok:%' OR staffId = ?3) ORDER BY createdAt DESC LIMIT 3"
    ).bind(new Date(Date.now() - 15 * 60000).toISOString(), row.staffId, 'tok:' + row.token).all();
    return json(env, 200, { notices: results || [] });
  }

  if (p.startsWith('/api/admin/')) {
    const au = await adminAuth(req, env);
    if (au === 'locked') return json(env, 429, { error: 'locked' });
    if (au !== 'ok') return unauthorized(env);
    // POST само с JSON – браузърът не праща такава заявка от чужд сайт без preflight (защита от CSRF)
    if (m === 'POST' && !(req.headers.get('content-type') || '').includes('application/json')) return json(env, 415, { error: 'json_required' });
    let body = {};
    if (m === 'POST') {
      try { body = await readBody(req); } catch (e) { return json(env, 400, { error: 'bad_request' }); }
    }

    if (m === 'GET' && p === '/api/admin/meta') {
      const origin = (env.SITE_URL || url.origin).replace(/\/$/, '');
      const cal = [];
      for (const id of [...config.staff.map((s) => s.id), 'all']) {
        const st = staffById.get(id);
        cal.push({ id, name: st ? st.name.bg : 'Целият салон', url: `${origin}/cal/${id}.ics?k=${await calToken(env, id)}` });
      }
      return json(env, 200, {
        today: nowLocal().date,
        staff: config.staff.map((s) => ({ id: s.id, name: s.name.bg })),
        categories: catalog.categories.map((c) => ({ id: c.id, name: c.name.bg })),
        services: catalog.services.map((s) => ({ id: s.id, cat: s.cat, name: s.name.bg, dur: s.dur, price: s.price || 0, buf: bufferOf(s) })),
        step: STEP,
        cal,
      });
    }

    if (m === 'GET' && p === '/api/admin/range') {
      const from = q.get('from') || '';
      const to = q.get('to') || '';
      if (!validDate(from) || !validDate(to) || to < from || to > addDays(from, 62)) return json(env, 400, { error: 'bad_request' });
      const [{ results }, blocks] = await Promise.all([
        env.DB.prepare('SELECT * FROM bookings WHERE date >= ?1 AND date <= ?2 ORDER BY date, start').bind(from, to).all(),
        blocksBetween(env, from, to),
      ]);
      const hours = {};
      for (let d = from; d <= to; d = addDays(d, 1)) hours[d] = dayWindow(d);
      return json(env, 200, {
        now: nowLocal(),
        hours,
        bookings: (results || []).map(rowToBooking).map(adminBooking),
        blocks: blocks.map((b) => ({ id: b.id, staffId: b.staffId, date: b.date, start: b.start, end: b.end, reason: b.reason })),
      });
    }

    if (m === 'GET' && p === '/api/admin/search') {
      const term = String(q.get('q') || '').trim();
      if (term.length < 2) return json(env, 200, { bookings: [] });
      // филтър в JS: LIKE в SQLite не прави разлика между главни/малки само за латиница („мария“ ≠ „Мария“)
      const t = term.toLocaleLowerCase('bg');
      const digits = term.replace(/\D/g, '');
      const { results } = await env.DB.prepare('SELECT * FROM bookings ORDER BY date DESC, start DESC LIMIT 5000').all();
      const found = (results || []).filter((b) =>
        String(b.name).toLocaleLowerCase('bg').includes(t) || String(b.email).toLowerCase().includes(t) ||
        (digits.length >= 3 && String(b.phone).replace(/\D/g, '').includes(digits))).slice(0, 30);
      return json(env, 200, { bookings: found.map(rowToBooking).map(adminBooking) });
    }

    /* история на клиентка – по телефон (последните 9 цифри) или имейл */
    if (m === 'GET' && p === '/api/admin/client') {
      const ph = String(q.get('phone') || '').replace(/\D/g, '').slice(-9);
      const em = String(q.get('email') || '').trim().toLowerCase();
      if (ph.length < 6 && !em) return json(env, 200, { bookings: [] });
      const { results } = await env.DB.prepare('SELECT * FROM bookings ORDER BY date DESC, start DESC LIMIT 5000').all();
      const found = (results || []).filter((b) =>
        (ph.length >= 6 && String(b.phone).replace(/\D/g, '').endsWith(ph)) || (em && String(b.email).trim().toLowerCase() === em)).slice(0, 60);
      return json(env, 200, { bookings: found.map(rowToBooking).map(adminBooking) });
    }

    if (m === 'GET' && p === '/api/admin/stats') {
      const month = String(q.get('month') || '');
      if (!/^\d{4}-\d{2}$/.test(month)) return json(env, 400, { error: 'bad_request' });
      const [y, mo] = month.split('-').map(Number);
      const prev = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`;
      const [cur, last] = await Promise.all([monthStats(env, month), monthStats(env, prev)]);
      return json(env, 200, { cur, prev: { month: prev, count: last.count, revenue: last.revenue, noshow: last.noshow, newClients: last.newClients }, staff: config.staff.map((s) => ({ id: s.id, name: s.name.bg })) });
    }

    if (m === 'GET' && p === '/api/admin/export.csv') {
      const from = q.get('from') || '', to = q.get('to') || '';
      if (!validDate(from) || !validDate(to) || to < from || to > addDays(from, 400)) return json(env, 400, { error: 'bad_request' });
      const { results } = await env.DB.prepare('SELECT * FROM bookings WHERE date >= ?1 AND date <= ?2 ORDER BY date, start').bind(from, to).all();
      const ST = { confirmed: 'потвърден', cancelled: 'отменен', noshow: 'не дойде' };
      const lines = [['Дата', 'Начало', 'Край', 'Служител', 'Процедури', 'Цена (€)', 'Клиентка', 'Телефон', 'Имейл', 'Статус', 'Източник', 'Бележка', 'Записан на']];
      for (const r of results || []) {
        const b = rowToBooking(r), l = bookingLines(b, 'bg'), pk = parseServices(b.serviceIds);
        lines.push([b.date, toHHMM(b.start), toHHMM(b.end), l.st, l.sv, pk ? pk.price : '', b.name, b.phone, b.email, ST[b.status] || b.status, r.src ? 'онлайн' : 'ръчно', b.note, b.createdAt]);
      }
      const body = '\ufeff' + lines.map((r) => r.map(csvCell).join(';')).join('\r\n');
      return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="beautybar-${from}_${to}.csv"`, 'Cache-Control': 'no-store', ...secHeaders(env) } });
    }

    if (m === 'GET' && p === '/api/admin/waitlist') {
      const { results } = await env.DB.prepare('SELECT * FROM waitlist WHERE date >= ?1 ORDER BY date, createdAt LIMIT 300').bind(nowLocal().date).all();
      return json(env, 200, { waitlist: (results || []).map((w) => {
        const pk = parseServices(JSON.parse(w.serviceIds || '[]'));
        return { id: w.id, date: w.date, staffId: w.staffId, name: w.name, phone: w.phone, email: w.email, createdAt: w.createdAt, notifiedAt: w.notifiedAt,
          serviceIds: pk ? pk.ids : [], service: pk ? pk.list.map((x) => x.name.bg).join(' + ') : '' };
      }) });
    }
    if (m === 'POST' && p === '/api/admin/waitlist/delete') {
      await env.DB.prepare('DELETE FROM waitlist WHERE id = ?1').bind(String(body.id || '')).run();
      return json(env, 200, { ok: true });
    }

    /* ръчно записване (телефон, на място) */
    if (m === 'POST' && p === '/api/admin/bookings') {
      const sv = parseServices(body.serviceIds);
      const staffId = String(body.staffId || '');
      const date = String(body.date || '');
      const time = String(body.time || '');
      const name = String(body.name || '').trim().slice(0, 80);
      const phone = String(body.phone || '').trim().slice(0, 30);
      const email = String(body.email || '').trim().slice(0, 120);
      const note = String(body.note || '').trim().slice(0, 500);
      if (!sv || !staffById.has(staffId) || !validDate(date) || !/^\d{2}:\d{2}$/.test(time)) return json(env, 400, { error: 'bad_request' });
      if (name.length < 2) return json(env, 400, { error: 'invalid_name' });
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(env, 400, { error: 'invalid_email' });
      const start = toMin(time);
      const chk = await checkSpot(env, date, staffId, start, sv.dur, sv.buf, null);
      if (chk && !(body.force && chk !== 'busy')) return json(env, 409, { error: chk });
      const booking = {
        id: randHex(6), token: randHex(16), serviceId: sv.ids[0], serviceIds: sv.ids, staffId, date, start, end: start + sv.dur,
        name, phone, email, note, lang: 'bg', status: 'confirmed', createdAt: new Date().toISOString(), buf: sv.buf,
      };
      const res = await env.DB.prepare(
        `INSERT INTO bookings (id, token, serviceId, serviceIds, staffId, date, start, end, name, phone, email, note, lang, status, createdAt, buf)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 'bg', 'confirmed', ?13, ?14
         WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE status = 'confirmed' AND date = ?6 AND staffId = ?5 AND ?7 < end + buf AND start < ?8 + ?14)`
      ).bind(booking.id, booking.token, booking.serviceId, JSON.stringify(sv.ids), staffId, date, start, booking.end,
        name, phone, email, note, booking.createdAt, sv.buf).run();
      if (!res.meta || !res.meta.changes) return json(env, 409, { error: 'busy' });
      if (email && body.notify) ctx.waitUntil(notifyBooking(env, booking, { ownerCopy: false }));
      return json(env, 201, { ok: true, booking: adminBooking(booking) });
    }

    if (m === 'POST' && p === '/api/admin/cancel') {
      const b = await findBy(env, 'id', String(body.id || ''));
      if (!b) return json(env, 404, { error: 'not_found' });
      if (b.status === 'confirmed') {
        await env.DB.prepare("UPDATE bookings SET status = 'cancelled', cancelledAt = ?1 WHERE id = ?2").bind(new Date().toISOString(), b.id).run();
        if (body.notify && b.email) ctx.waitUntil(notifyClient(env, b, 'cancel', String(body.message || '').slice(0, 500)));
        ctx.waitUntil(waitlistFreed(env, b.date));
      }
      return json(env, 200, { ok: true });
    }

    if (m === 'POST' && p === '/api/admin/restore') {
      const b = await findBy(env, 'id', String(body.id || ''));
      if (!b) return json(env, 404, { error: 'not_found' });
      const chk = await checkSpot(env, b.date, b.staffId, b.start, b.end - b.start, b.buf, b.id);
      if (chk === 'busy') return json(env, 409, { error: 'busy' });
      await env.DB.prepare("UPDATE bookings SET status = 'confirmed', cancelledAt = NULL WHERE id = ?1").bind(b.id).run();
      return json(env, 200, { ok: true });
    }

    /* „Не дойде“ – само за започнали часове; on:false го връща като нормален */
    if (m === 'POST' && p === '/api/admin/noshow') {
      const b = await findBy(env, 'id', String(body.id || ''));
      if (!b) return json(env, 404, { error: 'not_found' });
      const nl = nowLocal();
      if (body.on !== false) {
        if (b.status !== 'confirmed') return json(env, 409, { error: 'bad_status' });
        if (b.date > nl.date || (b.date === nl.date && b.start > nl.minutes)) return json(env, 409, { error: 'not_started' });
        await env.DB.prepare("UPDATE bookings SET status = 'noshow' WHERE id = ?1").bind(b.id).run();
      } else if (b.status === 'noshow') {
        await env.DB.prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?1").bind(b.id).run();
      }
      return json(env, 200, { ok: true });
    }

    if (m === 'POST' && p === '/api/admin/update') {
      const b = await findBy(env, 'id', String(body.id || ''));
      if (!b) return json(env, 404, { error: 'not_found' });
      const date = body.date ? String(body.date) : b.date;
      const staffId = body.staffId ? String(body.staffId) : b.staffId;
      const start = body.time ? (/^\d{2}:\d{2}$/.test(body.time) ? toMin(body.time) : -1) : b.start;
      if (!validDate(date) || !staffById.has(staffId) || start < 0) return json(env, 400, { error: 'bad_request' });
      const dur = b.end - b.start;
      const moved = date !== b.date || start !== b.start || staffId !== b.staffId;
      if (moved && b.status === 'confirmed') {
        const chk = await checkSpot(env, date, staffId, start, dur, b.buf, b.id);
        if (chk && !(body.force && chk !== 'busy')) return json(env, 409, { error: chk });
      }
      const fields = {
        date, staffId, start, end: start + dur,
        name: body.name != null ? String(body.name).trim().slice(0, 80) || b.name : b.name,
        phone: body.phone != null ? String(body.phone).trim().slice(0, 30) : b.phone,
        email: body.email != null ? String(body.email).trim().slice(0, 120) : b.email,
      };
      if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email)) return json(env, 400, { error: 'invalid_email' });
      Object.assign(fields, {
        note: body.note != null ? String(body.note).trim().slice(0, 500) : b.note,
      });
      await env.DB.prepare('UPDATE bookings SET date = ?1, staffId = ?2, start = ?3, end = ?4, name = ?5, phone = ?6, email = ?7, note = ?8 WHERE id = ?9')
        .bind(fields.date, fields.staffId, fields.start, fields.end, fields.name, fields.phone, fields.email, fields.note, b.id).run();
      const nb = { ...b, ...fields };
      if (moved && body.notify && nb.email && nb.status === 'confirmed') ctx.waitUntil(notifyClient(env, nb, 'move', String(body.message || '').slice(0, 500)));
      if (moved && nb.status === 'confirmed') ctx.waitUntil(waitlistFreed(env, b.date));
      return json(env, 200, { ok: true, booking: adminBooking(nb) });
    }

    /* часове от същия източник (устройство/мрежа) – за бързо чистене при злоупотреба */
    if (m === 'GET' && p === '/api/admin/source') {
      const src = String(q.get('src') || '');
      if (!/^[0-9a-f]{20}$/.test(src)) return json(env, 200, { bookings: [] });
      const { results } = await env.DB.prepare("SELECT * FROM bookings WHERE src = ?1 AND status = 'confirmed' AND date >= ?2 ORDER BY date, start").bind(src, nowLocal().date).all();
      return json(env, 200, { bookings: (results || []).map(rowToBooking).map(adminBooking) });
    }
    if (m === 'POST' && p === '/api/admin/cancel-source') {
      const src = String(body.src || '');
      if (!/^[0-9a-f]{20}$/.test(src)) return json(env, 400, { error: 'bad_request' });
      const r = await env.DB.prepare("UPDATE bookings SET status = 'cancelled', cancelledAt = ?1 WHERE src = ?2 AND status = 'confirmed' AND date >= ?3")
        .bind(new Date().toISOString(), src, nowLocal().date).run();
      return json(env, 200, { ok: true, cancelled: (r.meta && r.meta.changes) || 0 });
    }

    /* известия */
    if (m === 'GET' && p === '/api/admin/notices') {
      const since = String(q.get('since') || '');
      const at = new Date().toISOString();
      if (!since) return json(env, 200, { now: at, notices: [] });
      const { results } = await env.DB.prepare("SELECT * FROM notices WHERE createdAt > ?1 AND staffId NOT LIKE 'tok:%' ORDER BY createdAt LIMIT 50").bind(since).all();
      return json(env, 200, { now: at, notices: results || [] });
    }
    if (m === 'GET' && p === '/api/admin/push/key') {
      return json(env, 200, { key: (await vapidKeys(env)).pub });
    }
    if (m === 'POST' && p === '/api/admin/push/subscribe') {
      const sub = body.sub || {};
      const endpoint = String(sub.endpoint || '');
      const staffId = body.staffId === 'all' || staffById.has(body.staffId) ? body.staffId : 'all';
      if (!/^https:\/\//.test(endpoint) || endpoint.length > 1000) return json(env, 400, { error: 'bad_request' });
      const old = await env.DB.prepare('SELECT token FROM push_subs WHERE endpoint = ?1').bind(endpoint).first();
      const token = old ? old.token : randHex(16);
      await env.DB.prepare(`INSERT INTO push_subs (endpoint, sub, token, staffId, createdAt) VALUES (?1, ?2, ?3, ?4, ?5)
        ON CONFLICT(endpoint) DO UPDATE SET sub = ?2, staffId = ?4`).bind(endpoint, JSON.stringify(sub), token, staffId, new Date().toISOString()).run();
      return json(env, 200, { ok: true, token });
    }
    if (m === 'POST' && p === '/api/admin/push/unsubscribe') {
      await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?1').bind(String(body.endpoint || '')).run();
      return json(env, 200, { ok: true });
    }
    if (m === 'POST' && p === '/api/admin/push/test') {
      const row = await env.DB.prepare('SELECT * FROM push_subs WHERE endpoint = ?1').bind(String(body.endpoint || '')).first();
      if (!row) return json(env, 404, { error: 'not_found' });
      await env.DB.prepare('INSERT INTO notices (id, createdAt, staffId, kind, bookingId, date, title, body) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)')
        .bind(randHex(8), new Date().toISOString(), 'tok:' + row.token, 'test', '', nowLocal().date, 'Beauty Bar · известията работят 🌸', 'Така ще изглежда известието за нов час.').run();
      await sendPush(env, row);
      return json(env, 200, { ok: true });
    }

    /* затворено време */
    if (m === 'POST' && p === '/api/admin/blocks') {
      const staffId = String(body.staffId || '');
      const from = String(body.from || '');
      const to = String(body.to || body.from || '');
      const allDay = !!body.allDay;
      const start = allDay ? 0 : /^\d{2}:\d{2}$/.test(body.start || '') ? toMin(body.start) : -1;
      const end = allDay ? 24 * 60 : /^\d{2}:\d{2}$/.test(body.end || '') ? toMin(body.end) : -1;
      const reason = String(body.reason || '').trim().slice(0, 120);
      if ((staffId !== 'all' && !staffById.has(staffId)) || !validDate(from) || !validDate(to) || to < from || to > addDays(from, 92)) return json(env, 400, { error: 'bad_request' });
      if (start < 0 || end <= start) return json(env, 400, { error: 'bad_time' });
      const created = [];
      const stmts = [];
      const now = new Date().toISOString();
      for (let d = from; d <= to; d = addDays(d, 1)) {
        if (!allDay || dayWindow(d) || from === to) {
          const id = randHex(6);
          created.push(id);
          stmts.push(env.DB.prepare('INSERT INTO blocks (id, staffId, date, start, end, reason, createdAt) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
            .bind(id, staffId, d, start, end, reason, now));
        }
      }
      if (stmts.length) await env.DB.batch(stmts);
      // часове, които попадат в затвореното време
      const { results } = await env.DB.prepare("SELECT * FROM bookings WHERE status = 'confirmed' AND date >= ?1 AND date <= ?2 ORDER BY date, start").bind(from, to).all();
      const conflicts = (results || []).map(rowToBooking)
        .filter((b) => (staffId === 'all' || b.staffId === staffId) && b.start < end && start < b.end)
        .map(adminBooking);
      return json(env, 201, { ok: true, created: created.length, conflicts });
    }
    if (m === 'POST' && p === '/api/admin/blocks/delete') {
      const r = await env.DB.prepare('DELETE FROM blocks WHERE id = ?1').bind(String(body.id || '')).run();
      if (!r.meta || !r.meta.changes) return json(env, 404, { error: 'not_found' });
      return json(env, 200, { ok: true });
    }
  }
  return json(env, 404, { error: 'not_found' });
}

/* ---------- всяка нощ: личните данни на стари записвания се изтриват (GDPR) ---------- */
async function cleanup(env) {
  const months = config.retentionMonths || 12;
  const d = new Date(); d.setUTCMonth(d.getUTCMonth() - months);
  const cutoff = d.toISOString().slice(0, 10);
  const r = await env.DB.prepare("UPDATE bookings SET name = '—', phone = '', email = '', note = '', src = '' WHERE date < ?1 AND name != '—'").bind(cutoff).run();
  await env.DB.prepare('DELETE FROM blocks WHERE date < ?1').bind(cutoff).run();
  await env.DB.prepare('DELETE FROM waitlist WHERE date < ?1').bind(nowLocal().date).run().catch(() => {});
  await env.DB.prepare('DELETE FROM notices WHERE createdAt < ?1').bind(new Date(Date.now() - 30 * 86400000).toISOString()).run();
  console.log('[cleanup] анонимизирани записвания преди', cutoff, (r.meta && r.meta.changes) || 0);
}

/* ---------- напомняне за предстоящ час (cron всеки час) ---------- */
const TR = {
  bg: {
    subjTomorrow: 'Напомняне: утре имате час – Beauty Bar Varna',
    subjToday: 'Напомняне: днес имате час – Beauty Bar Varna',
    tomorrow: 'Напомняме, че утре имате час при нас.',
    today: 'Напомняме, че днес имате час при нас.',
    see: 'Очакваме Ви!',
    cant: 'Не можете да дойдете? Моля, отменете часа, за да го дадем на друг:',
    call: 'или се обадете на',
  },
  en: {
    subjTomorrow: 'Reminder: your appointment tomorrow – Beauty Bar Varna',
    subjToday: 'Reminder: your appointment today – Beauty Bar Varna',
    tomorrow: 'A reminder that you have an appointment with us tomorrow.',
    today: 'A reminder that you have an appointment with us today.',
    see: 'We look forward to seeing you!',
    cant: "Can't make it? Please cancel so we can offer the slot to someone else:",
    call: 'or call us at',
  },
};
async function sendReminders(env) {
  const now = nowLocal();
  const hour = Math.floor(now.minutes / 60);
  if (hour < 9 || hour > 20) return; /* без имейли през нощта */
  const { results } = await env.DB.prepare(
    "SELECT * FROM bookings WHERE status = 'confirmed' AND remindedAt IS NULL AND email != '' AND date BETWEEN ?1 AND ?2"
  ).bind(now.date, addDays(now.date, 1)).all();
  const site = (env.SITE_URL || '').replace(/\/$/, '');
  const freshCutoff = Date.now() - 12 * 3600000;
  let sent = 0;
  for (const r of results || []) {
    const b = rowToBooking(r);
    const left = minutesUntil(b);
    /* следващите 26 ч., но поне 3 ч. напред; току-що записаните (под 12 ч.) вече имат потвърждение */
    if (left > 26 * 60 || left < 180 || Date.parse(b.createdAt) > freshCutoff) continue;
    const claim = await env.DB.prepare('UPDATE bookings SET remindedAt = ?1 WHERE id = ?2 AND remindedAt IS NULL')
      .bind(new Date().toISOString(), b.id).run();
    if (!claim.meta || !claim.meta.changes) continue;
    const lang = b.lang === 'en' ? 'en' : 'bg';
    const t = { ...T[lang], ...TR[lang] };
    const l = bookingLines(b, lang);
    const isToday = b.date === now.date;
    const html = `<div style="font-family:Arial,sans-serif;max-width:520px;color:#3d322c">
    <h2 style="font-family:Georgia,serif;font-weight:normal">Beauty Bar Varna</h2>
    <p>${t.hello}, ${esc(b.name)}! ${isToday ? t.today : t.tomorrow}</p>
    <table cellpadding="6" style="border-collapse:collapse">
      <tr><td><b>${t.service}</b></td><td>${esc(l.sv)}</td></tr>
      <tr><td><b>${t.staff}</b></td><td>${esc(l.st)}</td></tr>
      <tr><td><b>${t.when}</b></td><td><b>${esc(l.when)}</b></td></tr>
      <tr><td><b>${t.addr}</b></td><td>${esc(config.salon.address[lang])}</td></tr>
    </table>
    <p>${t.see}</p>
    <p style="color:#6e5d54">${t.cant} <a href="${site}${lang === 'en' ? '/en' : ''}/cancel.html?token=${b.token}">${t.cancelLink}</a> ${t.call} ${esc(config.salon.phone)}.</p>
  </div>`;
    await sendMail(env, b.email, isToday ? t.subjToday : t.subjTomorrow, html);
    sent++;
  }
  if (sent) console.log('[reminders] изпратени', sent);
}

/* ---------- „Как беше?“ – благодарност и молба за отзив в Google ден след посещението ---------- */
const TK = {
  bg: {
    subj: 'Благодарим ви, че бяхте при нас – Beauty Bar Varna',
    thanks: 'Благодарим ви, че вчера бяхте при нас!',
    ask: 'Надяваме се, че сте доволни. Ако имате минута, ще се радваме да споделите впечатленията си в Google – това помага на други хора да ни открият и на нас да ставаме още по-добри.',
    btn: 'Оставете отзив в Google',
    unhappy: 'Ако нещо не е било както очаквате, пишете ни директно – искаме да го оправим.',
    again: 'Запишете следващ час',
  },
  en: {
    subj: 'Thank you for visiting us – Beauty Bar Varna',
    thanks: 'Thank you for visiting us yesterday!',
    ask: 'We hope you are happy with the result. If you have a minute, we would love to hear about it on Google – it helps others find us and helps us keep getting better.',
    btn: 'Leave a review on Google',
    unhappy: 'If something was not as you expected, please write to us directly – we want to put it right.',
    again: 'Book your next visit',
  },
};
function reviewUrl(env) {
  return env.GOOGLE_PLACE_ID
    ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(env.GOOGLE_PLACE_ID)}`
    : 'https://www.google.com/search?kgmid=/g/11lgkv8fvp';
}
async function askReviews(env) {
  if (config.reviewAsk === false) return;
  const now = nowLocal();
  const hour = Math.floor(now.minutes / 60);
  if (hour < 10 || hour > 19) return;
  const { results } = await env.DB.prepare(
    "SELECT * FROM bookings WHERE status = 'confirmed' AND reviewAskedAt IS NULL AND email != '' AND date = ?1"
  ).bind(addDays(now.date, -1)).all();
  const site = (env.SITE_URL || '').replace(/\/$/, '');
  const since = new Date(Date.now() - 90 * 86400000).toISOString();
  const done = new Set();
  let sent = 0;
  for (const b of results || []) {
    const mail = String(b.email).trim().toLowerCase();
    const claim = await env.DB.prepare('UPDATE bookings SET reviewAskedAt = ?1 WHERE id = ?2 AND reviewAskedAt IS NULL').bind(new Date().toISOString(), b.id).run();
    if (!claim.meta || !claim.meta.changes) continue;
    /* един имейл на човек: не и ако вече е питан в последните 90 дни или има два часа вчера */
    if (done.has(mail)) continue;
    const recent = await env.DB.prepare('SELECT 1 FROM bookings WHERE lower(email) = ?1 AND id != ?2 AND reviewAskedAt > ?3 AND date < ?4 LIMIT 1')
      .bind(mail, b.id, since, b.date).first();
    done.add(mail);
    if (recent) continue;
    const lang = b.lang === 'en' ? 'en' : 'bg';
    const t = { ...T[lang], ...TK[lang] };
    const html = `<div style="font-family:Arial,sans-serif;max-width:520px;color:#3d322c">
    <h2 style="font-family:Georgia,serif;font-weight:normal">Beauty Bar Varna</h2>
    <p>${t.hello}, ${esc(b.name)}! ${t.thanks}</p>
    <p>${t.ask}</p>
    <p style="margin:22px 0"><a href="${reviewUrl(env)}" style="display:inline-block;background:#a35a4e;color:#fff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:bold">★ ${t.btn}</a></p>
    <p style="color:#6e5d54">${t.unhappy} ${esc(config.salon.phone)} · <a href="${esc(config.salon.messenger)}" style="color:#a35a4e">Messenger</a></p>
    ${site ? `<p><a href="${site}${lang === 'en' ? '/en' : ''}/#book" style="color:#a35a4e">${t.again} →</a></p>` : ''}
  </div>`;
    await sendMail(env, b.email, t.subj, html);
    sent++;
  }
  if (sent) console.log('[reviews-ask] изпратени', sent);
}

export default {
  async scheduled(event, env, ctx) {
    if (event.cron === '30 2 * * *') { ctx.waitUntil(cleanup(env)); return; }
    ctx.waitUntil(sendReminders(env).catch((e) => console.error('[reminders]', e.message)));
    ctx.waitUntil(askReviews(env).catch((e) => console.error('[reviews-ask]', e.message)));
  },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p.startsWith('/api/')) return await api(req, env, ctx, url);
      const cm = p.match(/^\/cal\/([a-z0-9_-]+)\.ics$/);
      if (cm) {
        const id = cm[1];
        if ((id !== 'all' && !staffById.has(id)) || !(env.CAL_SECRET || env.ADMIN_PASSWORD)) return new Response('Not found', { status: 404 });
        const k = url.searchParams.get('k') || '';
        if (k !== (await calToken(env, id))) return new Response('Not found', { status: 404 });
        return new Response(await calendarFeed(env, id), {
          headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'private, max-age=300', 'X-Robots-Tag': 'noindex' },
        });
      }
      if (p === '/admin' || p.startsWith('/admin/')) {
        const au = await adminAuth(req, env);
        if (au === 'locked') return lockedResponse(env);
        if (au !== 'ok') return unauthorized(env);
      }
      const res = await env.ASSETS.fetch(req);
      const out = new Response(res.body, res);
      for (const [k, v] of Object.entries(secHeaders(env))) out.headers.set(k, v);
      return out;
    } catch (e) {
      console.error(e);
      return json(env, 500, { error: 'server_error' });
    }
  },
};
