/* Beauty Bar Varna – админ „График“ */
(function () {
  'use strict';

  /* ---------- помощни ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') for (var s in v) el.style.setProperty(s, v[s]);
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v; // само за наши статични SVG
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(el, x); });
    else el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  var ICON = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4M10 15h5m-2-2 2 2-2 2"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  };
  function ic(name) { return h('span', { html: ICON[name], style: { display: 'contents' } }); }

  /* дати: всички като 'YYYY-MM-DD', смятани в UTC (без часови зони) */
  function D(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); }
  function S(d) { return d.toISOString().slice(0, 10); }
  function addDays(s, n) { var d = D(s); d.setUTCDate(d.getUTCDate() + n); return S(d); }
  function wd(s) { return D(s).getUTCDay(); }
  function monday(s) { return addDays(s, -((wd(s) + 6) % 7)); }
  function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function toMin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  var fmt = function (o) { return new Intl.DateTimeFormat('bg-BG', Object.assign({ timeZone: 'UTC' }, o)); };
  var F = { long: fmt({ weekday: 'long', day: 'numeric', month: 'long' }), dm: fmt({ day: 'numeric', month: 'long' }), month: fmt({ month: 'long', year: 'numeric' }),
    dow: fmt({ weekday: 'short' }), d: fmt({ day: 'numeric' }), mshort: fmt({ month: 'short' }) };
  function fLong(s) { return F.long.format(D(s)); }
  function fShort(s) { var y = s.slice(0, 4) !== (st.today || '').slice(0, 4); return fmt(y ? { day: 'numeric', month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' }).format(D(s)).replace(' г.', ''); }
  function fDow(s) { return F.dow.format(D(s)).replace('.', ''); }
  function durTxt(m) { var hh = Math.floor(m / 60), mm = m % 60; return (hh ? hh + ' ч' : '') + (hh && mm ? ' ' : '') + (mm ? mm + ' мин' : ''); }
  function money(n) { return Math.round(n) + ' €'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  var COLORS = ['#a35a4e', '#6f8466', '#b98d52', '#6a7896', '#8c6a8f'];
  var mobileMq = window.matchMedia('(max-width: 820px)');

  /* ---------- състояние ---------- */
  var st = {
    meta: null, today: '', date: '', view: mobileMq.matches ? 'day' : 'week', mc: '',
    on: {}, showCancelled: false, data: null, cache: {}, selected: null, scrollOnRender: true,
  };
  var LS = 'bb_admin';
  try { var saved = JSON.parse(localStorage.getItem(LS) || '{}'); if (saved.view && !mobileMq.matches) st.view = saved.view; if (saved.on) st.on = saved.on; } catch (e) {}
  function persist() { try { localStorage.setItem(LS, JSON.stringify({ view: st.view, on: st.on })); } catch (e) {} }

  function staff(id) { return st.meta.staff.filter(function (s) { return s.id === id; })[0] || { id: id, name: id, color: '#9c8f87' }; }
  function visibleStaff() { return st.meta.staff.filter(function (s) { return st.on[s.id] !== false; }); }
  function svc(id) { return st.meta.svcById[id]; }
  /* вид процедура: кратко име + цвят (палитрата е проверена за цветна слепота; винаги е с текст до нея) */
  var CAT = { face: ['Лице', '#d06a3c'], lashes: ['Мигли', '#5a5fc0'], hifu: ['HIFU', '#a8901c'], body: ['Тяло', '#c0478a'], laser: ['Лазер', '#0a92b8'] };
  function catOf(b) { var x = svc((b.serviceIds || [])[0]); return x && CAT[x.cat] ? CAT[x.cat] : null; }
  function catTag(b) { var c = catOf(b); return c ? h('i', { class: 'cat', style: { '--k': c[1] } }, c[0]) : null; }

  /* ---------- API ---------- */
  function api(path, body) {
    var opt = { credentials: 'same-origin', headers: {} };
    if (body) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch('/api/admin/' + path, opt).then(function (r) {
      if (r.status === 401) { fatal('Сесията изтече', 'Презаредете страницата и въведете паролата отново.'); throw new Error('401'); }
      if (r.status === 429 && path.indexOf('notices') < 0) {
        return r.clone().json().catch(function () { return {}; }).then(function (j) {
          if (j.error === 'locked') { fatal('Твърде много опити', 'Входът е заключен за 15 минути. Опитайте отново по-късно.'); throw new Error('401'); }
          return { ok: false, status: 429, data: j };
        });
      }
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, data: j }; });
    });
  }
  function fatal(title, text) {
    $('app').innerHTML = '';
    $('app').appendChild(h('div', { class: 'err-screen', style: { 'grid-column': '1 / -1', 'grid-row': '1 / -1' } },
      h('div', null, h('strong', null, title), h('p', null, text), h('button', { class: 'btn', type: 'button', onclick: function () { location.reload(); } }, 'Презареди'))));
  }
  var loadingN = 0;
  function busy(on) { loadingN += on ? 1 : -1; $('loading').classList.toggle('on', loadingN > 0); }
  function getRange(from, to, fresh) {
    var key = from + '|' + to;
    if (!fresh && st.cache[key] && Date.now() - st.cache[key].t < 30000) return Promise.resolve(st.cache[key].d);
    busy(true);
    return api('range?from=' + from + '&to=' + to).then(function (r) {
      busy(false);
      if (!r.ok) throw new Error(r.status);
      st.cache[key] = { t: Date.now(), d: r.data };
      return r.data;
    }, function (e) { busy(false); throw e; });
  }
  function invalidate() { st.cache = {}; }

  function viewRange() {
    if (st.view === 'list') return [st.date, addDays(st.date, 13)];
    if (st.view === 'month') { var f = monday(st.date.slice(0, 8) + '01'); return [f, addDays(f, 41)]; }
    var m = monday(st.date);
    return [m, addDays(m, 6)];
  }

  /* ---------- зареждане и рисуване ---------- */
  function load(opts) {
    opts = opts || {};
    var r = viewRange();
    return getRange(r[0], r[1], opts.fresh).then(function (d) {
      st.data = d;
      st.today = d.now.date;
      st.nowAt = Date.now();
      render();
      renderNextBar();
    }).catch(function (e) { if (e.message !== '401') toast('Грешка при зареждане', true); });
  }
  /* минути от полунощ (салонно време), броени от последното зареждане */
  function nowMin() { return st.data.now.minutes + Math.floor((Date.now() - (st.nowAt || Date.now())) / 60000); }
  /* лента „Сега / Следваща“ – за телефона */
  function renderNextBar() {
    var bar = $('nextbar');
    if (!bar || !st.data) return;
    var today = st.data.now.date;
    var src = st.data.hours[today] !== undefined || st.data.bookings.some(function (b) { return b.date === today; }) ? Promise.resolve(st.data) : getRange(today, today);
    src.then(function (d) {
      var m = nowMin();
      var list = d.bookings.filter(function (b) { return b.date === today && b.status === 'confirmed' && st.on[b.staffId] !== false && b.end > m; })
        .sort(function (a, b) { return a.start - b.start; });
      bar.textContent = '';
      var cur = list.filter(function (b) { return b.start <= m; });
      var nxt = list.filter(function (b) { return b.start > m; })[0];
      function item(b, label, cls) {
        var s = staff(b.staffId);
        return h('button', { type: 'button', class: 'nb-item ' + cls, style: { '--c': s.color }, onclick: function () { if (st.view === 'list') st.view = 'day'; go(today); openBooking(b); } },
          h('small', null, label), h('b', null, hhmm(b.start) + ' ' + b.name), h('span', null, b.service + ' · ' + s.name));
      }
      cur.forEach(function (b) { bar.appendChild(item(b, 'Сега · до ' + hhmm(b.end), 'now')); });
      if (nxt) {
        var mins = nxt.start - m;
        bar.appendChild(item(nxt, 'Следваща · ' + (mins < 60 ? 'след ' + mins + ' мин' : 'след ' + durTxt(Math.round(mins / 5) * 5)), mins <= 15 ? 'soon' : ''));
      }
      bar.hidden = !bar.children.length;
    }).catch(function () {});
  }
  function render() {
    renderTitle();
    renderSeg();
    renderWho();
    renderStrip();
    renderMini();
    renderStats();
    if (st.view === 'list') renderList(); else if (st.view === 'month') renderMonth(); else renderGrid();
  }
  function renderTitle() {
    var t = $('title');
    t.textContent = '';
    if (st.view === 'week') {
      var m = monday(st.date), e = addDays(m, 6);
      var sameM = D(m).getUTCMonth() === D(e).getUTCMonth();
      add(t, [F.d.format(D(m)), sameM ? '' : ' ' + ['яну', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'][D(m).getUTCMonth()], ' – ', F.dm.format(D(e))]);
    } else if (st.view === 'month') {
      var mt = fmt({ month: 'long', year: 'numeric' }).format(D(st.date.slice(0, 8) + '01')).replace(' г.', '');
      add(t, [h('em', null, mt.charAt(0).toUpperCase() + mt.slice(1))]);
    } else if (st.view === 'list') {
      add(t, ['Предстоящи ', h('em', null, 'от ' + F.dm.format(D(st.date)))]);
    } else {
      var lbl = st.date === st.today ? 'Днес' : st.date === addDays(st.today, 1) ? 'Утре' : st.date === addDays(st.today, -1) ? 'Вчера' : null;
      if (lbl) add(t, [h('em', null, lbl), ', ', F.dm.format(D(st.date))]); else add(t, fLong(st.date));
    }
    document.title = (typeof nt !== 'undefined' && nt.unread ? '(' + nt.unread + ') ' : '') + 'График – ' + t.textContent;
  }
  function renderSeg() {
    document.querySelectorAll('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === st.view)); });
  }
  function bookingsOf(date, staffId, withCancelled) {
    return st.data.bookings.filter(function (b) {
      return b.date === date && (!staffId || b.staffId === staffId) && st.on[b.staffId] !== false &&
        (b.status === 'confirmed' || b.status === 'noshow' || (withCancelled && st.showCancelled));
    });
  }
  function blocksOf(date, staffId) {
    return st.data.blocks.filter(function (k) {
      return k.date === date && (!staffId || k.staffId === staffId || k.staffId === 'all');
    });
  }

  function renderWho() {
    var box = $('who');
    box.textContent = '';
    var r = viewRange();
    st.meta.staff.forEach(function (s) {
      var n = st.data.bookings.filter(function (b) { return b.staffId === s.id && b.status === 'confirmed' && b.date >= r[0] && b.date <= r[1]; }).length;
      var cb = h('input', { type: 'checkbox', checked: st.on[s.id] !== false, onchange: function () {
        st.on[s.id] = cb.checked;
        if (!visibleStaff().length) { st.on[s.id] = true; cb.checked = true; }
        persist(); render();
      } });
      box.appendChild(h('label', { style: { '--c': s.color } }, cb, h('i', { class: 'sw' }), h('span', null, s.name), h('em', null, n ? plural(n, 'час', 'часа') : '—')));
    });
  }

  function dotsFor(date, data) {
    var on = {};
    data.bookings.forEach(function (b) { if (b.date === date && b.status === 'confirmed' && st.on[b.staffId] !== false) on[b.staffId] = 1; });
    return st.meta.staff.filter(function (s) { return on[s.id]; }).map(function (s) { return h('span', { style: { background: s.color } }); });
  }
  function renderStrip() {
    var box = $('strip');
    if (!mobileMq.matches) return;
    box.textContent = '';
    var m = monday(st.date);
    for (var i = 0; i < 7; i++) (function (d) {
      var cls = [d === st.today ? 'today' : '', d === st.date ? 'sel' : '', st.data.hours[d] ? '' : 'off'].join(' ');
      box.appendChild(h('button', { type: 'button', class: cls, 'aria-pressed': String(d === st.date), onclick: function () { go(d); } },
        h('small', null, fDow(d)), h('b', null, F.d.format(D(d))), h('i', null, dotsFor(d, st.data))));
    })(addDays(m, i));
  }

  var mcData = null;
  function renderMini() {
    var box = $('mc');
    var first = st.mc + '-01';
    $('mc-title').textContent = F.month.format(D(first)).replace(' г.', '');
    var start = monday(first);
    var r = viewRange();
    box.textContent = '';
    ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'].forEach(function (x) { box.appendChild(h('span', { class: 'mc-dow' }, x)); });
    var src = mcData && mcData.key === st.mc ? mcData.d : null;
    for (var i = 0; i < 42; i++) (function (d) {
      var cls = ['mc-day', d.slice(0, 7) !== st.mc ? 'out' : '', d === st.today ? 'today' : '', d === st.date ? 'sel' : '',
        st.view !== 'day' && d >= r[0] && d <= r[1] ? 'inview' : '', src && !src.hours[d] ? 'off' : ''].join(' ');
      box.appendChild(h('button', { type: 'button', class: cls, 'aria-label': fLong(d), onclick: function () { go(d); closeSide(); } },
        F.d.format(D(d)), src ? h('i', null, dotsFor(d, src)) : null));
    })(addDays(start, i));
    if (!src) {
      var key = st.mc;
      var last = addDays(addDays(st.mc + '-01', 32).slice(0, 7) + '-01', -1);
      getRange(st.mc + '-01', last).then(function (d) { mcData = { key: key, d: d }; if (st.mc === key) renderMini(); }).catch(function () {});
    }
  }

  function renderStats() {
    var dates = st.view === 'day' ? [st.date] : (function () { var r = viewRange(), a = []; for (var d = r[0]; d <= r[1]; d = addDays(d, 1)) if (st.view !== 'month' || d.slice(0, 7) === st.date.slice(0, 7)) a.push(d); return a; })();
    var list = [], cap = 0, used = 0;
    dates.forEach(function (d) {
      var win = st.data.hours[d];
      visibleStaff().forEach(function (s) {
        var bs = bookingsOf(d, s.id, false).filter(function (x) { return x.status === 'confirmed'; });
        list = list.concat(bs);
        if (win) {
          var free = win[1] - win[0];
          blocksOf(d, s.id).forEach(function (k) { free -= Math.max(0, Math.min(k.end, win[1]) - Math.max(k.start, win[0])); });
          cap += Math.max(0, free);
        }
        bs.forEach(function (b) { used += b.end - b.start; });
      });
    });
    $('stats-title').textContent = st.view === 'day' ? (st.date === st.today ? 'Днес' : F.dm.format(D(st.date))) : st.view === 'week' ? 'Седмицата' : st.view === 'month' ? 'Месецът' : 'Следващите 14 дни';
    var rev = list.reduce(function (a, b) { return a + (b.price || 0); }, 0);
    var box = $('stats');
    box.textContent = '';
    [[list.length, list.length === 1 ? 'час' : 'часа'], [cap ? Math.min(100, Math.round(used / cap * 100)) + '%' : '—', 'заетост'], [money(rev), 'оборот']].forEach(function (x) {
      box.appendChild(h('div', { class: 'stat' }, h('b', null, x[0]), h('small', null, x[1])));
    });
    // следваща клиентка
    var nb = $('next');
    nb.textContent = '';
    var now = st.data.now;
    var upcoming = st.data.bookings.filter(function (b) {
      return b.status === 'confirmed' && st.on[b.staffId] !== false && (b.date > now.date || (b.date === now.date && b.end > now.minutes));
    }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.start - b.start; })[0];
    if (upcoming) {
      var when = upcoming.date === now.date ? (upcoming.start <= now.minutes ? 'сега' : 'днес') : fDow(upcoming.date) + ' ' + F.d.format(D(upcoming.date));
      nb.appendChild(h('button', { class: 'next', type: 'button', onclick: function () { go(upcoming.date); openBooking(upcoming); } },
        h('time', null, hhmm(upcoming.start)),
        h('span', null, h('b', null, upcoming.name), h('small', null, 'Следваща · ' + when + ' · ' + staff(upcoming.staffId).name))));
    } else nb.appendChild(h('div', { class: 'next none' }, 'Няма предстоящи часове тази седмица.'));
  }

  /* ---------- мрежа (ден / седмица) ---------- */
  function hourBounds(dates) {
    var lo = 9 * 60, hi = 19 * 60, any = false;
    dates.forEach(function (d) {
      var w = st.data.hours[d];
      if (w) { if (!any) { lo = w[0]; hi = w[1]; any = true; } lo = Math.min(lo, w[0]); hi = Math.max(hi, w[1]); }
      bookingsOf(d, null, true).forEach(function (b) { lo = Math.min(lo, b.start); hi = Math.max(hi, b.end); });
      blocksOf(d).forEach(function (k) { if (k.end - k.start < 1440) { lo = Math.min(lo, k.start); hi = Math.max(hi, k.end); } });
    });
    return [Math.max(0, Math.floor((lo - 30) / 60) * 60), Math.min(1440, Math.ceil((hi + 30) / 60) * 60)];
  }
  function renderGrid() {
    var board = $('board');
    var prevScroll = board.scrollTop;
    board.textContent = '';
    var HOUR = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hour')) || 76;
    var PX = HOUR / 60;
    var vs = visibleStaff();
    var cols = [];
    if (st.view === 'day') vs.forEach(function (s) { cols.push({ date: st.date, lanes: [s], staffHead: s }); });
    else { var m = monday(st.date); for (var i = 0; i < 7; i++) cols.push({ date: addDays(m, i), lanes: vs }); }
    var dates = cols.map(function (c) { return c.date; }).filter(function (d, i, a) { return a.indexOf(d) === i; });
    var b = hourBounds(dates), h0 = b[0], h1 = b[1];
    var H = (h1 - h0) * PX;
    var grid = h('div', { class: 'grid', style: { '--cols': cols.length, '--colmin': st.view === 'day' ? (mobileMq.matches ? '130px' : '200px') : '112px' } });

    // заглавия
    grid.appendChild(h('div', { class: 'gh corner' }));
    cols.forEach(function (c) {
      if (c.staffHead) {
        var n = bookingsOf(c.date, c.staffHead.id, false).filter(function (x) { return x.status === 'confirmed'; }).length;
        grid.appendChild(h('div', { class: 'gh staff', style: { '--c': c.staffHead.color } }, h('span', { class: 'av' }, c.staffHead.name.charAt(0)),
          h('div', null, h('b', null, c.staffHead.name), h('small', null, !st.data.hours[c.date] ? 'почивен ден' : n ? plural(n, 'час', 'часа') : 'свободна'))));
      } else {
        var cls = 'gh' + (c.date === st.today ? ' today' : '') + (st.data.hours[c.date] ? '' : ' off');
        grid.appendChild(h('button', { type: 'button', class: cls, title: 'Отвори деня', onclick: function () { st.view = 'day'; go(c.date); } },
          h('small', null, fDow(c.date)), h('b', null, F.d.format(D(c.date))),
          h('div', { class: 'lanes' }, dotsFor(c.date, st.data))));
      }
    });
    // часова скала
    var rail = h('div', { class: 'rail', style: { height: H + 'px' } });
    for (var t = h0; t < h1; t += 60) rail.appendChild(h('span', { style: { top: (t - h0) * PX + 'px' } }, hhmm(t)));
    grid.appendChild(rail);

    var now = st.data.now;
    cols.forEach(function (c) {
      var col = h('div', { class: 'col' + (c.date === st.today ? ' today' : ''), style: { height: H + 'px', '--hour': HOUR + 'px', 'background-position': '0 ' + (-(h0 % 60) * PX) + 'px' } });
      var win = st.data.hours[c.date];
      // неработно време
      if (!win) col.appendChild(h('div', { class: 'closed full', style: { top: 0, height: H + 'px' } }));
      else {
        if (win[0] > h0) col.appendChild(h('div', { class: 'closed', style: { top: 0, height: (win[0] - h0) * PX + 'px' } }));
        if (win[1] < h1) col.appendChild(h('div', { class: 'closed', style: { top: (win[1] - h0) * PX + 'px', height: (h1 - win[1]) * PX + 'px' } }));
      }
      // елементи в колоната; застъпващите се делят ширината, останалите са на цяла ширина
      var items = [], seenBlk = {};
      c.lanes.forEach(function (s) {
        blocksOf(c.date, s.id).forEach(function (k) {
          if (seenBlk[k.id]) return;
          seenBlk[k.id] = 1;
          var top = Math.max(k.start, h0), bot = Math.min(k.end, h1);
          if (bot > top) items.push({ a: top, z: bot, k: k, s: s });
        });
        bookingsOf(c.date, s.id, true).forEach(function (bk) {
          items.push({ a: bk.start, z: bk.end, b: bk, s: s });
        });
      });
      layout(items);
      col.dataset.date = c.date;
      if (c.lanes.length === 1) col.dataset.staff = c.lanes[0].id;
      // свободни места ≥ 30 мин (само когато колоната е на една служителка)
      if (win && c.lanes.length === 1 && c.date >= now.date) {
        var busyL = items.filter(function (it) { return it.k || it.b.status === 'confirmed'; })
          .map(function (it) { return [it.a, it.b ? it.z + (it.b.buf || 0) : it.z]; }).sort(function (x, y) { return x[0] - y[0]; });
        var cur = win[0];
        if (c.date === now.date) cur = Math.max(cur, Math.ceil(now.minutes / 15) * 15);
        busyL.concat([[win[1], win[1]]]).forEach(function (x) {
          var end = Math.min(x[0], win[1]);
          if (end - cur >= 30) (function (gs, ge, s) {
            col.appendChild(h('button', { type: 'button', class: 'gap', style: { top: (gs - h0) * PX + 2 + 'px', height: (ge - gs) * PX - 4 + 'px' },
              title: 'Нов час в ' + hhmm(gs),
              onclick: function (e) { e.stopPropagation(); openNew({ date: c.date, time: hhmm(gs), staffId: s.id }); } },
              h('span', null, 'свободно ' + durTxt(ge - gs))));
          })(cur, end, c.lanes[0]);
          cur = Math.max(cur, x[1]);
        });
      }
      items.forEach(function (it) {
        var left = 'calc(' + (it.col / it.n * 100) + '% + 3px)', width = 'calc(' + (100 / it.n) + '% - 6px)';
        if (it.k) {
          var k = it.k, full = k.staffId === 'all';
          var who = full ? 'Целият салон' : (st.view === 'week' && c.lanes.length > 1 ? it.s.name : '');
          col.appendChild(h('button', { type: 'button', class: 'blk', style: { top: (it.a - h0) * PX + 1 + 'px', height: Math.max(20, (it.z - it.a) * PX - 2) + 'px', left: left, width: width },
            title: 'Затворено · ' + (full ? 'целият салон' : it.s.name) + (k.reason ? ' · ' + k.reason : ''),
            onclick: function (e) { e.stopPropagation(); openBlockInfo(k); } },
            h('b', null, ic('lock'), 'Затворено'), h('span', null, [who, k.reason].filter(Boolean).join(' · ') || (k.end - k.start >= 1440 ? 'цял ден' : hhmm(k.start) + '–' + hhmm(k.end)))));
          return;
        }
        var bk = it.b, s = it.s;
        var top = (bk.start - h0) * PX, ht = (bk.end - bk.start) * PX;
        var narrow = it.n > 1 && st.view === 'week';
        var past = bk.date < now.date || (bk.date === now.date && bk.end <= now.minutes);
        var cls = 'ev' + (ht < 40 || narrow && ht < 56 ? ' tiny' : ht < 64 ? ' mid' : '') + (past ? ' past' : '') + (bk.status === 'noshow' ? ' noshow' : bk.status !== 'confirmed' ? ' cancelled' : '') + (bk.note ? ' note' : '') + (st.selected === bk.id ? ' sel' : '');
        if (bk.status === 'confirmed' && bk.buf) col.appendChild(h('div', { class: 'buf', style: { '--c': s.color, top: top + ht + 'px', height: bk.buf * PX + 'px', left: left, width: width } }));
        col.appendChild(h('button', { type: 'button', class: cls, 'data-id': bk.id, style: { '--c': s.color, top: top + 1 + 'px', height: Math.max(22, ht - 2) + 'px', left: left, width: width },
          title: hhmm(bk.start) + '–' + hhmm(bk.end) + ' · ' + bk.name + ' · ' + bk.service + ' · ' + s.name,
          onclick: function (e) { e.stopPropagation(); if (dragJustEnded) return; openBooking(bk); },
          onpointerdown: function (e) { if (bk.status === 'confirmed' && !past) dragStart(e, bk, h0, PX); } },
          h('span', { class: 't' }, hhmm(bk.start) + (ht >= 40 && !narrow ? '–' + hhmm(bk.end) : ''), narrow ? null : catTag(bk)), h('span', { class: 'n' }, bk.name), h('span', { class: 's' }, bk.service)));
      });
      // линия „сега“
      if (c.date === now.date && now.minutes >= h0 && now.minutes <= h1) col.appendChild(h('div', { class: 'nowline', style: { top: (now.minutes - h0) * PX + 'px' } }));
      // клик в празно
      col.addEventListener('click', function (e) {
        var r = col.getBoundingClientRect();
        var min = h0 + Math.floor((e.clientY - r.top) / PX / 15) * 15;
        showGhost(col, min, PX, h0);
        slotMenu(e.clientX, e.clientY, c.date, min, c.lanes.length === 1 ? c.lanes[0] : null);
      });
      grid.appendChild(col);
    });
    board.appendChild(grid);
    // скрол: към сега/първия час, иначе запази позицията
    if (st.scrollOnRender) {
      st.scrollOnRender = false;
      var target = dates.indexOf(now.date) >= 0 ? now.minutes - 90 : (function () {
        var f = 24 * 60;
        dates.forEach(function (d) { bookingsOf(d, null, false).forEach(function (x) { f = Math.min(f, x.start); }); var w = st.data.hours[d]; if (w) f = Math.min(f, w[0]); });
        return f - 30;
      })();
      board.scrollTop = Math.max(0, (target - h0) * PX);
    } else board.scrollTop = prevScroll;
  }
  /* месец: всеки ден с брой часове, заетост и оборот */
  function renderMonth() {
    var board = $('board'), r = viewRange(), mon = st.date.slice(0, 7);
    board.textContent = '';
    var g = h('div', { class: 'month' });
    ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'].forEach(function (x) { g.appendChild(h('div', { class: 'mo-dow' }, x)); });
    for (var d = r[0]; d <= r[1]; d = addDays(d, 1)) (function (d) {
      var win = st.data.hours[d], bs = bookingsOf(d, null, false).filter(function (b) { return b.status === 'confirmed'; });
      var cap = 0, used = 0, rev = 0;
      visibleStaff().forEach(function (s) {
        if (!win) return;
        var free = win[1] - win[0];
        blocksOf(d, s.id).forEach(function (k) { free -= Math.max(0, Math.min(k.end, win[1]) - Math.max(k.start, win[0])); });
        cap += Math.max(0, free);
      });
      bs.forEach(function (b) { used += b.end - b.start; rev += b.price || 0; });
      var pct = cap ? Math.min(100, Math.round(used / cap * 100)) : 0;
      var cls = 'mo-day' + (d.slice(0, 7) !== mon ? ' out' : '') + (d === st.today ? ' today' : '') + (!win ? ' off' : '') + (d < st.today ? ' past' : '');
      var ns = bookingsOf(d, null, false).filter(function (b) { return b.status === 'noshow'; }).length;
      g.appendChild(h('button', { type: 'button', class: cls, title: fLong(d) + (bs.length ? ' · ' + plural(bs.length, 'час', 'часа') + ' · ' + pct + '% заетост · ' + money(rev) : ''),
        onclick: function () { st.view = 'day'; persist(); go(d); } },
        h('div', { class: 'mo-top' }, h('b', null, String(+d.slice(8))), !win ? h('small', null, 'почивен') : bs.length ? h('small', null, plural(bs.length, 'час', 'часа')) : null),
        win && bs.length ? h('div', { class: 'mo-bar', 'aria-hidden': 'true' }, h('i', { style: { width: pct + '%' } })) : null,
        win && bs.length ? h('div', { class: 'mo-foot' }, h('span', null, pct + '%'), h('span', null, money(rev))) : null,
        h('div', { class: 'lanes' }, dotsFor(d, st.data)),
        ns ? h('span', { class: 'mo-ns' }, 'не дойде: ' + ns) : null));
    })(d);
    board.appendChild(g);
  }

  /* подреждане на застъпващи се елементи: it.col = колона, it.n = колони в групата */
  function layout(items) {
    items.sort(function (x, y) { return x.a - y.a || (y.z - y.a) - (x.z - x.a); });
    var group = [], ends = [], maxEnd = -1;
    function flush() { group.forEach(function (it) { it.n = ends.length; }); group = []; ends = []; }
    items.forEach(function (it) {
      if (it.a >= maxEnd) { flush(); maxEnd = -1; }
      var c = 0;
      while (c < ends.length && ends[c] > it.a) c++;
      ends[c] = it.z; it.col = c;
      group.push(it);
      maxEnd = Math.max(maxEnd, it.z);
    });
    flush();
  }
  function showGhost(col, min, PX, h0) {
    clearGhost();
    col.appendChild(h('div', { class: 'ghost', style: { top: (min - h0) * PX + 'px', height: 30 * PX + 'px' } }, hhmm(min)));
  }
  function clearGhost() { document.querySelectorAll('.ghost').forEach(function (g) { g.remove(); }); }

  /* ---------- преместване с влачене ----------
     мишка: влачи веднага; телефон: задръж ~0,4 с, после влачи (иначе е обикновен скрол) */
  var dragJustEnded = false;
  function dragStart(e, bk, h0, PX) {
    if (e.button > 0) return;
    var el = e.currentTarget, touch = e.pointerType === 'touch';
    var sx = e.clientX, sy = e.clientY, lx = sx, ly = sy;
    var grab = (sy - el.getBoundingClientRect().top) / PX; // минути от началото на часа до пръста
    var dur = bk.end - bk.start, on = false, timer = null, ghost = null, target = null;
    function begin() {
      on = true;
      el.classList.add('dragging');
      document.body.classList.add('is-dragging');
      if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) {}
      ghost = h('div', { class: 'drag-ghost', style: { '--c': staff(bk.staffId).color, height: dur * PX + 'px' } });
      move(lx, ly);
    }
    function move(x, y) {
      lx = x; ly = y;
      if (!on) {
        if (Math.abs(x - sx) + Math.abs(y - sy) > (touch ? 10 : 5)) { if (touch) end(); else begin(); }
        return;
      }
      var board = $('board'), br = board.getBoundingClientRect();
      if (y < br.top + 40) board.scrollTop -= 12; else if (y > br.bottom - 40) board.scrollTop += 12;
      var under = document.elementFromPoint(x, y), col = under && under.closest && under.closest('.col');
      if (!col || !col.dataset.date) return;
      var r = col.getBoundingClientRect();
      var min = Math.max(0, h0 + Math.round(((y - r.top) / PX - grab) / 15) * 15);
      var sid = col.dataset.staff || bk.staffId;
      target = { date: col.dataset.date, staffId: sid, min: min };
      if (ghost.parentNode !== col) col.appendChild(ghost);
      ghost.style.setProperty('--c', staff(sid).color);
      ghost.style.top = (min - h0) * PX + 'px';
      ghost.textContent = hhmm(min) + '–' + hhmm(min + dur) + (sid !== bk.staffId ? ' · ' + staff(sid).name : '');
    }
    function end() {
      clearTimeout(timer);
      document.removeEventListener('pointermove', pm); document.removeEventListener('pointerup', up);
      document.removeEventListener('touchmove', tm, { passive: false }); document.removeEventListener('touchend', up); document.removeEventListener('touchcancel', up);
      if (!on) return;
      on = false;
      el.classList.remove('dragging');
      document.body.classList.remove('is-dragging');
      dragJustEnded = true; setTimeout(function () { dragJustEnded = false; }, 350);
      var t = target;
      if (t && (t.date !== bk.date || t.staffId !== bk.staffId || t.min !== bk.start)) {
        ghost.classList.add('drop');
        openMove(bk, { date: t.date, staffId: t.staffId, time: hhmm(t.min) }, function () { if (ghost) ghost.remove(); });
      } else if (ghost) ghost.remove();
    }
    function pm(ev) { if (ev.pointerType === 'mouse') move(ev.clientX, ev.clientY); }
    function tm(ev) { var p = ev.touches[0]; if (on) ev.preventDefault(); move(p.clientX, p.clientY); }
    function up() { end(); }
    if (touch) {
      timer = setTimeout(begin, 380);
      document.addEventListener('touchmove', tm, { passive: false });
      document.addEventListener('touchend', up); document.addEventListener('touchcancel', up);
    } else {
      document.addEventListener('pointermove', pm); document.addEventListener('pointerup', up);
    }
  }

  function slotMenu(x, y, date, min, s) {
    var pop = $('pop');
    pop.textContent = '';
    pop.appendChild(h('header', null, hhmm(min), h('small', null, fLong(date) + (s ? ' · ' + s.name : ''))));
    if (s) {
      pop.appendChild(h('button', { type: 'button', onclick: function () { closePop(); openNew({ date: date, time: hhmm(min), staffId: s.id }); } }, ic('plus'), 'Нов час тук'));
    } else {
      visibleStaff().forEach(function (x) {
        pop.appendChild(h('button', { type: 'button', onclick: function () { closePop(); openNew({ date: date, time: hhmm(min), staffId: x.id }); } },
          h('span', { class: 'dot', style: { width: '9px', height: '9px', 'border-radius': '50%', background: x.color, margin: '0 4px' } }), 'Нов час · ' + x.name));
      });
    }
    pop.appendChild(h('button', { type: 'button', onclick: function () { closePop(); openBlock({ staffId: s ? s.id : null, from: date, start: hhmm(min), end: hhmm(Math.min(min + 60, 1439)) }); } }, ic('lock'), 'Затвори време оттук'));
    pop.hidden = false;
    var w = pop.offsetWidth, ht = pop.offsetHeight;
    pop.style.left = Math.min(x + 8, innerWidth - w - 10) + 'px';
    pop.style.top = Math.min(y + 8, innerHeight - ht - 10) + 'px';
    setTimeout(function () { document.addEventListener('click', outsidePop, true); }, 0);
  }
  function outsidePop(e) { if (!$('pop').contains(e.target)) { closePop(); if (e.target.closest && e.target.closest('.col')) { e.stopPropagation(); e.preventDefault(); } } }
  function closePop() { $('pop').hidden = true; clearGhost(); document.removeEventListener('click', outsidePop, true); }

  /* ---------- списък ---------- */
  function renderList() {
    var board = $('board');
    board.textContent = '';
    var box = h('div', { class: 'agenda' });
    var any = false;
    for (var i = 0; i < 14; i++) {
      var d = addDays(st.date, i);
      var items = [];
      bookingsOf(d, null, true).forEach(function (b) { items.push({ t: b.start, b: b }); });
      var seen = {};
      blocksOf(d).forEach(function (k) { if ((k.staffId === 'all' || st.on[k.staffId] !== false) && !seen[k.id]) { seen[k.id] = 1; items.push({ t: k.start, k: k }); } });
      if (!items.length) continue;
      any = true;
      items.sort(function (a, b) { return a.t - b.t; });
      var conf = items.filter(function (x) { return x.b && x.b.status === 'confirmed'; }).length;
      var sec = h('section', { class: 'ag-day' }, h('h2', null, fLong(d), d === st.today ? h('span', { class: 'tag' }, 'днес') : null, h('small', null, conf ? plural(conf, 'час', 'часа') : '')));
      items.forEach(function (x) {
        if (x.b) {
          var b = x.b, s = staff(b.staffId);
          sec.appendChild(h('button', { type: 'button', class: 'ag-item' + (b.status === 'noshow' ? ' noshow' : b.status !== 'confirmed' ? ' cancelled' : ''), onclick: function () { openBooking(b); } },
            h('time', null, hhmm(b.start), h('small', null, 'до ' + hhmm(b.end))),
            h('span', null, h('b', null, b.name, catTag(b)), h('span', { class: 'meta' }, b.service + (b.phone ? ' · ' + b.phone : ''))),
            h('span', { class: 'chip' + (b.status !== 'confirmed' ? ' st-cancelled' : ''), style: { '--c': s.color } }, b.status === 'noshow' ? 'не дойде' : b.status !== 'confirmed' ? 'отменен' : s.name)));
        } else {
          var k = x.k;
          sec.appendChild(h('button', { type: 'button', class: 'ag-item block', onclick: function () { openBlockInfo(k); } },
            h('time', null, k.end - k.start >= 1440 ? 'цял' : hhmm(k.start), h('small', null, k.end - k.start >= 1440 ? 'ден' : 'до ' + hhmm(k.end))),
            h('span', null, h('b', null, 'Затворено' + (k.reason ? ' · ' + k.reason : ''))),
            h('span', { class: 'chip', style: { '--c': k.staffId === 'all' ? '#3d322c' : staff(k.staffId).color } }, k.staffId === 'all' ? 'салонът' : staff(k.staffId).name)));
        }
      });
      box.appendChild(sec);
    }
    if (!any) box.appendChild(h('div', { class: 'ag-empty' }, h('strong', null, 'Тихо е…'), 'Няма записани часове през следващите 14 дни.'));
    board.appendChild(box);
    board.scrollTop = 0;
  }

  /* ---------- навигация ---------- */
  function go(date) {
    if (date) st.date = date;
    st.mc = st.date.slice(0, 7);
    st.scrollOnRender = true;
    load();
  }
  function step(dir) {
    if (st.view === 'month') {
      var y = +st.date.slice(0, 4), mo = +st.date.slice(5, 7) + dir;
      if (mo < 1) { mo = 12; y--; } if (mo > 12) { mo = 1; y++; }
      return go(y + '-' + String(mo).padStart(2, '0') + '-01');
    }
    var n = st.view === 'day' ? 1 : st.view === 'week' ? 7 : 14;
    go(addDays(st.date, dir * n));
  }
  function setView(v) {
    if (v === st.view) return;
    st.view = v; persist();
    go();
  }

  /* ---------- панел отдясно ---------- */
  var sheetOnClose = null, lastFocus = null;
  function sheet(title, eyebrow, body, foot, onClose) {
    var sh = $('sheet');
    lastFocus = document.activeElement;
    var t = $('sh-title');
    t.textContent = '';
    if (eyebrow) t.appendChild(h('small', null, eyebrow));
    add(t, title);
    $('sh-body').textContent = ''; add($('sh-body'), body);
    $('sh-foot').textContent = ''; add($('sh-foot'), foot);
    $('sh-foot').hidden = !foot || (Array.isArray(foot) && !foot.filter(Boolean).length);
    sheetOnClose = onClose || null;
    $('scrim').hidden = false; sh.hidden = false;
    requestAnimationFrame(function () { $('scrim').classList.add('on'); sh.classList.add('on'); });
    $('sh-body').scrollTop = 0;
    setTimeout(function () { var f = sh.querySelector('[autofocus]') || $('sh-close'); if (f && !mobileMq.matches) f.focus(); }, 60);
  }
  function closeSheet() {
    var sh = $('sheet');
    if (sh.hidden) return;
    sh.classList.remove('on'); $('scrim').classList.remove('on');
    setTimeout(function () { sh.hidden = true; $('scrim').hidden = true; }, 300);
    if (sheetOnClose) sheetOnClose();
    sheetOnClose = null;
    if (st.selected) { st.selected = null; document.querySelectorAll('.ev.sel').forEach(function (e) { e.classList.remove('sel'); }); }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function btn(label, cls, onclick, attrs) { return h('button', Object.assign({ type: 'button', class: 'btn ' + (cls || ''), onclick: onclick }, attrs || {}), label); }

  /* ---------- детайли за час ---------- */
  function openBooking(b) {
    st.selected = b.id;
    document.querySelectorAll('.ev').forEach(function (e) { e.classList.toggle('sel', e.dataset.id === b.id); });
    var s = staff(b.staffId);
    var cancelled = b.status === 'cancelled', noshow = b.status === 'noshow';
    var nowD = st.data.now, started = b.date < nowD.date || (b.date === nowD.date && b.start <= nowMin());
    var tel = (b.phone || '').replace(/[^\d+]/g, '');
    var ticket = h('div', { class: 'ticket' },
      h('div', { class: 'tk-top' },
        h('div', { class: 'tk-when' }, hhmm(b.start), h('span', null, ' – '), hhmm(b.end)),
        h('div', { class: 'tk-date' }, fLong(b.date) + ' · ' + durTxt(b.end - b.start)),
        h('span', { class: 'chip', style: { '--c': s.color } }, s.name)),
      cancelled || noshow ? h('div', { style: { 'padding-top': '14px' } }, h('span', { class: 'stamp' }, noshow ? 'Не дойде' : 'Отменен')) : null,
      h('div', { class: 'tk-rows' },
        h('div', { class: 'tk-row' }, ic('user'), h('div', null, h('b', null, b.name),
          b.phone ? h('small', null, h('a', { href: 'tel:' + tel }, b.phone)) : null,
          b.email ? h('small', null, h('a', { href: 'mailto:' + b.email }, b.email)) : null)),
        h('div', { class: 'tk-row' }, ic('spark'), h('div', null,
          (b.serviceIds || []).map(function (id) { var x = svc(id); return h('div', { class: 'tk-svc' }, h('span', null, x ? x.name : id), h('span', null, x ? durTxt(x.dur) + ' · ' + money(x.price) : '')); }),
          (b.serviceIds || []).length > 1 || b.price ? h('div', { class: 'tk-total' }, h('span', null, 'Общо'), h('span', null, money(b.price || 0))) : null)),
        b.note ? h('div', { class: 'tk-row' }, ic('note'), h('div', { class: 'tk-note' }, b.note)) : null));
    var quick = !cancelled && (b.phone || b.email) ? h('div', { class: 'quick' },
      b.phone ? h('a', { href: 'tel:' + tel }, ic('phone'), 'Обади се') : null,
      b.phone ? h('a', { href: 'sms:' + tel }, ic('sms'), 'SMS') : null,
      b.email ? h('a', { href: 'mailto:' + b.email }, ic('mail'), 'Имейл') : null) : null;
    var created = b.createdAt ? h('p', { class: 'meta-line' }, 'Записан на ' + new Date(b.createdAt).toLocaleString('bg-BG', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) : null;
    var foot = cancelled
      ? [btn('Възстанови часа', '', function () { restore(b); })]
      : noshow ? [btn('Всъщност дойде', 'btn-soft', function () { setNoShow(b, false); })]
      : started ? [btn([ic('user'), 'Не дойде'], 'btn-soft', function () { setNoShow(b, true); }), btn([ic('edit'), 'Редактирай'], 'btn-soft', function () { openEdit(b); }),
        btn('Отмени часа', 'btn-ghost', function () { openCancel(b); })]
      : [btn([ic('move'), 'Премести'], 'btn-soft', function () { openMove(b); }), btn([ic('edit'), 'Редактирай'], 'btn-soft', function () { openEdit(b); }),
        btn('Отмени часа', 'btn-ghost', function () { openCancel(b); })];
    var srcBox = h('div');
    var histBox = h('div');
    sheet(b.name, cancelled ? 'Отменен час' : noshow ? 'Не дойде' : 'Час', [ticket, srcBox, quick, histBox, created], foot);
    if (b.src) sourceInfo(b, srcBox);
    clientHistory(b, histBox);
  }
  /* карта на клиентката: предишни и бъдещи посещения по телефон/имейл */
  function clientHistory(b, box) {
    if (!b.phone && !b.email) return;
    api('client?phone=' + encodeURIComponent(b.phone || '') + '&email=' + encodeURIComponent(b.email || '')).then(function (r) {
      var all = ((r.data && r.data.bookings) || []).filter(function (x) { return x.id !== b.id; });
      if (st.selected !== b.id) return;
      var today = st.today;
      var done = all.filter(function (x) { return x.status === 'confirmed' && x.date < today; });
      var next = all.filter(function (x) { return x.status === 'confirmed' && x.date >= today; }).reverse();
      var canc = all.filter(function (x) { return x.status === 'cancelled'; }).length;
      var ns = all.filter(function (x) { return x.status === 'noshow'; }).length + (b.status === 'noshow' ? 1 : 0);
      var spent = done.reduce(function (a, x) { return a + (x.price || 0); }, 0);
      var card = h('div', { class: 'client' },
        h('div', { class: 'cl-head' }, h('b', null, done.length >= 3 ? 'Редовна клиентка' : done.length ? 'Идвала е и преди' : 'Първо посещение'),
          h('span', null, done.length ? plural(done.length, 'посещение', 'посещения') + ' · ' + money(spent) : 'Няма предишни часове')),
        ns ? h('p', { class: 'cl-warn strong' }, '⚠ Не е дошла ' + (ns === 1 ? '1 път' : ns + ' пъти') + ' – добре е да потвърдите часа предварително') : null,
        canc ? h('p', { class: 'cl-warn' }, 'Отменени часове: ' + canc) : null);
      function row(x, upcoming) {
        return h('button', { type: 'button', class: 'cl-row' + (upcoming ? ' up' : '') + (x.status === 'noshow' ? ' noshow' : x.status !== 'confirmed' ? ' cancelled' : ''), onclick: function () { st.view = st.view === 'list' ? 'list' : 'day'; go(x.date); openBooking(x); } },
          h('time', null, fShort(x.date)), h('span', null, (x.status === 'noshow' ? 'Не дойде · ' : '') + x.service), h('small', null, staff(x.staffId).name));
      }
      if (next.length) { card.appendChild(h('small', { class: 'cl-lbl' }, 'Предстоящи')); next.slice(0, 3).forEach(function (x) { card.appendChild(row(x, true)); }); }
      var past = all.filter(function (x) { return x.date < today || x.status !== 'confirmed'; }).filter(function (x) { return next.indexOf(x) < 0; });
      if (past.length) { card.appendChild(h('small', { class: 'cl-lbl' }, 'Предишни')); past.slice(0, 5).forEach(function (x) { card.appendChild(row(x)); }); }
      var lastNote = all.filter(function (x) { return x.note; })[0];
      if (lastNote && lastNote.note !== b.note) card.appendChild(h('p', { class: 'cl-note' }, ic('note'), h('span', null, h('b', null, fShort(lastNote.date) + ': '), lastNote.note)));
      box.appendChild(card);
    }).catch(function () {});
  }
  function setNoShow(b, on) {
    api('noshow', { id: b.id, on: on }).then(function (r) {
      if (!r.ok) return toast(r.data.error === 'not_started' ? 'Часът още не е започнал.' : 'Неуспешно', true);
      closeSheet(); invalidate(); load({ fresh: true });
      toast(on ? b.name + ' – отбелязано „не дойде“' : 'Отбелязването е махнато', false, on ? 'Върни' : null, on ? function () { setNoShow(b, false); } : null);
    });
  }
  /* ---------- статистика ---------- */
  function delta(cur, prev, unit) {
    if (!prev) return null;
    var d = Math.round((cur - prev) / prev * 100);
    return h('small', { class: 'dl ' + (d > 0 ? 'up' : d < 0 ? 'down' : '') }, (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '') + Math.abs(d) + '% спрямо ' + unit);
  }
  function bars(rows, max, fmtV) {
    return h('div', { class: 'hbars' }, rows.map(function (r) {
      return h('div', { class: 'hb', title: r.label + ': ' + fmtV(r) },
        h('span', { class: 'hb-l' }, r.dot ? h('i', { style: { background: r.dot } }) : null, r.label),
        h('span', { class: 'hb-t' }, h('i', { style: { width: (max && r.v ? Math.max(2, r.v / max * 100) : 0) + '%' } })),
        h('span', { class: 'hb-v' }, fmtV(r)));
    }));
  }
  function openStats(month) {
    var body = h('div', { class: 'stats-sh' }, h('p', { class: 'none' }, 'Зареждане…'));
    var mn = function (m) { var t = fmt({ month: 'long', year: 'numeric' }).format(D(m + '-01')).replace(' г.', ''); return t.charAt(0).toUpperCase() + t.slice(1); };
    var shift = function (m, n) { var y = +m.slice(0, 4), mo = +m.slice(5) + n; if (mo < 1) { mo = 12; y--; } if (mo > 12) { mo = 1; y++; } return y + '-' + String(mo).padStart(2, '0'); };
    var last = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
    sheet('Статистика', mn(month), body, [
      btn('‹ ' + mn(shift(month, -1)).split(' ')[0], 'btn-ghost', function () { openStats(shift(month, -1)); }),
      h('a', { class: 'btn btn-soft', href: '/api/admin/export.csv?from=' + month + '-01&to=' + month + '-' + String(last).padStart(2, '0'), download: '' }, ic('note'), 'Свали CSV'),
      btn(mn(shift(month, 1)).split(' ')[0] + ' ›', 'btn-ghost', function () { openStats(shift(month, 1)); })]);
    api('stats?month=' + month).then(function (r) {
      if (!r.ok) { body.textContent = 'Грешка при зареждане.'; return; }
      var c = r.data.cur, pv = r.data.prev, prevName = mn(pv.month).split(' ')[0].toLowerCase();
      body.textContent = '';
      var occ = c.capacity ? Math.round(c.minutes / c.capacity * 100) : 0;
      var tile = function (v, l, d, cls) { return h('div', { class: 'kpi' + (cls ? ' ' + cls : '') }, h('b', null, v), h('span', null, l), d); };
      body.appendChild(h('div', { class: 'kpis' },
        tile(money(c.revenue), 'оборот', delta(c.revenue, pv.revenue, prevName)),
        tile(String(c.count), c.count === 1 ? 'час' : 'часа', delta(c.count, pv.count, prevName)),
        tile(occ + '%', 'заетост', null),
        tile(String(c.newClients), c.newClients === 1 ? 'нова клиентка' : 'нови клиентки', h('small', { class: 'dl' }, c.returning + ' върнали се')),
        tile(String(c.noshow), 'не дойдоха', c.count + c.noshow ? h('small', { class: 'dl' }, Math.round(c.noshow / (c.count + c.noshow) * 100) + '% от часовете') : null, c.noshow ? 'warn' : ''),
        tile(String(c.cancelled), 'отменени', h('small', { class: 'dl' }, c.online + ' онлайн · ' + c.manual + ' ръчно'))));
      var stf = r.data.staff.map(function (s) { var x = c.byStaff[s.id] || { count: 0, revenue: 0 }; return { label: s.name, v: x.revenue, n: x.count, dot: staff(s.id).color }; });
      var mx = Math.max.apply(null, stf.map(function (x) { return x.v; }).concat(1));
      body.appendChild(h('h3', null, 'По служителка'));
      body.appendChild(bars(stf, mx, function (x) { return money(x.v) + ' · ' + plural(x.n, 'час', 'часа'); }));
      if (c.byService.length) {
        var top = c.byService.slice(0, 8).map(function (x) { return { label: x.name, v: x.count, rev: x.revenue }; });
        body.appendChild(h('h3', null, 'Най-търсени процедури'));
        body.appendChild(bars(top, top[0].v, function (x) { return x.v + ' · ' + money(x.rev); }));
      }
      var dn = ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], order = [1, 2, 3, 4, 5, 6, 0];
      var dow = order.map(function (i) { return { label: dn[i], v: c.byDow[i] }; });
      body.appendChild(h('h3', null, 'По ден от седмицата'));
      body.appendChild(bars(dow, Math.max.apply(null, dow.map(function (x) { return x.v; }).concat(1)), function (x) { return String(x.v); }));
      if (!c.count && !c.cancelled && !c.noshow) body.appendChild(h('p', { class: 'none' }, 'Няма часове за този месец.'));
    });
  }

  /* ---------- списък за изчакване ---------- */
  function openWaitlist() {
    var body = h('div', { class: 'wl' }, h('p', { class: 'none' }, 'Зареждане…'));
    sheet('Списък за изчакване', 'Клиентки, чакащи място', body, null);
    api('waitlist').then(function (r) {
      var list = (r.data && r.data.waitlist) || [];
      body.textContent = '';
      body.appendChild(h('p', { class: 'hint' }, 'Когато в някой от тези дни се освободи час (отказ или преместване), клиентката автоматично получава имейл с линк за записване.'));
      if (!list.length) { body.appendChild(h('div', { class: 'none' }, 'Никой не чака в момента.')); return; }
      var last = '';
      list.forEach(function (w) {
        if (w.date !== last) { last = w.date; body.appendChild(h('h3', null, fLong(w.date))); }
        var tel = (w.phone || '').replace(/[^\d+]/g, '');
        var row = h('div', { class: 'wl-row' + (w.notifiedAt ? ' sent' : '') },
          h('div', null, h('b', null, w.name), h('small', null, w.service + (w.staffId !== 'any' ? ' · ' + staff(w.staffId).name : '')),
            h('small', null, h('a', { href: 'tel:' + tel }, w.phone), ' · ', h('a', { href: 'mailto:' + w.email }, w.email)),
            w.notifiedAt ? h('small', { class: 'ok' }, '✓ Получи имейл за свободно място') : null),
          h('div', { class: 'wl-act' },
            btn('Нов час', 'btn-sm', function () { openNew({ date: w.date, staffId: w.staffId !== 'any' ? w.staffId : undefined, name: w.name, phone: w.phone, email: w.email, serviceIds: w.serviceIds }); }),
            btn('Махни', 'btn-sm btn-ghost', function () { api('waitlist/delete', { id: w.id }).then(function () { row.remove(); toast('Премахната от списъка'); }); })));
        body.appendChild(row);
      });
    });
  }

  /* няколко онлайн часа от една и съща мрежа/устройство – бързо чистене при злоупотреба */
  function sourceInfo(b, box) {
    api('source?src=' + b.src).then(function (r) {
      var list = (r.data && r.data.bookings) || [];
      if (list.length < 2 || st.selected !== b.id) return;
      var names = list.map(function (x) { return x.name; }).filter(function (n, i, a) { return a.indexOf(n) === i; });
      box.appendChild(h('div', { class: 'alert', style: { 'margin-bottom': '16px' } },
        h('b', null, 'От същото устройство/мрежа: ' + plural(list.length, 'предстоящ час', 'предстоящи часа')),
        h('span', null, names.length > 1 ? 'С различни имена: ' + names.slice(0, 4).join(', ') + (names.length > 4 ? '…' : '') + '. Възможно е да е злоупотреба.' : 'Една и съща клиентка – вероятно е наред.'),
        h('div', null, btn('Отмени всички ' + list.length + ' (без имейли)', 'btn-sm btn-danger', function (e) {
          if (!confirm('Да се отменят ли всички ' + list.length + ' предстоящи часа от този източник? Клиентите няма да получат имейл.')) return;
          e.currentTarget.disabled = true;
          api('cancel-source', { src: b.src }).then(function (x) {
            if (!x.ok) return toast('Неуспешно', true);
            closeSheet(); invalidate(); load({ fresh: true });
            toast('Отменени: ' + x.data.cancelled);
          });
        }))));
    });
  }

  function restore(b) {
    api('restore', { id: b.id }).then(function (r) {
      if (!r.ok) return toast(r.data.error === 'busy' ? 'Мястото вече е заето – премести часа на друго време.' : 'Неуспешно възстановяване', true);
      toast('Часът е възстановен'); closeSheet(); invalidate(); load({ fresh: true });
    });
  }

  function openCancel(b) {
    var notify = h('input', { type: 'checkbox', checked: !!b.email, disabled: !b.email });
    var msg = h('textarea', { placeholder: 'Лично съобщение (по избор), напр. „Извинете, разболях се – обадете се за нов час.“' });
    var body = h('div', { class: 'f' },
      h('div', { class: 'alert' }, h('b', null, hhmm(b.start) + ' · ' + fLong(b.date)), b.name + ' — ' + b.service),
      h('label', { class: 'check' }, notify, h('span', null, b.email ? 'Изпрати имейл на клиентката, че часът е отменен' : 'Няма имейл – обадете се на клиентката')),
      b.email ? h('div', null, h('label', null, 'Съобщение'), msg) : null);
    sheet('Отмяна на час', b.name, body, [btn('Назад', 'btn-ghost', function () { openBooking(b); }), btn('Да, отмени', 'btn-danger', function (e) {
      e.currentTarget.disabled = true;
      api('cancel', { id: b.id, notify: notify.checked, message: msg.value }).then(function (r) {
        if (!r.ok) return toast('Неуспешна отмяна', true);
        closeSheet(); invalidate(); load({ fresh: true });
        toast('Часът на ' + b.name + ' е отменен' + (notify.checked ? ' · имейлът е изпратен' : ''), false, 'Върни', function () { restore(b); });
      });
    })]);
  }

  /* избор на свободен час – общ за „нов час“ и „премести“ */
  function slotPicker(o) {
    // o: { date, staffId, dur, buf, ignoreId, value, onPick }
    var box = h('div', { class: 'slots' }, h('span', { class: 'none' }, 'Зареждане…'));
    var token = {};
    box._token = token;
    if (!o.dur) { box.textContent = ''; box.appendChild(h('span', { class: 'none' }, 'Първо изберете услуга.')); return box; }
    getRange(o.date, o.date, true).then(function (d) {
      if (box._token !== token) return;
      box.textContent = '';
      var win = d.hours[o.date];
      if (!win) { box.appendChild(h('span', { class: 'none' }, 'Почивен ден – въведете час ръчно по-долу.')); return; }
      var busyL = d.bookings.filter(function (b) { return b.status === 'confirmed' && b.staffId === o.staffId && b.id !== o.ignoreId; })
        .map(function (b) { return [b.start, b.end + (b.buf || 0)]; })
        .concat(d.blocks.filter(function (k) { return k.staffId === o.staffId || k.staffId === 'all'; }).map(function (k) { return [k.start, k.end]; }));
      var now = d.now, n = 0;
      for (var t = win[0]; t + o.dur <= win[1]; t += st.meta.step) {
        if (o.date === now.date && t < now.minutes - 30) continue;
        var e = t + o.dur + (o.buf || 0);
        if (busyL.some(function (x) { return t < x[1] && x[0] < e; })) continue;
        n++;
        (function (tt) {
          box.appendChild(h('button', { type: 'button', 'aria-pressed': String(o.value === hhmm(tt)), onclick: function () {
            box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
            this.setAttribute('aria-pressed', 'true'); o.onPick(hhmm(tt));
          } }, hhmm(tt)));
        })(t);
      }
      if (!n) box.appendChild(h('span', { class: 'none' }, 'Няма свободни часове за тази продължителност.'));
    });
    return box;
  }
  function staffPills(value, onPick, withAll) {
    var wrap = h('div', { class: 'pills' });
    var list = st.meta.staff.slice();
    if (withAll) list.push({ id: 'all', name: 'Целият салон', color: '#3d322c' });
    list.forEach(function (s) {
      wrap.appendChild(h('button', { type: 'button', class: 'pill', 'aria-pressed': String(value === s.id), onclick: function () {
        wrap.querySelectorAll('.pill').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        this.setAttribute('aria-pressed', 'true'); onPick(s.id);
      } }, h('span', { class: 'dot', style: { '--c': s.color } }), s.name));
    });
    return wrap;
  }
  function conflictMsg(err, onForce) {
    if (err === 'busy') return h('div', { class: 'alert err' }, h('b', null, 'Това време е заето.'), 'Има друг час или затворено време. Изберете друг час.');
    if (err === 'hours') return h('div', { class: 'alert' }, h('b', null, 'Извън работното време.'), 'Часът е извън работното време за деня.',
      h('div', null, btn('Запиши въпреки това', 'btn-sm', onForce)));
    if (err === 'invalid_name') return h('div', { class: 'alert err' }, 'Въведете име на клиентката.');
    if (err === 'invalid_email') return h('div', { class: 'alert err' }, 'Имейлът не изглежда правилен.');
    return h('div', { class: 'alert err' }, 'Нещо се обърка. Опитайте отново.');
  }

  /* ---------- премести ---------- */
  function openMove(b, pre, onClose) {
    var f = { date: b.date, staffId: b.staffId, time: hhmm(b.start) };
    if (pre) Object.assign(f, pre);
    var slotsWrap = h('div');
    var custom = h('input', { type: 'time', step: 900, value: f.time, onchange: function () { f.time = custom.value; } });
    var notify = h('input', { type: 'checkbox', checked: !!b.email, disabled: !b.email });
    var msg = h('textarea', { placeholder: 'Съобщение към клиентката (по избор)' });
    var err = h('div');
    function slots() {
      slotsWrap.textContent = '';
      slotsWrap.appendChild(slotPicker({ date: f.date, staffId: f.staffId, dur: b.end - b.start, buf: b.buf, ignoreId: b.id, value: f.time,
        onPick: function (t) { f.time = t; custom.value = t; } }));
    }
    var date = h('input', { type: 'date', value: f.date, onchange: function () { if (date.value) { f.date = date.value; slots(); } } });
    slots();
    var body = h('div', { class: 'f' },
      h('div', { class: 'alert' }, h('b', null, 'Сега: ' + hhmm(b.start) + ', ' + fLong(b.date)), b.service + ' · ' + durTxt(b.end - b.start)),
      pre ? h('div', { class: 'alert ok' }, h('b', null, 'Ново: ' + f.time + ', ' + fLong(f.date) + ' · ' + staff(f.staffId).name), 'Проверете и натиснете „Запази“.') : null,
      h('div', null, h('label', null, 'Служител'), staffPills(f.staffId, function (id) { f.staffId = id; slots(); })),
      h('div', null, h('label', null, 'Нова дата'), date),
      h('div', null, h('span', { class: 'lbl' }, 'Свободни часове'), slotsWrap),
      h('div', null, h('label', null, 'Или точен час'), custom),
      h('label', { class: 'check' }, notify, h('span', null, b.email ? 'Уведоми клиентката по имейл за новия час' : 'Няма имейл – обадете се на клиентката')),
      b.email ? msg : null, err);
    function save(force) {
      err.textContent = '';
      api('update', { id: b.id, date: f.date, time: f.time, staffId: f.staffId, notify: notify.checked, message: msg.value, force: !!force }).then(function (r) {
        if (!r.ok) { err.appendChild(conflictMsg(r.data.error, function () { save(true); })); err.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
        invalidate(); st.date = f.date; st.mc = f.date.slice(0, 7);
        load({ fresh: true }).then(function () { openBooking(r.data.booking); });
        toast('Часът е преместен за ' + f.time + ', ' + F.dm.format(D(f.date)));
      });
    }
    sheet('Премести час', b.name, body, [btn(pre ? 'Откажи' : 'Назад', 'btn-ghost', function () { if (pre) closeSheet(); else openBooking(b); }),
      btn('Запази', '', function () { save(false); }, pre ? { autofocus: true } : null)], onClose);
  }

  /* ---------- редакция на данни ---------- */
  function openEdit(b) {
    var name = h('input', { type: 'text', value: b.name, autofocus: true });
    var phone = h('input', { type: 'tel', value: b.phone || '' });
    var email = h('input', { type: 'email', value: b.email || '' });
    var note = h('textarea', null);
    note.value = b.note || '';
    var body = h('div', { class: 'f' },
      h('div', null, h('label', null, 'Име'), name),
      h('div', { class: 'row' }, h('div', null, h('label', null, 'Телефон'), phone), h('div', null, h('label', null, 'Имейл'), email)),
      h('div', null, h('label', null, 'Бележка'), note, h('p', { class: 'hint' }, 'Вижда се само тук и в календара ви.')));
    sheet('Редакция', b.name, body, [btn('Назад', 'btn-ghost', function () { openBooking(b); }), btn('Запази', '', function () {
      api('update', { id: b.id, name: name.value, phone: phone.value, email: email.value, note: note.value }).then(function (r) {
        if (!r.ok) return toast(r.data.error === 'invalid_email' ? 'Имейлът не изглежда правилен' : 'Неуспешен запис', true);
        invalidate(); load({ fresh: true }); openBooking(r.data.booking); toast('Запазено');
      });
    })]);
  }

  /* ---------- нов час ---------- */
  function openNew(pre) {
    pre = pre || {};
    var vs = visibleStaff();
    var f = { ids: [], staffId: pre.staffId || (vs[0] || st.meta.staff[0]).id, date: pre.date || (st.date < st.today ? st.today : st.date), time: pre.time || '' };
    if (pre.serviceIds) f.ids = pre.serviceIds.filter(function (id) { return svc(id); }).slice(0, 6);
    var picked = h('div', { class: 'picked' });
    var sum = h('div', { class: 'sum' });
    var list = h('div', { class: 'svc-list' });
    var cat = '';
    var q = h('input', { type: 'search', placeholder: 'Търси услуга…', oninput: drawList, autofocus: true });
    var cats = h('div', { class: 'svc-cats' });
    [{ id: '', name: 'Всички' }].concat(st.meta.categories).forEach(function (c) {
      cats.appendChild(h('button', { type: 'button', 'aria-pressed': String(c.id === cat), onclick: function () {
        cat = c.id; cats.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); this.setAttribute('aria-pressed', 'true'); drawList();
      } }, c.name));
    });
    function totals() { var d = 0, p = 0, buf = 0; f.ids.forEach(function (id) { var x = svc(id); d += x.dur; p += x.price; buf = Math.max(buf, x.buf); }); return { dur: d, price: p, buf: buf }; }
    function drawList() {
      list.textContent = '';
      var term = q.value.trim().toLowerCase();
      st.meta.services.filter(function (x) { return (!cat || x.cat === cat) && (!term || x.name.toLowerCase().indexOf(term) >= 0); }).slice(0, 80).forEach(function (x) {
        list.appendChild(h('button', { type: 'button', 'aria-pressed': String(f.ids.indexOf(x.id) >= 0), onclick: function () { toggle(x.id); } },
          h('span', null, x.name), h('small', null, durTxt(x.dur) + ' · ' + money(x.price))));
      });
      if (!list.children.length) list.appendChild(h('div', { class: 'slots' }, h('span', { class: 'none', style: { padding: '8px 10px' } }, 'Няма такава услуга.')));
    }
    function toggle(id) {
      var i = f.ids.indexOf(id);
      if (i >= 0) f.ids.splice(i, 1); else if (f.ids.length < 6) f.ids.push(id);
      drawPicked(); drawList(); slots();
    }
    function drawPicked() {
      picked.textContent = '';
      f.ids.forEach(function (id) { picked.appendChild(h('button', { type: 'button', title: 'Махни', onclick: function () { toggle(id); } }, svc(id).name)); });
      var t = totals();
      sum.textContent = '';
      if (f.ids.length) add(sum, [h('span', null, 'Продължителност ', h('b', null, durTxt(t.dur))), h('span', null, 'Цена ', h('b', null, money(t.price)))]);
    }
    var slotsWrap = h('div');
    var custom = h('input', { type: 'time', step: 900, value: f.time, onchange: function () { f.time = custom.value; } });
    function slots() {
      slotsWrap.textContent = '';
      var t = totals();
      slotsWrap.appendChild(slotPicker({ date: f.date, staffId: f.staffId, dur: t.dur, buf: t.buf, value: f.time, onPick: function (v) { f.time = v; custom.value = v; } }));
    }
    var date = h('input', { type: 'date', value: f.date, onchange: function () { if (date.value) { f.date = date.value; slots(); } } });
    var name = h('input', { type: 'text', autocomplete: 'off', placeholder: 'Име и фамилия' });
    var phone = h('input', { type: 'tel', autocomplete: 'off', placeholder: '+359…' });
    var email = h('input', { type: 'email', autocomplete: 'off', placeholder: 'по избор' });
    var note = h('textarea', { placeholder: 'Бележка (по избор)' });
    var notify = h('input', { type: 'checkbox', checked: true });
    var notifyRow = h('label', { class: 'check', hidden: true }, notify, h('span', null, 'Изпрати потвърждение на имейла'));
    email.addEventListener('input', function () { notifyRow.hidden = !/\S+@\S+\.\S+/.test(email.value); });
    var err = h('div');
    if (pre.name) name.value = pre.name;
    if (pre.phone) phone.value = pre.phone;
    if (pre.email) { email.value = pre.email; notifyRow.hidden = false; }
    drawList(); drawPicked(); slots();
    var body = h('div', { class: 'f' },
      h('div', null, h('span', { class: 'lbl' }, 'Услуги'), h('div', { class: 'svc-pick' }, q, cats, list), picked, sum),
      h('div', null, h('span', { class: 'lbl' }, 'Служител'), staffPills(f.staffId, function (id) { f.staffId = id; slots(); })),
      h('div', null, h('label', null, 'Дата'), date),
      h('div', null, h('span', { class: 'lbl' }, 'Свободни часове'), slotsWrap),
      h('div', null, h('label', null, 'Или точен час'), custom),
      h('div', null, h('label', null, 'Клиентка'), name),
      h('div', { class: 'row' }, h('div', null, h('label', null, 'Телефон'), phone), h('div', null, h('label', null, 'Имейл'), email)),
      notifyRow, note, err);
    function save(force) {
      err.textContent = '';
      if (!f.ids.length) { err.appendChild(h('div', { class: 'alert err' }, 'Изберете поне една услуга.')); return; }
      if (!f.time) { err.appendChild(h('div', { class: 'alert err' }, 'Изберете час.')); return; }
      api('bookings', { serviceIds: f.ids, staffId: f.staffId, date: f.date, time: f.time, name: name.value, phone: phone.value, email: email.value,
        note: note.value, notify: !notifyRow.hidden && notify.checked, force: !!force }).then(function (r) {
        if (!r.ok) { err.appendChild(conflictMsg(r.data.error, function () { save(true); })); err.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
        closeSheet(); invalidate(); st.date = f.date; st.mc = f.date.slice(0, 7); st.scrollOnRender = true;
        load({ fresh: true });
        toast('Записан час: ' + name.value.trim() + ', ' + f.time + ' · ' + F.dm.format(D(f.date)));
      });
    }
    sheet('Нов час', 'Ръчно записване', body, [btn('Откажи', 'btn-ghost', closeSheet), btn('Запиши часа', '', function () { save(false); })]);
  }

  /* ---------- затворено време ---------- */
  function timeOptions(sel, value) {
    for (var t = 6 * 60; t <= 22 * 60; t += 15) sel.appendChild(h('option', { value: hhmm(t), selected: hhmm(t) === value }, hhmm(t)));
    return sel;
  }
  function openBlock(pre) {
    pre = pre || {};
    var vs = visibleStaff();
    var f = { staffId: pre.staffId || (vs.length === 1 ? vs[0].id : 'all'), from: pre.from || (st.date < st.today ? st.today : st.date), allDay: !pre.start };
    var from = h('input', { type: 'date', value: f.from });
    var to = h('input', { type: 'date', value: f.from });
    from.addEventListener('change', function () { if (to.value < from.value) to.value = from.value; });
    var start = timeOptions(h('select', null), pre.start || '12:00');
    var end = timeOptions(h('select', null), pre.end || '14:00');
    var times = h('div', { class: 'row', hidden: f.allDay }, h('div', null, h('label', null, 'От'), start), h('div', null, h('label', null, 'До'), end));
    var allDay = h('input', { type: 'checkbox', checked: f.allDay, onchange: function () { times.hidden = allDay.checked; } });
    var reason = h('input', { type: 'text', placeholder: 'Причина (вижда се само тук)', maxlength: 120 });
    var chips = h('div', { class: 'pills' }, ['Отпуск', 'Болничен', 'Лични', 'Обучение', 'Почивка'].map(function (x) {
      return h('button', { type: 'button', class: 'pill', onclick: function () { reason.value = x; } }, x);
    }));
    var err = h('div');
    var body = h('div', { class: 'f' },
      h('p', { class: 'hint', style: { margin: 0 } }, 'Клиентите няма да виждат свободни часове в това време. Записаните вече часове остават – ще ви покажем, ако има такива.'),
      h('div', null, h('span', { class: 'lbl' }, 'За кого'), staffPills(f.staffId, function (id) { f.staffId = id; }, true)),
      h('div', { class: 'row' }, h('div', null, h('label', null, 'От дата'), from), h('div', null, h('label', null, 'До дата'), to)),
      h('label', { class: 'check' }, allDay, h('span', null, 'Цял ден')), times,
      h('div', null, h('label', null, 'Причина'), chips, h('div', { style: { height: '8px' } }), reason), err);
    sheet('Затвори време', 'Отсъствие', body, [btn('Откажи', 'btn-ghost', closeSheet), btn([ic('lock'), 'Затвори'], '', function (e) {
      err.textContent = '';
      var b = e.currentTarget;
      if (!allDay.checked && start.value >= end.value) { err.appendChild(h('div', { class: 'alert err' }, 'Краят трябва да е след началото.')); return; }
      b.disabled = true;
      api('blocks', { staffId: f.staffId, from: from.value, to: to.value || from.value, allDay: allDay.checked, start: start.value, end: end.value, reason: reason.value }).then(function (r) {
        b.disabled = false;
        if (!r.ok) { err.appendChild(h('div', { class: 'alert err' }, r.data.error === 'bad_time' ? 'Проверете часовете.' : 'Проверете датите (до 3 месеца наведнъж).')); return; }
        invalidate(); load({ fresh: true });
        if (r.data.conflicts && r.data.conflicts.length) openConflicts(r.data.conflicts);
        else { closeSheet(); toast('Времето е затворено'); }
      });
    })]);
  }
  function openConflicts(list) {
    var msg = h('textarea', null);
    msg.value = 'Здравейте! За съжаление поради непредвидени обстоятелства се налага да отменим часа ви. Ще се радваме да ви запишем за друг ден – обадете ни се или се запишете онлайн. Извиняваме се за неудобството!';
    var body = h('div', { class: 'f' },
      h('div', { class: 'alert' }, h('b', null, 'В затвореното време има ' + plural(list.length, 'записан час', 'записани часа') + ':'),
        h('div', { class: 'conf-list' }, list.map(function (b) {
          return h('div', null, h('b', null, F.dm.format(D(b.date)) + ', ' + hhmm(b.start)), ' · ' + b.name + ' · ' + staff(b.staffId).name + (b.email ? '' : ' · без имейл'));
        }))),
      h('p', { class: 'hint', style: { margin: 0 } }, 'Може да ги отмените наведнъж и клиентките с имейл ще получат съобщението по-долу. Или ги оставете и ги преместете поотделно.'),
      h('div', null, h('label', null, 'Съобщение'), msg));
    sheet('Има записани часове', 'Внимание', body, [btn('Остави ги', 'btn-ghost', function () { closeSheet(); toast('Времето е затворено'); }), btn('Отмени ги и уведоми', 'btn-danger', function (e) {
      e.currentTarget.disabled = true;
      Promise.all(list.map(function (b) { return api('cancel', { id: b.id, notify: !!b.email, message: msg.value }); })).then(function () {
        closeSheet(); invalidate(); load({ fresh: true });
        toast('Отменени: ' + list.length + ' · уведомени по имейл: ' + list.filter(function (b) { return b.email; }).length);
      });
    })]);
  }
  function openBlockInfo(k) {
    var who = k.staffId === 'all' ? 'Целият салон' : staff(k.staffId).name;
    var full = k.end - k.start >= 1440;
    var body = h('div', { class: 'ticket' },
      h('div', { class: 'tk-top' }, h('div', { class: 'tk-when' }, full ? 'Цял ден' : [hhmm(k.start), h('span', null, ' – '), hhmm(k.end)]),
        h('div', { class: 'tk-date' }, fLong(k.date)), h('span', { class: 'chip', style: { '--c': k.staffId === 'all' ? '#b98d52' : staff(k.staffId).color } }, who)),
      h('div', { class: 'tk-rows' }, h('div', { class: 'tk-row' }, ic('note'), h('div', null, h('b', null, k.reason || 'Без причина'), h('small', null, 'Клиентите не виждат свободни часове в това време.')))));
    sheet('Затворено', who, body, [btn('Затвори', 'btn-ghost', closeSheet), btn('Отвори отново', '', function () {
      api('blocks/delete', { id: k.id }).then(function (r) {
        if (!r.ok) return toast('Неуспешно', true);
        closeSheet(); invalidate(); load({ fresh: true }); toast('Времето е отворено за записване');
      });
    })]);
  }

  /* ---------- календар в телефона ---------- */
  function openCal() {
    var cards = st.meta.cal.map(function (c) {
      var s = c.id === 'all' ? { color: '#3d322c', name: 'Целият салон' } : staff(c.id);
      var inp = h('input', { type: 'text', readonly: true, value: c.url, onfocus: function () { this.select(); } });
      var webcal = c.url.replace(/^https?:/, 'webcal:');
      return h('div', { class: 'cal-card' },
        h('header', null, h('span', { class: 'av', style: { '--c': s.color } }, c.id === 'all' ? '★' : s.name.charAt(0)), h('b', null, c.id === 'all' ? 'Целият салон' : s.name)),
        h('div', { class: 'url' }, inp, btn('Копирай', 'btn-soft btn-sm', function () {
          (navigator.clipboard ? navigator.clipboard.writeText(c.url) : Promise.reject()).then(function () { toast('Линкът е копиран'); }, function () { inp.select(); document.execCommand('copy'); toast('Линкът е копиран'); });
        })),
        h('div', { class: 'acts' },
          h('a', { class: 'btn btn-sm', href: 'https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(webcal), target: '_blank', rel: 'noopener' }, 'Добави в Google Calendar'),
          h('a', { class: 'btn btn-ghost btn-sm', href: webcal }, 'iPhone / Outlook')));
    });
    var body = h('div', { class: 'f' },
      h('ol', { class: 'steps' },
        h('li', null, h('span', null, 'Натиснете ', h('b', null, '„Добави в Google Calendar“'), ' при своето име – от телефона или компютъра, влезли с Google профила си.')),
        h('li', null, h('span', null, 'Потвърдете с ', h('b', null, '„Добавяне“'), '. Календарът „Beauty Bar – …“ ще се появи в приложението Google Calendar.')),
        h('li', null, h('span', null, 'Ако не тръгне: в Google Calendar на компютър → ', h('b', null, 'Други календари → + → От URL'), ' и поставете копирания линк.'))),
      cards,
      h('div', { class: 'alert' }, h('b', null, 'Добре е да знаете'),
        h('ul', null,
          h('li', null, 'Google опреснява такива календари през няколко часа – нов час може да се появи със закъснение. Затова известията за нови часове идват и по имейл.'),
          h('li', null, 'Линковете са тайни – не ги споделяйте. В тях има имената и телефоните на клиентите.'))));
    sheet('Календар в телефона', 'Google · Apple · Outlook', body, null);
  }

  /* ---------- търсене ---------- */
  var qTimer = null, qSel = -1;
  function search() {
    var v = $('q').value.trim(), box = $('q-res');
    clearTimeout(qTimer);
    if (v.length < 2) { box.hidden = true; return; }
    qTimer = setTimeout(function () {
      api('search?q=' + encodeURIComponent(v)).then(function (r) {
        if ($('q').value.trim() !== v) return;
        box.textContent = ''; qSel = -1;
        var list = (r.data && r.data.bookings) || [];
        if (!list.length) box.appendChild(h('div', { class: 'empty' }, 'Няма намерени часове.'));
        list.forEach(function (b) {
          box.appendChild(h('button', { type: 'button', onclick: function () {
            box.hidden = true; $('q').value = '';
            if (st.view === 'list') st.view = 'day';
            st.date = b.date; st.mc = b.date.slice(0, 7); st.scrollOnRender = true;
            load().then(function () { openBooking(b); });
          } }, h('b', null, b.name), h('time', null, F.dm.format(D(b.date)) + ' · ' + hhmm(b.start)),
            h('small', null, (b.status === 'noshow' ? 'НЕ ДОЙДЕ · ' : b.status !== 'confirmed' ? 'ОТМЕНЕН · ' : '') + b.service + (b.phone ? ' · ' + b.phone : ''))));
        });
        box.hidden = false;
      });
    }, 220);
  }

  /* ---------- известия ---------- */
  function toast(text, isErr, action, onAction, ms) {
    var t = h('div', { class: 'toast' + (isErr ? ' err' : '') }, h('span', null, text),
      action ? h('button', { type: 'button', onclick: function () { kill(); onAction(); } }, action) : null);
    $('toasts').appendChild(t);
    var timer = setTimeout(kill, ms || (action ? 7000 : 3800));
    function kill() { clearTimeout(timer); t.classList.add('out'); setTimeout(function () { t.remove(); }, 260); }
  }

  /* ---------- мобилно ---------- */
  function openSide() { $('side').classList.add('open'); }
  function closeSide() { $('side').classList.remove('open'); }
  function fabMenu() {
    var r = $('fab').getBoundingClientRect();
    var pop = $('pop');
    pop.textContent = '';
    pop.appendChild(h('button', { type: 'button', onclick: function () { closePop(); openNew(); } }, ic('plus'), 'Нов час'));
    pop.appendChild(h('button', { type: 'button', onclick: function () { closePop(); openBlock(); } }, ic('lock'), 'Затвори време'));
    pop.appendChild(h('button', { type: 'button', onclick: function () { closePop(); openPush(); } }, ic('bell'), 'Известия на телефона'));
    pop.appendChild(h('button', { type: 'button', onclick: function () { closePop(); openCal(); } }, ic('clock'), 'Календар в телефона'));
    pop.hidden = false;
    pop.style.left = (innerWidth - pop.offsetWidth - 16) + 'px';
    pop.style.top = (r.top - pop.offsetHeight - 10) + 'px';
    setTimeout(function () { document.addEventListener('click', outsidePop, true); }, 0);
  }
  /* ---------- известия: докато панелът е отворен ---------- */
  var nt = { since: '', unread: 0, baseTitle: '' };
  function chime() {
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      var ctx = chime.ctx || (chime.ctx = new A());
      [[880, 0], [1318.5, 0.14]].forEach(function (n) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + n[1];
        o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 1);
      });
    } catch (e) {}
  }
  // браузърите пускат звук само след първо докосване на страницата
  document.addEventListener('pointerdown', function unlock() { chime.ctx || (window.AudioContext && (chime.ctx = new AudioContext())); document.removeEventListener('pointerdown', unlock); });
  function badge() { document.title = (nt.unread ? '(' + nt.unread + ') ' : '') + document.title.replace(/^\(\d+\) /, ''); }
  function pollNotices() {
    api('notices?since=' + encodeURIComponent(nt.since)).then(function (r) {
      if (!r.ok) return;
      var first = !nt.since;
      nt.since = r.data.notices.length ? r.data.notices[r.data.notices.length - 1].createdAt : (first ? r.data.now : nt.since);
      if (first || !r.data.notices.length) return;
      invalidate(); load({ fresh: true });
      chime();
      r.data.notices.forEach(function (n) {
        if (document.hidden) nt.unread++;
        toast((n.kind === 'new' ? '🌸 ' : n.kind === 'move' ? '↻ ' : '✖ ') + n.title + ' — ' + n.body.split('\n')[0], false, 'Виж', function () { openFromNotice(n.date, n.bookingId); }, 15000);
      });
      badge();
    }).catch(function () {});
  }
  function openFromNotice(date, id) {
    if (!date) return;
    if (st.view === 'list') st.view = 'day';
    st.date = date; st.mc = date.slice(0, 7); st.scrollOnRender = true;
    invalidate();
    load({ fresh: true }).then(function () {
      var b = id && st.data.bookings.filter(function (x) { return x.id === id; })[0];
      if (b) openBooking(b);
    });
  }
  setInterval(function () { if (st.meta) pollNotices(); }, 30000);
  setInterval(function () { if (!document.hidden && st.data) renderNextBar(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { nt.unread = 0; badge(); if (st.meta) pollNotices(); } });
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'open') {
      var u = new URL(e.data.url, location.href);
      openFromNotice(u.searchParams.get('d'), u.searchParams.get('b'));
    }
  });

  /* ---------- известия на заключения телефон (Web Push) ---------- */
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var pushOK = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  function keyBytes(b64) {
    var s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4));
    var a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return a;
  }
  function currentSub() {
    if (!pushOK) return Promise.resolve(null);
    return navigator.serviceWorker.getRegistration('/admin/').then(function (reg) { return reg ? reg.pushManager.getSubscription() : null; });
  }
  function enablePush(staffId) {
    return Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error('denied');
      return navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin/' });
    }).then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      return api('push/key').then(function (r) {
        return reg.pushManager.getSubscription().then(function (old) {
          return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(r.data.key) });
        });
      }).then(function (sub) {
        return api('push/subscribe', { sub: sub.toJSON(), staffId: staffId }).then(function (r) {
          if (!r.ok) throw new Error('server');
          (reg.active || reg.waiting || reg.installing).postMessage({ type: 'token', token: r.data.token });
          try { localStorage.setItem('bb_push_staff', staffId); } catch (e) {}
          return sub;
        });
      });
    });
  }
  function openPush() {
    var body = h('div', { class: 'f' });
    var foot = [];
    function draw() {
      body.textContent = '';
      if (!pushOK || (isIOS && !standalone)) {
        body.appendChild(h('p', { class: 'hint', style: { margin: 0 } }, 'Известие на заключения екран при нов или отменен онлайн час – като от приложение.'));
        if (isIOS) {
          body.appendChild(h('ol', { class: 'steps' },
            h('li', null, h('span', null, 'Отворете тази страница в ', h('b', null, 'Safari'), '.')),
            h('li', null, h('span', null, 'Натиснете ', h('b', null, 'Сподели'), ' (квадратчето със стрелка) → ', h('b', null, '„Добави към начален екран“'), '.')),
            h('li', null, h('span', null, 'Отворете „График“ от иконата на началния екран и натиснете отново ', h('b', null, '„Известия на телефона“'), '.'))));
          body.appendChild(h('div', { class: 'alert' }, 'iPhone позволява известия от сайт само ако е добавен на началния екран (iOS 16.4 или по-нов).'));
        } else {
          body.appendChild(h('div', { class: 'alert err' }, 'Този браузър не поддържа известия. Отворете панела в Chrome.'));
        }
        return;
      }
      currentSub().then(function (sub) {
        var staffSel = (function () { try { return localStorage.getItem('bb_push_staff') || 'all'; } catch (e) { return 'all'; } })();
        body.appendChild(h('p', { class: 'hint', style: { margin: 0 } }, 'Известие на заключения екран при нов или отменен онлайн час – като от приложение. Включва се поотделно на всеки телефон.'));
        if (Notification.permission === 'denied') {
          body.appendChild(h('div', { class: 'alert err' }, h('b', null, 'Известията са блокирани за този сайт.'),
            'Разрешете ги от настройките на браузъра (катинарчето до адреса → Известия → Разреши) и опитайте пак.'));
          return;
        }
        body.appendChild(h('div', null, h('span', { class: 'lbl' }, 'Какви часове'), staffPills(staffSel, function (id) { staffSel = id; if (sub) save(); }, true)));
        var status = h('div', { class: 'alert' }, sub ? [h('b', null, '✓ Включени на това устройство'), 'Ще получавате известие за всеки нов онлайн час.'] : [h('b', null, 'Изключени на това устройство')]);
        body.appendChild(status);
        function save() {
          return enablePush(staffSel).then(function () { toast('Известията са включени'); openPush(); }, function (e) {
            toast(e.message === 'denied' ? 'Известията не са разрешени' : 'Неуспешно включване', true);
          });
        }
        $('sh-foot').textContent = '';
        $('sh-foot').hidden = false;
        if (sub) {
          add($('sh-foot'), [btn('Изключи', 'btn-ghost', function () {
            api('push/unsubscribe', { endpoint: sub.endpoint }).then(function () { return sub.unsubscribe(); }).then(function () { toast('Известията са изключени'); openPush(); });
          }), btn('Изпрати тестово', '', function () {
            api('push/test', { endpoint: sub.endpoint }).then(function (r) { toast(r.ok ? 'Изпратено – заключете телефона и вижте' : 'Неуспешно', !r.ok); });
          })]);
        } else add($('sh-foot'), btn('Включи известията', '', function (e) { e.currentTarget.disabled = true; save(); }));
        body.appendChild(h('p', { class: 'hint' }, 'Записванията, които правите вие от панела, не пращат известие.'));
      });
    }
    sheet('Известия на телефона', 'Нови часове', body, foot);
    draw();
  }

  /* ---------- събития ---------- */
  $('prev').addEventListener('click', function () { step(-1); });
  $('next-btn').addEventListener('click', function () { step(1); });
  $('today').addEventListener('click', function () { go(st.today); });
  document.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () { setView(b.dataset.view); }); });
  $('mc-prev').addEventListener('click', function () { st.mc = addDays(st.mc + '-01', -1).slice(0, 7); renderMini(); });
  $('mc-next').addEventListener('click', function () { st.mc = addDays(st.mc + '-01', 32).slice(0, 7); renderMini(); });
  $('show-cancelled').addEventListener('change', function () { st.showCancelled = this.checked; render(); });
  $('btn-new').addEventListener('click', function () { openNew(); });
  $('btn-block').addEventListener('click', function () { openBlock(); });
  $('btn-cal').addEventListener('click', function () { closeSide(); openCal(); });
  $('btn-push').addEventListener('click', function () { closeSide(); openPush(); });
  $('fab').addEventListener('click', fabMenu);
  (function () {
    var sx = 0, sy = 0, t0 = 0, ok = false;
    var board = $('board');
    board.addEventListener('touchstart', function (e) {
      ok = e.touches.length === 1 && !document.body.classList.contains('is-dragging');
      if (!ok) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; t0 = Date.now();
    }, { passive: true });
    board.addEventListener('touchend', function (e) {
      if (!ok || document.body.classList.contains('is-dragging') || st.view === 'list') return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      // само бърз, ясно хоризонтален жест; при широка мрежа (скрол встрани) – не
      if (Date.now() - t0 > 600 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
      if (board.scrollWidth > board.clientWidth + 4 && st.view !== 'month') return;
      board.classList.remove('swipe-l', 'swipe-r'); void board.offsetWidth;
      board.classList.add(dx < 0 ? 'swipe-l' : 'swipe-r');
      step(dx < 0 ? 1 : -1);
    }, { passive: true });
  })();
  $('btn-stats').addEventListener('click', function () { closeSide(); openStats(st.date.slice(0, 7)); });
  $('btn-wait').addEventListener('click', function () { closeSide(); openWaitlist(); });
  $('open-side').addEventListener('click', openSide);
  $('close-side').addEventListener('click', closeSide);
  $('sh-close').addEventListener('click', closeSheet);
  $('scrim').addEventListener('click', closeSheet);
  $('q').addEventListener('input', search);
  $('q').addEventListener('keydown', function (e) {
    var items = $('q-res').querySelectorAll('button');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!items.length) return;
      qSel = (qSel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach(function (x, i) { x.classList.toggle('on', i === qSel); });
    } else if (e.key === 'Enter' && items[qSel < 0 ? 0 : qSel]) items[qSel < 0 ? 0 : qSel].click();
    else if (e.key === 'Escape') { $('q-res').hidden = true; $('q').blur(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.search')) $('q-res').hidden = true; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('pop').hidden) closePop(); else if (!$('sheet').hidden) closeSheet(); else closeSide(); return; }
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey || !$('sheet').hidden) return;
    var k = e.key.toLowerCase();
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (k === 't' || k === 'д') go(st.today);
    else if (k === 'n' || k === 'н') { e.preventDefault(); openNew(); }
    else if (k === 'd') setView('day');
    else if (k === 'w' && !mobileMq.matches) setView('week');
    else if (k === 'l') setView('list');
    else if (k === '/') { e.preventDefault(); $('q').focus(); }
  });
  mobileMq.addEventListener('change', function () { if (mobileMq.matches && st.view === 'week') st.view = 'day'; st.scrollOnRender = true; if (st.data) render(); });
  var rz = null;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (st.data && st.view !== 'list') renderGrid(); }, 150); });
  // опресняване на всяка минута (нови онлайн записвания, линия „сега“)
  setInterval(function () { if (!document.hidden && st.data && $('pop').hidden) load({ fresh: true }); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && st.data) load({ fresh: true }); });

  /* ---------- старт ---------- */
  api('meta').then(function (r) {
    if (!r.ok) return fatal('Нещо се обърка', 'Проверете дали е зададена ADMIN_PASSWORD и дали базата е обновена (таблица blocks).');
    var m = r.data;
    m.staff.forEach(function (s, i) { s.color = COLORS[i % COLORS.length]; });
    m.svcById = {};
    m.services.forEach(function (s) { s.buf = s.buf || 0; m.svcById[s.id] = s; });
    st.meta = m;
    st.today = m.today;
    st.date = m.today;
    st.mc = m.today.slice(0, 7);
    var qs = new URLSearchParams(location.search);
    pollNotices();
    if (qs.get('d') && /^\d{4}-\d{2}-\d{2}$/.test(qs.get('d'))) { history.replaceState(null, '', '/admin/'); openFromNotice(qs.get('d'), qs.get('b')); }
    else load();
    // ако известията са включени – поднови абонамента и токена (браузърът понякога ги сменя)
    currentSub().then(function (sub) { if (sub) enablePush((function () { try { return localStorage.getItem('bb_push_staff') || 'all'; } catch (e) { return 'all'; } })()).catch(function () {}); });
  }).catch(function (e) { if (e.message !== '401') fatal('Няма връзка', 'Проверете интернет връзката и презаредете.'); });
})();
