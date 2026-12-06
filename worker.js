/**
 * Beauty Bar Varna – Cloudflare Worker (замества server.js).
 * Данни: Cloudflare D1 (binding DB). Статични файлове: env.ASSETS.
 *
 * Променливи/тайни (wrangler secret put ...):
 *   ADMIN_PASSWORD, RESEND_API_KEY, MAIL_FROM, NOTIFY_EMAIL, SITE_URL, NOINDEX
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
    "SELECT date, staffId, start, end, buf FROM bookings WHERE status = 'confirmed' AND date >= ?1 AND date <= ?2"
  ).bind(from, to).all();
  return results || [];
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
    .map((id) => ({ id, n: activeBookings(all, date, id).length }))
    .sort((a, b) => a.n - b.n)[0].id;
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
function notifyBooking(env, b) {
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
  const lb = bookingLines(b, 'bg');
  const owner = env.NOTIFY_EMAIL || config.salon.email;
  return Promise.all([
    sendMail(env, b.email, t.subject, html),
    sendMail(env, owner, `Нов час: ${lb.when} – ${lb.sv}`,
      `<p><b>${esc(b.name)}</b>, ${esc(b.phone)}, ${esc(b.email)}</p>
     <p>${esc(lb.sv)} – ${esc(lb.st)} – ${esc(lb.when)}</p>${b.note ? `<p>Бележка: ${esc(b.note)}</p>` : ''}`),
  ]);
}

/* ---------- помощни за HTTP ---------- */
function secHeaders(env) {
  const h = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy':
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-src https://www.openstreetmap.org; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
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
async function adminOk(req, env) {
  const pw = env.ADMIN_PASSWORD;
  if (!pw) return false;
  const h = req.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return false;
  let decoded;
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(h.slice(6)), (c) => c.charCodeAt(0)));
  } catch (e) { return false; }
  const given = decoded.split(':').slice(1).join(':');
  const a = await sha256(given);
  const b = await sha256(pw);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function publicBooking(b, lang) {
  const l = bookingLines(b, lang === 'en' ? 'en' : 'bg');
  return { id: b.id, date: b.date, time: toHHMM(b.start), service: l.sv, staff: l.st, price: l.price, status: b.status };
}

/* ---------- API ---------- */
async function api(req, env, ctx, url) {
  const p = url.pathname;
  const q = url.searchParams;
  const m = req.method;

  if (m === 'GET' && p === '/api/config') {
    return json(env, 200, {
      salon: config.salon,
      staff: config.staff,
      categories: catalog.categories,
      services: catalog.services.map(({ assumed, ...s }) => s),
      maxDaysAhead: config.maxDaysAhead,
      bufferMinutes: config.bufferMinutes || 0,
      hours: config.hours,
    });
  }

  if (m === 'GET' && p === '/api/availability') {
    const sv = parseServices(q.get('services') || q.get('service'));
    const date = q.get('date') || '';
    const staff = q.get('staff') || 'any';
    if (!sv || !validDate(date) || (staff !== 'any' && !staffById.has(staff))) return json(env, 400, { error: 'bad_request' });
    const all = await confirmedBetween(env, date, date);
    return json(env, 200, { slots: slotsFor(all, sv, date, staff).map((s) => ({ ...s, pick: staff === 'any' ? pickStaff(all, s.staff, date) : staff })) });
  }

  if (m === 'GET' && p === '/api/days') {
    const sv = parseServices(q.get('services') || q.get('service'));
    const month = q.get('month') || '';
    const staff = q.get('staff') || 'any';
    if (!sv || !/^\d{4}-\d{2}$/.test(month) || (staff !== 'any' && !staffById.has(staff))) return json(env, 400, { error: 'bad_request' });
    const all = await confirmedBetween(env, `${month}-01`, `${month}-31`);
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

    const all = await confirmedBetween(env, date, date);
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
      `INSERT INTO bookings (id, token, serviceId, serviceIds, staffId, date, start, end, name, phone, email, note, lang, status, createdAt, buf)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 'confirmed', ?14, ?15
       WHERE NOT EXISTS (
         SELECT 1 FROM bookings WHERE status = 'confirmed' AND date = ?6 AND staffId = ?5
           AND ?7 < end + buf AND start < ?8 + ?15
       )`
    ).bind(
      booking.id, booking.token, booking.serviceId, JSON.stringify(booking.serviceIds), staffId, date,
      start, booking.end, name, phone, email, note, booking.lang, booking.createdAt, sv.buf
    ).run();
    if (!res.meta || !res.meta.changes) return json(env, 409, { error: 'slot_taken' });
    ctx.waitUntil(notifyBooking(env, booking));
    return json(env, 201, { ok: true, booking: publicBooking(booking, booking.lang) });
  }

  if (p === '/api/cancel') {
    if (m === 'GET') {
      const b = await findBy(env, 'token', q.get('token') || '');
      if (!b) return json(env, 404, { error: 'not_found' });
      return json(env, 200, { booking: publicBooking(b, q.get('lang')) });
    }
    if (m === 'POST') {
      if (rateLimited('cancel:' + clientIp(req), 20, 3600000)) return json(env, 429, { error: 'too_many' });
      let body;
      try { body = await readBody(req); } catch (e) { return json(env, 400, { error: 'bad_request' }); }
      const b = await findBy(env, 'token', String(body.token || ''));
      if (!b) return json(env, 404, { error: 'not_found' });
      if (b.status === 'confirmed') {
        await env.DB.prepare("UPDATE bookings SET status = 'cancelled', cancelledAt = ?1 WHERE id = ?2")
          .bind(new Date().toISOString(), b.id).run();
        const lb = bookingLines(b, 'bg');
        ctx.waitUntil(sendMail(env, env.NOTIFY_EMAIL || config.salon.email, `Отменен час: ${lb.when} – ${lb.sv}`,
          `<p>${esc(b.name)} (${esc(b.phone)}) отмени часа си.</p>`));
      }
      return json(env, 200, { ok: true });
    }
  }

  if (p.startsWith('/api/admin/')) {
    if (!(await adminOk(req, env))) return unauthorized(env);
    if (m === 'GET' && p === '/api/admin/bookings') {
      const from = q.get('from') && validDate(q.get('from')) ? q.get('from') : nowLocal().date;
      const { results } = await env.DB.prepare('SELECT * FROM bookings WHERE date >= ?1 ORDER BY date, start').bind(from).all();
      const list = (results || []).map(rowToBooking).map((b) => ({
        id: b.id, date: b.date, time: toHHMM(b.start), end: toHHMM(b.end),
        service: bookingLines(b, 'bg').sv, staff: bookingLines(b, 'bg').st,
        name: b.name, phone: b.phone, email: b.email, note: b.note, status: b.status,
      }));
      return json(env, 200, { bookings: list });
    }
    if (m === 'POST' && p === '/api/admin/cancel') {
      let body;
      try { body = await readBody(req); } catch (e) { return json(env, 400, { error: 'bad_request' }); }
      const r = await env.DB.prepare("UPDATE bookings SET status = 'cancelled', cancelledAt = ?1 WHERE id = ?2")
        .bind(new Date().toISOString(), String(body.id || '')).run();
      if (!r.meta || !r.meta.changes) return json(env, 404, { error: 'not_found' });
      return json(env, 200, { ok: true });
    }
  }
  return json(env, 404, { error: 'not_found' });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p.startsWith('/api/')) return await api(req, env, ctx, url);
      if (p === '/admin' || p.startsWith('/admin/')) {
        if (!(await adminOk(req, env))) return unauthorized(env);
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
