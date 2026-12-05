'use strict';
/**
 * Beauty Bar Varna – сървър за сайта и онлайн записване.
 * Без външни пакети (само Node.js 18+).
 *
 * Променливи на средата (всички по желание):
 *   PORT            порт (по подразбиране 3000)
 *   DATA_DIR        папка за данните (по подразбиране ./data)
 *   ADMIN_PASSWORD  парола за /admin (ако липсва, админ панелът е изключен)
 *   RESEND_API_KEY  ключ от resend.com за изпращане на имейли
 *   MAIL_FROM       подател, напр. "Beauty Bar <booking@beautybar-varna.com>"
 *   NOTIFY_EMAIL    имейл на салона за известия (по подразбиране от config.json)
 *   SITE_URL        адрес на сайта, напр. https://beautybar-varna.com
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'bookings.json');
const PORT = Number(process.env.PORT) || 3000;
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');

const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'services.json'), 'utf8'));
const servicesById = new Map(catalog.services.map((s) => [s.id, s]));
const staffById = new Map(config.staff.map((s) => [s.id, s]));

/* ---------- хранилище ---------- */
fs.mkdirSync(DATA_DIR, { recursive: true });
let bookings = [];
try {
  bookings = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
} catch (e) {
  bookings = [];
}
function saveBookings() {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(bookings, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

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
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}
function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
function toHHMM(min) {
  return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
}

/* ---------- свободни часове ---------- */
const BUFFER = config.bufferMinutes || 0;
const STEP = config.slotStepMinutes || 15;

function dayWindow(date) {
  if (config.holidays && config.holidays.includes(date)) return null;
  const h = config.hours[String(weekday(date))];
  return h ? [toMin(h[0]), toMin(h[1])] : null;
}
function activeBookings(date, staffId) {
  return bookings.filter((b) => b.status === 'confirmed' && b.date === date && b.staffId === staffId);
}
function isFree(date, staffId, start, dur) {
  const end = start + dur + BUFFER;
  return !activeBookings(date, staffId).some((b) => start < b.end + BUFFER && b.start < end);
}
function dateAllowed(date) {
  const now = nowLocal();
  if (date < now.date) return false;
  return date <= addDays(now.date, config.maxDaysAhead || 60);
}
/** Връща [{time:'10:00', staff:['zlati','dani']}] */
function slotsFor(service, date, staffChoice) {
  const win = dayWindow(date);
  if (!win || !dateAllowed(date)) return [];
  const now = nowLocal();
  const minStart = date === now.date ? now.minutes + (config.minLeadMinutes || 0) : 0;
  const candidates = staffChoice && staffChoice !== 'any' ? [staffChoice] : config.staff.map((s) => s.id);
  const out = [];
  for (let s = win[0]; s + service.dur <= win[1]; s += STEP) {
    if (s < minStart) continue;
    const free = candidates.filter((id) => isFree(date, id, s, service.dur));
    if (free.length) out.push({ time: toHHMM(s), staff: free });
  }
  return out;
}
/** Пакет от 1–6 услуги: обща продължителност и цена */
function parseServices(raw) {
  const ids = [...new Set((Array.isArray(raw) ? raw : String(raw || '').split(',')).map((x) => String(x).trim()).filter(Boolean))];
  if (!ids.length || ids.length > 6) return null;
  const list = ids.map((id) => servicesById.get(id));
  if (list.some((x) => !x)) return null;
  return { ids, list, dur: list.reduce((a, x) => a + x.dur, 0), price: list.reduce((a, x) => a + (x.price || 0), 0) };
}
function pickStaff(freeIds, date) {
  // при „първата свободна“ – този, който има по-малко записвания през деня
  return freeIds
    .map((id) => ({ id, n: activeBookings(date, id).length }))
    .sort((a, b) => a.n - b.n)[0].id;
}

/* ---------- имейли ---------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
async function sendMail(to, subject, html) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail:изключен] до ${to}: ${subject}`);
    return;
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.MAIL_FROM || 'Beauty Bar <onboarding@resend.dev>', to: [to], subject, html }),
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
  return { sv: pk.list.map((x) => x.name[lang]).join(' + '), st: st.name[lang], when: `${b.date} ${toHHMM(b.start)}`, price: pk.price ? `${pk.price} €` : '—' };
}
function notifyBooking(b) {
  const lang = b.lang === 'en' ? 'en' : 'bg';
  const t = T[lang];
  const l = bookingLines(b, lang);
  const cancelUrl = `${SITE_URL}${lang === 'en' ? '/en' : ''}/cancel.html?token=${b.token}`;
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
  sendMail(b.email, t.subject, html);
  const lb = bookingLines(b, 'bg');
  const owner = process.env.NOTIFY_EMAIL || config.salon.email;
  sendMail(owner, `Нов час: ${lb.when} – ${lb.sv}`,
    `<p><b>${esc(b.name)}</b>, ${esc(b.phone)}, ${esc(b.email)}</p>
     <p>${esc(lb.sv)} – ${esc(lb.st)} – ${esc(lb.when)}</p>${b.note ? `<p>Бележка: ${esc(b.note)}</p>` : ''}`);
}

/* ---------- помощни за HTTP ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};
const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-src https://www.openstreetmap.org; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};
// За пробен/демо сайт: NOINDEX=1 казва на Google да не го индексира
if (process.env.NOINDEX) SEC_HEADERS['X-Robots-Tag'] = 'noindex, nofollow';
function sendJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SEC_HEADERS });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 20000) { reject(new Error('too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(new Error('bad json')); }
    });
    req.on('error', reject);
  });
}
function clientIp(req) {
  return (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
}
const hits = new Map();
function rateLimited(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  return arr.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 3600000)) hits.delete(k); }, 600000).unref();

function adminOk(req) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const h = req.headers.authorization || '';
  if (!h.startsWith('Basic ')) return false;
  const given = Buffer.from(h.slice(6), 'base64').toString('utf8').split(':').slice(1).join(':');
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(pw).digest();
  return crypto.timingSafeEqual(a, b);
}
function publicBooking(b, lang) {
  const l = bookingLines(b, lang === 'en' ? 'en' : 'bg');
  return { id: b.id, date: b.date, time: toHHMM(b.start), service: l.sv, staff: l.st, price: l.price, status: b.status };
}

/* ---------- API ---------- */
async function api(req, res, url) {
  const p = url.pathname;
  const q = url.searchParams;

  if (req.method === 'GET' && p === '/api/config') {
    return sendJson(res, 200, {
      salon: config.salon,
      staff: config.staff,
      categories: catalog.categories,
      services: catalog.services.map(({ assumed, ...s }) => s),
      maxDaysAhead: config.maxDaysAhead,
      bufferMinutes: config.bufferMinutes || 0,
      hours: config.hours,
    });
  }

  if (req.method === 'GET' && p === '/api/availability') {
    const sv = parseServices(q.get('services') || q.get('service'));
    const date = q.get('date') || '';
    const staff = q.get('staff') || 'any';
    if (!sv || !validDate(date) || (staff !== 'any' && !staffById.has(staff))) return sendJson(res, 400, { error: 'bad_request' });
    return sendJson(res, 200, { slots: slotsFor(sv, date, staff) });
  }

  // кои дни в месеца имат свободни часове
  if (req.method === 'GET' && p === '/api/days') {
    const sv = parseServices(q.get('services') || q.get('service'));
    const month = q.get('month') || '';
    const staff = q.get('staff') || 'any';
    if (!sv || !/^\d{4}-\d{2}$/.test(month) || (staff !== 'any' && !staffById.has(staff))) return sendJson(res, 400, { error: 'bad_request' });
    const days = {};
    for (let d = 1; d <= 31; d++) {
      const date = `${month}-${String(d).padStart(2, '0')}`;
      if (!validDate(date)) break;
      days[date] = slotsFor(sv, date, staff).length;
    }
    return sendJson(res, 200, { days });
  }

  if (req.method === 'POST' && p === '/api/bookings') {
    if (rateLimited('book:' + clientIp(req), 8, 3600000)) return sendJson(res, 429, { error: 'too_many' });
    let body;
    try { body = await readBody(req); } catch (e) { return sendJson(res, 400, { error: 'bad_request' }); }
    if (body.website) return sendJson(res, 200, { ok: true }); // капан за ботове
    const sv = parseServices(body.serviceIds || body.serviceId);
    const staffChoice = body.staffId || 'any';
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const note = String(body.note || '').trim().slice(0, 500);
    const date = String(body.date || '');
    const time = String(body.time || '');
    if (!sv || !validDate(date) || !/^\d{2}:\d{2}$/.test(time)) return sendJson(res, 400, { error: 'bad_request' });
    if (staffChoice !== 'any' && !staffById.has(staffChoice)) return sendJson(res, 400, { error: 'bad_request' });
    if (name.length < 2 || name.length > 80) return sendJson(res, 400, { error: 'invalid_name' });
    if (!/^[+\d][\d\s()\-]{6,20}$/.test(phone)) return sendJson(res, 400, { error: 'invalid_phone' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return sendJson(res, 400, { error: 'invalid_email' });
    if (body.consent !== true) return sendJson(res, 400, { error: 'consent_required' });

    const slot = slotsFor(sv, date, staffChoice).find((s) => s.time === time);
    if (!slot) return sendJson(res, 409, { error: 'slot_taken' });
    const staffId = staffChoice === 'any' ? pickStaff(slot.staff, date) : staffChoice;
    const start = toMin(time);
    const booking = {
      id: crypto.randomBytes(6).toString('hex'),
      token: crypto.randomBytes(16).toString('hex'),
      serviceId: sv.ids[0], serviceIds: sv.ids, staffId, date, start, end: start + sv.dur,
      name, phone, email, note, lang: body.lang === 'en' ? 'en' : 'bg',
      status: 'confirmed', createdAt: new Date().toISOString(),
    };
    bookings.push(booking);
    saveBookings();
    notifyBooking(booking);
    return sendJson(res, 201, { ok: true, booking: publicBooking(booking, booking.lang) });
  }

  // отмяна от клиента (с линк от имейла)
  if (p === '/api/cancel') {
    const token = (req.method === 'GET' ? q.get('token') : null) || '';
    let b;
    if (req.method === 'GET') {
      b = bookings.find((x) => x.token === token);
      if (!b) return sendJson(res, 404, { error: 'not_found' });
      return sendJson(res, 200, { booking: publicBooking(b, q.get('lang')) });
    }
    if (req.method === 'POST') {
      if (rateLimited('cancel:' + clientIp(req), 20, 3600000)) return sendJson(res, 429, { error: 'too_many' });
      let body;
      try { body = await readBody(req); } catch (e) { return sendJson(res, 400, { error: 'bad_request' }); }
      b = bookings.find((x) => x.token === String(body.token || ''));
      if (!b) return sendJson(res, 404, { error: 'not_found' });
      if (b.status === 'confirmed') {
        b.status = 'cancelled';
        b.cancelledAt = new Date().toISOString();
        saveBookings();
        const lb = bookingLines(b, 'bg');
        sendMail(process.env.NOTIFY_EMAIL || config.salon.email, `Отменен час: ${lb.when} – ${lb.sv}`,
          `<p>${esc(b.name)} (${esc(b.phone)}) отмени часа си.</p>`);
      }
      return sendJson(res, 200, { ok: true });
    }
  }

  // админ
  if (p.startsWith('/api/admin/')) {
    if (!adminOk(req)) {
      res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Beauty Bar admin"', ...SEC_HEADERS });
      return res.end('Unauthorized');
    }
    if (req.method === 'GET' && p === '/api/admin/bookings') {
      const from = q.get('from') && validDate(q.get('from')) ? q.get('from') : nowLocal().date;
      const list = bookings
        .filter((b) => b.date >= from)
        .sort((a, b) => (a.date + toHHMM(a.start)).localeCompare(b.date + toHHMM(b.start)))
        .map((b) => ({
          id: b.id, date: b.date, time: toHHMM(b.start), end: toHHMM(b.end),
          service: bookingLines(b, 'bg').sv, staff: staffById.get(b.staffId).name.bg,
          name: b.name, phone: b.phone, email: b.email, note: b.note, status: b.status,
        }));
      return sendJson(res, 200, { bookings: list });
    }
    if (req.method === 'POST' && p === '/api/admin/cancel') {
      let body;
      try { body = await readBody(req); } catch (e) { return sendJson(res, 400, { error: 'bad_request' }); }
      const b = bookings.find((x) => x.id === body.id);
      if (!b) return sendJson(res, 404, { error: 'not_found' });
      b.status = 'cancelled';
      b.cancelledAt = new Date().toISOString();
      saveBookings();
      return sendJson(res, 200, { ok: true });
    }
  }
  return sendJson(res, 404, { error: 'not_found' });
}

/* ---------- статични файлове ---------- */
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/admin') rel = '/admin/index.html';
  if (rel.endsWith('/')) rel += 'index.html';
  if (rel.startsWith('/admin/') && !adminOk(req)) {
    res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Beauty Bar admin"', 'Content-Type': 'text/plain; charset=utf-8', ...SEC_HEADERS });
    return res.end('Unauthorized');
  }
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) {
      // чисти адреси: /en/prices -> /en/prices.html
      if (!path.extname(file)) return fs.readFile(file + '.html', (e2, d2) => {
        if (e2) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SEC_HEADERS }); return res.end('404'); }
        res.writeHead(200, { 'Content-Type': MIME['.html'], ...SEC_HEADERS }); res.end(d2);
      });
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SEC_HEADERS });
      return res.end('404');
    }
    const ext = path.extname(file).toLowerCase();
    const cache = ext === '.html' ? 'no-cache' : 'public, max-age=3600';
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cache, ...SEC_HEADERS });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    return serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) sendJson(res, 500, { error: 'server_error' });
  }
});
server.listen(PORT, () => console.log(`Beauty Bar Varna: http://localhost:${PORT}`));
