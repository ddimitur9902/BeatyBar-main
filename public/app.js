(function () {
  'use strict';
  var LANG = document.body.getAttribute('data-lang') === 'en' ? 'en' : 'bg';
  var TXT = {
    bg: {
      s1: 'Услуга', s2: 'Специалист', s3: 'Ден и час', s4: 'Вашите данни',
      pick: '— Изберете услуга —', any: 'Първата свободна', anyHint: 'Автоматично ще изберем свободен специалист.',
      pickDate: 'Изберете ден от календара.', noSlots: 'Няма свободни часове за този ден.', loading: 'Зареждане…',
      pickService: 'Първо изберете услуга.', pickTime: 'Изберете ден и час.',
      name: 'Име и фамилия', phone: 'Телефон', email: 'Имейл', note: 'Бележка (по желание)',
      consent: 'Съгласен/а съм личните ми данни да бъдат обработвани за целите на записването. ',
      privacy: 'Политика за поверителност', book: 'Потвърди записването', booking: 'Изпращане…',
      sumService: 'Услуга', sumStaff: 'Специалист', sumWhen: 'Дата и час', sumPrice: 'Цена', min: 'мин.', free: 'Безплатно',
      doneTitle: 'Часът е записан!', doneText: 'Изпратихме потвърждение на имейла ви. Ако не го виждате, проверете в „Спам“.',
      another: 'Запиши друг час', at: 'в', addCal: 'Добави в Google Календар', addIcs: 'iPhone / Outlook', doneHi: 'Очакваме ви, {name}!', doneSub: 'Часът ви е записан.', doneDur: 'Продължителност', doneWhere: 'Къде', doneMail: 'Потвърждение изпратихме на {email}. Ако не го виждате, проверете в „Спам“.', doneCancel: 'Не можете да дойдете? Отменете часа', doneCall: 'Въпроси?', route: 'Упътване до салона', welcomeBack: 'Добре дошли отново! Попълнихме данните ви.', forget: 'Не съм аз', phoneHint: 'Напр. 0888 123 456 или +359 888 123 456',
      e_slot_taken: 'Този час току-що беше зает. Моля, изберете друг.',
      e_invalid_name: 'Моля, въведете име.', e_invalid_phone: 'Невалиден телефонен номер.', e_invalid_email: 'Невалиден имейл адрес.',
      e_consent_required: 'Необходимо е съгласие за обработка на данните.', e_too_many: 'Твърде много опити. Опитайте по-късно.',
      e_limit_source: 'За повече часове наведнъж ни се обадете на {phone} – с удоволствие ще ви запишем.', e_limit_phone: 'Имате вече няколко предстоящи часа. За още ни се обадете на {phone} – с удоволствие ще ви запишем.',
      e_generic: 'Възникна грешка. Опитайте отново или се обадете в салона.',
      prev: 'Предишен месец', next: 'Следващ месец', min2: 'мин.', book2: 'Запиши', free2: 'Безплатно',
      search: 'Търсене на процедура…', add: 'Добави', added: 'Избрана', remove: 'Премахни', addMore: '+ Добави още процедура', none: 'Все още не сте избрали процедура.', total: 'Общо', cont: 'Продължи', proc1: 'процедура', procN: 'процедури', morning: 'Сутрин', afternoon: 'Следобед', evening: 'Вечер', anyName: 'Първа свободна', hours: 'ч.', lgFree: 'свободно', lgFew: 'малко места', lgOff: 'почивен ден', moreTimes: 'Покажи всички часове', lessTimes: 'По-малко часове', today: 'Днес', tomorrow: 'Утре', searching: 'Търсим най-близкия свободен ден…', noneMonth: 'Няма свободни дни този месец.', nextFree: 'Към следващия месец →', slotsN: 'свободни часа', chosenTime: 'Избран час', noResults: 'Няма намерени процедури. Опитайте с друга дума.', showAll: 'Покажи всички процедури', tkPickSvc: 'Изберете процедура…', tkWait: 'Очаква избор…', autoPicked: 'автоматично избрана', confirmFor: 'Потвърди час за', viewTicket: 'Виж детайли',
    },
    en: {
      s1: 'Service', s2: 'Specialist', s3: 'Day & time', s4: 'Your details',
      pick: '— Choose a service —', any: 'First available', anyHint: 'We will automatically pick an available specialist.',
      pickDate: 'Choose a day from the calendar.', noSlots: 'No free times on this day.', loading: 'Loading…',
      pickService: 'Choose a service first.', pickTime: 'Choose a day and time.',
      name: 'Full name', phone: 'Phone', email: 'Email', note: 'Note (optional)',
      consent: 'I agree to my personal data being processed for the purpose of this booking. ',
      privacy: 'Privacy policy', book: 'Confirm booking', booking: 'Sending…',
      sumService: 'Service', sumStaff: 'Specialist', sumWhen: 'Date & time', sumPrice: 'Price', min: 'min', free: 'Free',
      doneTitle: 'Appointment booked!', doneText: 'We sent a confirmation to your email. If you cannot see it, check your spam folder.',
      another: 'Book another', at: 'at', addCal: 'Add to Google Calendar', addIcs: 'iPhone / Outlook', doneHi: 'See you soon, {name}!', doneSub: 'Your appointment is booked.', doneDur: 'Duration', doneWhere: 'Where', doneMail: 'We sent a confirmation to {email}. If you cannot see it, check your spam folder.', doneCancel: 'Can’t make it? Cancel the appointment', doneCall: 'Questions?', route: 'Directions to the salon', welcomeBack: 'Welcome back! We filled in your details.', forget: 'Not me', phoneHint: 'E.g. 0888 123 456 or +359 888 123 456',
      e_slot_taken: 'That time was just taken. Please choose another.',
      e_invalid_name: 'Please enter your name.', e_invalid_phone: 'Invalid phone number.', e_invalid_email: 'Invalid email address.',
      e_consent_required: 'Consent to data processing is required.', e_too_many: 'Too many attempts. Please try later.',
      e_limit_source: 'To book several appointments at once, please call us at {phone} – we will be happy to help.', e_limit_phone: 'You already have several upcoming appointments. For more, please call us at {phone} – we will be happy to help.',
      e_generic: 'Something went wrong. Please try again or call the salon.',
      prev: 'Previous month', next: 'Next month', min2: 'min', book2: 'Book', free2: 'Free',
      search: 'Search treatments…', add: 'Add', added: 'Added', remove: 'Remove', addMore: '+ Add another treatment', none: 'No treatment selected yet.', total: 'Total', cont: 'Continue', proc1: 'treatment', procN: 'treatments', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', anyName: 'First available', hours: 'h', lgFree: 'available', lgFew: 'few left', lgOff: 'closed', moreTimes: 'Show all times', lessTimes: 'Fewer times', today: 'Today', tomorrow: 'Tomorrow', searching: 'Finding the nearest free day…', noneMonth: 'No free days this month.', nextFree: 'Next month →', slotsN: 'free times', chosenTime: 'Selected time', noResults: 'No treatments found. Try another word.', showAll: 'Show all treatments', tkPickSvc: 'Choose a treatment…', tkWait: 'Awaiting choice…', autoPicked: 'auto-assigned', confirmFor: 'Confirm', viewTicket: 'View details',
    },
  }[LANG];
  var PREFIX = LANG === 'en' ? '/en' : '';

  function iconEl(name) {
    if (!window.BBIcon) return null;
    var w = document.createElement('span'); w.className = 'tab-ico'; w.innerHTML = window.BBIcon(name); return w;
  }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  function money(p) { return p ? p + ' €' : TXT.free; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function shortDate(date) {
    // собствени имена на месеците: някои браузъри дават „7.12“ за bg-BG вместо „7 дек.“
    var p = date.split('-').map(Number);
    var M = LANG === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['яну', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
    return p[2] + ' ' + M[p[1] - 1];
  }
  function tkDate(date) {
    var p = date.split('-').map(Number);
    var wd = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'bg-BG', { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(p[0], p[1] - 1, p[2])));
    return wd.replace('.', '') + ', ' + shortDate(date);
  }
  function fmtDate(date) {
    var p = date.split('-').map(Number);
    return new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'bg-BG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(Date.UTC(p[0], p[1] - 1, p[2])));
  }
  function getJson(url) { return fetch(url).then(function (r) { return r.json(); }); }

  var CFG = null;
  var state = {
    serviceIds: [], staff: 'any', month: null, date: '', time: '', slots: null, days: null,
    form: { name: '', phone: '', email: '', note: '', consent: false }, error: '', busy: false, done: null,
  };
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('bb_client') || 'null'); } catch (e) { saved = null; }
  if (saved && saved.name) { state.form.name = saved.name || ''; state.form.phone = saved.phone || ''; state.form.email = saved.email || ''; }
  var root = document.getElementById('booking-root');
  var svcRoot = document.getElementById('services-root');

  function svc(id) { return CFG.services.filter(function (s) { return s.id === id; })[0]; }
  function staffName(id) {
    if (id === 'any') return TXT.any;
    return CFG.staff.filter(function (s) { return s.id === id; })[0].name[LANG];
  }

  /* ---------- списък с услуги ---------- */
  function serviceRow(s) {
    var on = state.serviceIds.indexOf(s.id) !== -1;
    return h('div', { class: 'svc' + (on ? ' picked' : '') },
      h('span', { class: 'svc-name', text: s.name[LANG] }),
      h('span', { class: 'svc-meta', text: s.dur + ' ' + TXT.min }),
      h('span', { class: 'svc-price', text: money(s.price) }),
      h('button', { class: 'btn btn-small' + (on ? ' is-on' : ''), type: 'button', 'aria-pressed': String(on), 'aria-label': (on ? TXT.added : TXT.add) + ': ' + s.name[LANG], onclick: function () { pickFromList(s.id); } }, on ? '✓ ' + TXT.added : TXT.book2));
  }
  var paintServices = function () {};
  function renderServices() {
    svcRoot.textContent = '';
    var cur = CFG.categories[0].id;
    var query = ''; var expanded = false; var LIMIT = 10;
    var tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': TXT.s1 });
    var search = h('input', { type: 'search', class: 'svc-search', placeholder: TXT.search, 'aria-label': TXT.search, autocomplete: 'off' });
    var list = h('div', { class: 'svc-list', 'aria-live': 'polite' });
    function norm(t) { return String(t).toLowerCase(); }
    function paint() {
      tabs.textContent = '';
      CFG.categories.forEach(function (cat) {
        var n = CFG.services.filter(function (s) { return s.cat === cat.id; }).length;
        tabs.appendChild(h('button', {
          class: 'tab', type: 'button', 'aria-pressed': String(!query && cat.id === cur),
          onclick: function () { cur = cat.id; query = ''; search.value = ''; expanded = false; paint(); },
        }, iconEl(cat.id), cat.name[LANG], h('span', { class: 'tab-n', text: String(n) })));
      });
      list.textContent = '';
      var cats = query ? CFG.categories : CFG.categories.filter(function (c) { return c.id === cur; });
      var shown = 0;
      cats.forEach(function (cat) {
        var items = CFG.services.filter(function (s) {
          return s.cat === cat.id && (!query || norm(s.name[LANG]).indexOf(query) !== -1);
        });
        if (!items.length) return;
        shown += items.length;
        var box = h('div', { class: 'cat' });
        if (query) box.appendChild(h('h3', { text: cat.name[LANG] }));
        var limited = !query && !expanded && items.length > LIMIT + 2;
        (limited ? items.slice(0, LIMIT) : items).forEach(function (s) { box.appendChild(serviceRow(s)); });
        if (limited) box.appendChild(h('button', { type: 'button', class: 'svc-more', onclick: function () { expanded = true; paint(); } }, TXT.showAll + ' (' + items.length + ') ↓'));
        list.appendChild(box);
      });
      if (!shown) list.appendChild(h('p', { class: 'hint', text: TXT.noResults }));
    }
    search.addEventListener('input', function () { query = norm(search.value.trim()); paint(); });
    svcRoot.appendChild(h('div', { class: 'svc-tools' }, tabs, search));
    svcRoot.appendChild(list);
    paintServices = paint;
    paint();
  }

  /* ---------- логика ---------- */
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDay(s, n) { var p = s.split('-').map(Number); var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return d.toISOString().slice(0, 10); }
  function monthOf(dateStr) { return dateStr.slice(0, 7); }
  function todayMonth() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function shiftMonth(m, delta) {
    var p = m.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1 + delta, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function maxMonth() {
    var d = new Date(); d.setDate(d.getDate() + CFG.maxDaysAhead);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function resetPick() { state.pick = ''; state.date = ''; state.time = ''; state.slots = null; state.error = ''; state.showAll = false; state.month = todayMonth(); }
  function toggleService(id) {
    var i = state.serviceIds.indexOf(id);
    if (i === -1) { if (state.serviceIds.length >= 6) return; state.serviceIds.push(id); } else state.serviceIds.splice(i, 1);
    resetPick(); loadDays(); render(); paintServices(); paintBar();
  }
  function pickFromList(id) {
    if (state.serviceIds.indexOf(id) === -1) {
      if (state.serviceIds.length >= 6) state.serviceIds.pop();
      state.serviceIds.push(id); resetPick(); loadDays(); render(); paintServices(); paintBar();
    }
    autoScroll = true; setTimeout(function () { autoScroll = false; }, 1500);
    document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
  }
  var autoScroll = false;
  /* плъзга екрана, така че стъпка n да се вижда между хедъра и долната лента */
  function reveal(n, part) {
    /* на компютър стъпките са една до друга и се виждат – местим екрана само към формата (стъпка 4) */
    if (window.innerWidth > 960 && n !== 4) return;
    reveal.last = { n: n, part: part, until: Date.now() + 1500 }; setTimeout(fitStep, 80); }
  /* извиква се и след всеки render() малко след избора – стъпката може да порасне, когато дойдат данните */
  function fitStep() {
    var L = reveal.last; if (!L || Date.now() > L.until) return;
    var n = L.n, part = L.part;
    (function () {
      var st = root.querySelectorAll('.step')[n - 1]; if (!st) return;
      var el = (part && st.querySelector(part)) || st;
      var hd = document.querySelector('.site-header'), top = (hd ? hd.getBoundingClientRect().bottom : 0) + 12;
      var bot = window.innerHeight - 12;
      document.querySelectorAll('.sel-bar, .sticky-cta').forEach(function (b) { if (!b.offsetHeight || getComputedStyle(b).display === 'none' || b.classList.contains('is-hidden') || (b.classList.contains('sticky-cta') && document.body.classList.contains('has-sel'))) return; bot = Math.min(bot, window.innerHeight - b.offsetHeight - 24); }); /* крайно положение: лентата може още да се плъзга навътре */
      var r = el.getBoundingClientRect(), y;
      if (r.top >= top && r.bottom <= bot) return;
      y = (r.height > bot - top || r.top < top) ? r.top - top : r.bottom - bot;
      autoScroll = true; clearTimeout(reveal.t); reveal.t = setTimeout(function () { autoScroll = false; }, 1200); /* да не го прекъсне следващият render() */
      window.scrollBy({ top: y, behavior: 'smooth' });
    })();
  }
  function svcKey() { return state.serviceIds.join(','); }
  function totals() {
    var dur = 0, price = 0;
    state.serviceIds.forEach(function (id) { var x = svc(id); dur += x.dur; price += x.price || 0; });
    return { dur: dur, price: price, n: state.serviceIds.length };
  }
  function fmtDur(m) { var hh = Math.floor(m / 60), mm = m % 60; return hh ? hh + ' ' + TXT.hours + (mm ? ' ' + mm + ' ' + TXT.min : '') : mm + ' ' + TXT.min; }
  /* auto: ако няма избран ден – избира първия свободен; ако месецът е пълен – минава на следващия */
  function loadDays(auto, hops) {
    if (!state.serviceIds.length) return;
    if (auto === undefined) auto = true;
    hops = hops || 0;
    state.days = null; state.searching = auto;
    var key = svcKey() + '|' + state.staff + '|' + state.month;
    getJson('/api/days?services=' + encodeURIComponent(svcKey()) + '&staff=' + state.staff + '&month=' + state.month)
      .then(function (r) {
        if (key !== svcKey() + '|' + state.staff + '|' + state.month) return;
        state.days = r.days || {};
        state.searching = false;
        if (auto && !state.date) {
          var first = Object.keys(state.days).sort().filter(function (d) { return state.days[d]; })[0];
          if (first) { state.date = first; state.time = ''; state.showAll = false; loadSlots(); return; }
          if (hops < 3 && state.month < maxMonth()) { state.month = shiftMonth(state.month, 1); loadDays(true, hops + 1); render(); return; }
        }
        render();
      }).catch(function () { state.days = {}; state.searching = false; render(); });
  }
  var revealSlots = false;
  function loadSlots() {
    state.slots = null; render();
    var key = svcKey() + '|' + state.staff + '|' + state.date;
    getJson('/api/availability?services=' + encodeURIComponent(svcKey()) + '&date=' + state.date + '&staff=' + state.staff)
      .then(function (r) {
        if (key !== svcKey() + '|' + state.staff + '|' + state.date) return;
        state.slots = r.slots || []; render(); if (revealSlots) { revealSlots = false; reveal(3, '.slots-fresh'); }
      }).catch(function () { state.slots = []; render(); });
  }

  /* ---------- изглед ---------- */
  function stepTitle(n, text) { return h('h3', { class: 'step-title' }, h('span', { class: 'step-num', text: String(n) }), text); }

  var pk = { cat: null, q: '', open: false };
  function servicePicker() {
    if (!pk.cat) pk.cat = CFG.categories[0].id;
    var box = h('div', { class: 'pk' });
    var search = h('input', { type: 'search', class: 'pk-search', placeholder: TXT.search, 'aria-label': TXT.search, autocomplete: 'off', value: pk.q });
    var cats = h('div', { class: 'pk-cats', role: 'group' });
    var list = h('div', { class: 'pk-list', role: 'list' });
    function norm(t) { return String(t).toLowerCase(); }
    function paint() {
      cats.textContent = '';
      CFG.categories.forEach(function (c) {
        cats.appendChild(h('button', { type: 'button', class: 'pk-cat', 'aria-pressed': String(!pk.q && pk.cat === c.id),
          onclick: function () { pk.cat = c.id; pk.q = ''; search.value = ''; paint(); } }, iconEl(c.id), h('span', { text: c.name[LANG] })));
      });
      list.textContent = '';
      var items = CFG.services.filter(function (x) { return pk.q ? norm(x.name[LANG]).indexOf(pk.q) !== -1 : x.cat === pk.cat; });
      if (!items.length) list.appendChild(h('p', { class: 'hint', text: TXT.noResults }));
      items.forEach(function (x) {
        var on = state.serviceIds.indexOf(x.id) !== -1;
        list.appendChild(h('button', { type: 'button', role: 'listitem', class: 'pk-item' + (on ? ' on' : ''), 'aria-pressed': String(on),
          onclick: function () { pk.open = false; toggleService(x.id); reveal(2); } },
          h('span', { class: 'pk-i-name', text: x.name[LANG] }),
          h('span', { class: 'pk-i-meta', text: x.dur + ' ' + TXT.min }),
          h('span', { class: 'pk-i-price', text: money(x.price) }),
          h('span', { class: 'pk-i-add', 'aria-hidden': 'true', text: on ? '✓' : '+' })));
      });
    }
    search.addEventListener('input', function () { pk.q = norm(search.value.trim()); paint(); });
    paint();
    box.appendChild(search); box.appendChild(cats); box.appendChild(list);
    return box;
  }
  function serviceStep() {
    var picked = h('ul', { class: 'picked-list' });
    state.serviceIds.forEach(function (id) {
      var x = svc(id);
      picked.appendChild(h('li', null,
        h('span', { class: 'pk-name', text: x.name[LANG] }),
        h('span', { class: 'pk-meta', text: x.dur + ' ' + TXT.min + ' · ' + money(x.price) }),
        h('button', { type: 'button', class: 'pk-x', 'aria-label': TXT.remove + ': ' + x.name[LANG], onclick: function () { toggleService(id); } }, '×')));
    });
    var has = state.serviceIds.length > 0;
    var showPicker = !has || pk.open;
    return h('div', { class: 'step' + (has && !showPicker ? ' done' : '') }, stepTitle(1, TXT.s1),
      has ? picked : null,
      showPicker ? servicePicker() : (state.serviceIds.length < 6 ? h('button', { type: 'button', class: 'pk-more', onclick: function () { pk.open = true; render(); } }, TXT.addMore) : null));
  }

  function avatar(p) {
    var wrap = h('span', { class: 'avatar' + (p.id === 'any' ? ' avatar-any' : '') });
    if (p.id === 'any') { wrap.appendChild(h('span', { class: 'av-mono', 'aria-hidden': 'true', text: '✦' })); return wrap; }
    wrap.appendChild(h('span', { class: 'av-mono', 'aria-hidden': 'true', text: p.name[LANG].charAt(0) }));
    var img = h('img', { src: '/img/staff/' + p.id + '.jpg', alt: '', loading: 'lazy', width: '64', height: '64' });
    img.addEventListener('error', function () { img.remove(); });
    wrap.appendChild(img);
    return wrap;
  }
  function staffStep() {
    var list = h('div', { class: 'staff-list' });
    [{ id: 'any' }].concat(CFG.staff).forEach(function (p) {
      var on = state.staff === p.id;
      list.appendChild(h('button', {
        class: 'person', type: 'button', 'aria-pressed': String(on),
        onclick: function () { state.staff = p.id; state.date = ''; state.time = ''; state.slots = null; loadDays(); render(); reveal(3); },
      }, avatar(p), h('span', { class: 'person-name', text: p.id === 'any' ? TXT.anyName : staffName(p.id) }), on ? h('span', { class: 'person-check', 'aria-hidden': 'true', text: '✓' }) : null));
    });
    return h('div', { class: 'step' + (state.serviceIds.length ? (state.date ? ' done' : '') : ' locked') }, stepTitle(2, TXT.s2), list,
      state.staff === 'any' ? h('p', { class: 'chosen', text: TXT.anyHint }) : null);
  }

  function calendar() {
    var p = state.month.split('-').map(Number);
    var first = new Date(Date.UTC(p[0], p[1] - 1, 1));
    var offset = (first.getUTCDay() + 6) % 7; // понеделник първи
    var daysInMonth = new Date(Date.UTC(p[0], p[1], 0)).getUTCDate();
    var monthName = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'bg-BG', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);
    var dows = [];
    for (var i = 0; i < 7; i++) dows.push(new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'bg-BG', { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + i))));
    var grid = h('div', { class: 'cal-grid' + (state.days ? '' : ' is-loading'), role: 'group', 'aria-label': monthName, 'aria-busy': String(!state.days) });
    dows.forEach(function (d) { grid.appendChild(h('div', { class: 'cal-dow', text: d })); });
    for (var b = 0; b < offset; b++) grid.appendChild(h('div'));
    for (var d = 1; d <= daysInMonth; d++) {
      (function (day) {
        var ds = state.month + '-' + pad(day);
        var n = state.days ? Number(state.days[ds]) || 0 : 0;
        var wd = new Date(Date.UTC(p[0], p[1] - 1, day)).getUTCDay();
        var off = CFG.hours && CFG.hours[String(wd)] === null;
        var cls = 'cal-day' + (n ? ' free' : '') + (n && n <= 6 ? ' few' : '') + (off ? ' off' : '') + (ds === todayStr() ? ' today' : '') + (ds < todayStr() ? ' past' : '');
        grid.appendChild(h('button', {
          class: cls, type: 'button', disabled: !n,
          'aria-pressed': String(state.date === ds),
          'aria-label': fmtDate(ds) + (n ? ' – ' + n + ' ' + TXT.slotsN : off ? ' – ' + TXT.lgOff : ''),
          title: off ? TXT.lgOff : (n ? n + ' ' + TXT.slotsN : ''),
          onclick: function () { state.date = ds; state.time = ''; state.showAll = false; revealSlots = true; loadSlots(); },
        }, h('span', { class: 'cd-n', text: String(day) }), n ? h('i', { class: 'cd-dot', 'aria-hidden': 'true' }) : null));
      })(d);
    }
    return h('div', null,
      h('div', { class: 'cal-head' },
        h('button', { class: 'cal-nav', type: 'button', 'aria-label': TXT.prev, disabled: state.month <= todayMonth(), onclick: function () { state.month = shiftMonth(state.month, -1); loadDays(false); render(); } }, '‹'),
        h('strong', { text: monthName }),
        h('button', { class: 'cal-nav', type: 'button', 'aria-label': TXT.next, disabled: state.month >= maxMonth(), onclick: function () { state.month = shiftMonth(state.month, 1); loadDays(false); render(); } }, '›')),
      grid,
      h('div', { class: 'cal-legend', 'aria-hidden': 'true' },
        h('span', { class: 'lg lg-free' }, TXT.lgFree), h('span', { class: 'lg lg-few' }, TXT.lgFew), h('span', { class: 'lg lg-off' }, TXT.lgOff)));
  }

  function slotsPanel() {
    if (!state.date) {
      if (state.searching || !state.days) return h('p', { class: 'hint hint-load', text: TXT.searching });
      var any = Object.keys(state.days).some(function (d) { return state.days[d]; });
      if (!any) return h('div', { class: 'empty-month' }, h('p', { class: 'hint', text: TXT.noneMonth }),
        state.month < maxMonth() ? h('button', { type: 'button', class: 'btn btn-ghost btn-small', onclick: function () { state.month = shiftMonth(state.month, 1); loadDays(true); render(); } }, TXT.nextFree) : null);
      return h('p', { class: 'hint', text: TXT.pickDate });
    }
    var rel = state.date === todayStr() ? TXT.today : state.date === addDay(todayStr(), 1) ? TXT.tomorrow : '';
    var head = h('div', { class: 'slots-head' }, rel ? h('span', { class: 'rel', text: rel }) : null, h('strong', null, yearSplit(fmtDate(state.date))));
    if (state.slots === null) return h('div', null, head, h('div', { class: 'slots is-loading' }, h('span'), h('span'), h('span'), h('span'), h('span'), h('span')));
    if (!state.slots.length) return h('div', null, head, h('p', { class: 'hint', text: TXT.noSlots }));
    /* часове „един след друг“ според продължителността на услугата + почивката между клиенти */
    var gap = totals().dur + Math.max.apply(null, state.serviceIds.map(function (id) {
      var x = svc(id); if (typeof x.buffer === 'number') return x.buffer;
      var c = CFG.categories.filter(function (k) { return k.id === x.cat; })[0];
      return c && typeof c.buffer === 'number' ? c.buffer : (CFG.bufferMinutes || 0);
    }));
    var toM = function (t) { return parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3), 10); };
    var lastM = -1e9;
    var compact = state.slots.filter(function (x) {
      var m = toM(x.time);
      if (m >= lastM + gap || x.time === state.time) { if (m >= lastM + gap) lastM = m; return true; }
      return false;
    });
    var useCompact = !state.showAll && compact.length >= 3 && compact.length < state.slots.length;
    var list = useCompact ? compact : state.slots;
    var fresh = lastSlotsDate !== state.date; lastSlotsDate = state.date;
    var wrap = h('div', { class: fresh ? 'slots-fresh' : null }, head);
    var groups = [[TXT.morning, 0, 720], [TXT.afternoon, 720, 1020], [TXT.evening, 1020, 1440]];
    groups.forEach(function (g, gi) {
      var items = list.filter(function (x) { var m = parseInt(x.time.slice(0, 2), 10) * 60 + parseInt(x.time.slice(3), 10); return m >= g[1] && m < g[2]; });
      if (!items.length) return;
      var box = h('div', { class: 'slots', role: 'group', 'aria-label': g[0] });
      items.forEach(function (sl) {
        box.appendChild(h('button', { class: 'slot', type: 'button', 'aria-pressed': String(state.time === sl.time), onclick: function () { state.time = sl.time; state.pick = sl.pick || (sl.staff && sl.staff[0]) || ''; render(); reveal(4); } }, sl.time));
      });
      wrap.appendChild(h('p', { class: 'slot-group sg-' + gi, text: g[0] }));
      wrap.appendChild(box);
    });
    if (compact.length < state.slots.length && compact.length >= 3) {
      wrap.appendChild(h('button', { type: 'button', class: 'more-times', 'aria-expanded': String(!useCompact), onclick: function () { state.showAll = useCompact; render(); } }, useCompact ? TXT.moreTimes + ' (' + state.slots.length + ')' : TXT.lessTimes));
    }
    return wrap;
  }

  var lastSlotsDate = '';
  function yearSplit(t) {
    var m = /^(.*?)([\s\u00a0]\d{4}(?:[\s\u00a0]?г\.)?)$/.exec(t);
    if (!m) return t; var fr = document.createDocumentFragment(); fr.appendChild(document.createTextNode(m[1])); fr.appendChild(h('span', { class: 'yr', text: m[2] })); return fr;
  }
  function dateStep() {
    var locked = !state.serviceIds.length;
    return h('div', { class: 'step' + (locked ? ' locked' : state.time ? ' done' : '') }, stepTitle(3, TXT.s3),
      locked ? h('p', { class: 'hint', text: TXT.pickService }) :
        h('div', null, h('div', { class: 'cal-wrap' }, calendar(), h('div', { 'aria-live': 'polite', class: 'slots-pane' }, slotsPanel())), waitBox()));
  }

  /* списък за изчакване: няма удобен ден → оставете данни, ще ви пишем при освободено място */
  var WLT = LANG === 'en'
    ? { link: 'No suitable day? Join the waiting list', title: 'Waiting list', text: 'Pick the day you would like. If a spot opens up for your treatment, we will email you right away.', day: 'Day', send: 'Notify me', sending: 'Sending…', ok: 'Done! We will email you if a spot opens up on ', close: 'Close' }
    : { link: 'Няма удобен ден? Запишете се в списъка за изчакване', title: 'Списък за изчакване', text: 'Изберете желания ден. Ако се освободи място за вашата процедура, веднага ще ви пишем по имейл.', day: 'Ден', send: 'Уведомете ме', sending: 'Изпращане…', ok: 'Готово! Ще ви пишем, ако се освободи място на ', close: 'Затвори' };
  var wl = { open: false, date: '', name: '', phone: '', email: '', consent: false, busy: false, done: '', error: '' };
  function waitBox() {
    if (!wl.open) return h('button', { type: 'button', class: 'wl-link', onclick: function () {
      wl.open = true; wl.done = ''; wl.error = '';
      wl.date = wl.date || state.date || '';
      try { var c = JSON.parse(localStorage.getItem('bb_client') || 'null'); if (c) { wl.name = wl.name || c.name || ''; wl.phone = wl.phone || c.phone || ''; wl.email = wl.email || c.email || ''; } } catch (x) {}
      render();
    } }, WLT.link);
    if (wl.done) return h('div', { class: 'wl-box done' }, h('p', null, (WLT.ok + fmtDate(wl.done) + '.').replace(/\.\.$/, '.')), h('button', { type: 'button', class: 'wl-link', onclick: function () { wl.open = false; wl.done = ''; render(); } }, WLT.close));
    function inp(key, label, type, attrs) {
      return h('label', { class: 'wl-f' }, h('span', { text: label }), h('input', Object.assign({ type: type, value: wl[key], oninput: function (e) { wl[key] = e.target.value; } }, attrs || {})));
    }
    var hp = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', class: 'hp', 'aria-hidden': 'true' });
    return h('form', { class: 'wl-box', novalidate: true, onsubmit: function (e) {
        e.preventDefault();
        if (wl.busy) return;
        wl.busy = true; wl.error = ''; render();
        fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          serviceIds: state.serviceIds, staffId: state.staff, date: wl.date, name: wl.name, phone: wl.phone, email: wl.email, consent: wl.consent, lang: LANG, website: hp.value }) })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
          .then(function (r) {
            wl.busy = false;
            if (r.ok) { wl.done = wl.date; try { localStorage.setItem('bb_client', JSON.stringify({ name: wl.name, phone: wl.phone, email: wl.email })); } catch (x) {} }
            else wl.error = r.body && r.body.error === 'bad_request' ? TXT.pickDate : (TXT['e_' + (r.body && r.body.error)] || TXT.e_generic);
            render();
          }).catch(function () { wl.busy = false; wl.error = TXT.e_generic; render(); });
      } },
      h('div', { class: 'wl-head' }, h('strong', { text: WLT.title }), h('button', { type: 'button', class: 'wl-x', 'aria-label': WLT.close, onclick: function () { wl.open = false; render(); } }, '×')),
      h('p', { class: 'hint', text: WLT.text }),
      h('div', { class: 'wl-grid' },
        inp('date', WLT.day, 'date', { min: todayStr(), required: true }),
        inp('name', TXT.name, 'text', { autocomplete: 'name', required: true }),
        inp('phone', TXT.phone, 'tel', { autocomplete: 'tel', required: true }),
        inp('email', TXT.email, 'email', { autocomplete: 'email', required: true })),
      hp,
      h('label', { class: 'wl-consent' }, h('input', { type: 'checkbox', checked: wl.consent, onchange: function (e) { wl.consent = e.target.checked; } }),
        h('span', null, TXT.consent, h('a', { href: PREFIX + '/privacy.html', target: '_blank', rel: 'noopener', text: TXT.privacy }))),
      wl.error ? h('p', { class: 'wl-err', role: 'alert', text: wl.error }) : null,
      h('button', { type: 'submit', class: 'btn', disabled: wl.busy }, wl.busy ? WLT.sending : WLT.send));
  }

  function phoneOk(v) { var d = String(v).replace(/[\s\-().]/g, ''); return /^(\+359|00359|0)8[7-9]\d{7}$/.test(d) || /^(\+359|0)[2-9]\d{6,8}$/.test(d) || /^\+\d{8,15}$/.test(d); }
  function field(id, label, type, key, extra) {
    var input = type === 'textarea' ? h('textarea', { id: id, maxlength: '500' }) : h('input', Object.assign({ id: id, type: type, required: true }, extra || {}));
    input.value = state.form[key];
    input.addEventListener('input', function () { state.form[key] = input.value; if (key === 'phone' && wrapF.classList.contains('bad') && phoneOk(input.value)) wrapF.classList.remove('bad'); });
    var wrapF;
    if (key === 'phone') input.addEventListener('blur', function () { wrapF.classList.toggle('bad', !!input.value && !phoneOk(input.value)); });
    if (key === 'email') input.addEventListener('blur', function () { wrapF.classList.toggle('bad', !!input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())); });
    wrapF = h('div', { class: 'field' }, h('label', { for: id, text: label }), input,
      key === 'phone' ? h('small', { class: 'field-err', text: TXT.e_invalid_phone + ' ' + TXT.phoneHint }) : key === 'email' ? h('small', { class: 'field-err', text: TXT.e_invalid_email }) : null);
    return wrapF;
  }

  function detailsStep() {
    var ready = state.serviceIds.length && state.date && state.time;
    var step = h('div', { class: 'step' + (ready ? ' step-open' : ' locked') }, stepTitle(4, TXT.s4));
    if (!ready) { step.appendChild(h('p', { class: 'hint', text: TXT.pickTime })); return step; }
    var t = totals();
    var staffLabel = staffName(state.staff);
    var form = h('form', { novalidate: true, onsubmit: submit });
    if (saved && saved.name && state.form.name === saved.name) form.appendChild(h('p', { class: 'welcome-back' }, h('span', { text: TXT.welcomeBack }),
      h('button', { type: 'button', class: 'linkish', onclick: function () { try { localStorage.removeItem('bb_client'); } catch (x) {} saved = null; state.form.name = state.form.phone = state.form.email = ''; render(); } }, TXT.forget)));
    form.appendChild(field('f-name', TXT.name, 'text', 'name', { autocomplete: 'name', maxlength: '80' }));
    form.appendChild(h('div', { class: 'field-row' },
      field('f-phone', TXT.phone, 'tel', 'phone', { autocomplete: 'tel', inputmode: 'tel' }),
      field('f-email', TXT.email, 'email', 'email', { autocomplete: 'email' })));
    var note = field('f-note', TXT.note, 'textarea', 'note'); form.appendChild(note);
    form.appendChild(h('div', { class: 'hp', 'aria-hidden': 'true' }, h('label', { for: 'f-web', text: 'Website' }), h('input', { id: 'f-web', name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' })));
    var cb = h('input', { type: 'checkbox', id: 'f-consent' });
    cb.checked = state.form.consent;
    cb.addEventListener('change', function () { state.form.consent = cb.checked; });
    form.appendChild(h('div', { class: 'field' }, h('label', { class: 'consent', for: 'f-consent' }, cb,
      h('span', null, TXT.consent, h('a', { href: PREFIX + '/privacy.html', target: '_blank', rel: 'noopener', text: TXT.privacy })))));
    if (state.error) form.appendChild(h('p', { class: 'msg msg-err', role: 'alert', text: state.error }));
    form.appendChild(h('button', { class: 'btn btn-confirm', type: 'submit', disabled: state.busy }, state.busy ? TXT.booking : TXT.confirmFor + ' ' + shortDate(state.date) + ', ' + state.time + ' →'));
    step.appendChild(form);
    return step;
  }

  function calTimes(b) {
    var p = b.date.split('-'), t = b.time.split(':').map(Number), dur = state.doneDur || 60;
    var st = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], t[0], t[1])), en = new Date(st.getTime() + dur * 60000);
    var f = function (d) { return d.toISOString().replace(/[-:]/g, '').slice(0, 15); };
    return { s: f(st), e: f(en) };
  }
  function doneView() {
    var b = state.done, ct = calTimes(b), addr = (CFG.salon && CFG.salon.address && CFG.salon.address[LANG]) || 'Beauty Bar Varna';
    var title = 'Beauty Bar Varna – ' + b.service;
    var gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + ct.s + '/' + ct.e + '&ctz=Europe/Sofia&details=' + encodeURIComponent(b.staff) + '&location=' + encodeURIComponent(addr);
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Beauty Bar Varna//BG', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@beautybar',
      'DTSTART;TZID=Europe/Sofia:' + ct.s, 'DTEND;TZID=Europe/Sofia:' + ct.e, 'SUMMARY:' + title, 'LOCATION:' + addr,
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var icsUrl = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    var route = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Beauty Bar Varna, ' + addr);
    var dur = state.doneDur || 60, tt = b.time.split(':').map(Number), endMin = tt[0] * 60 + tt[1] + dur;
    var end = String(Math.floor(endMin / 60)).padStart(2, '0') + ':' + String(endMin % 60).padStart(2, '0');
    var first = (state.form.name || '').trim().split(/\s+/)[0];
    var phone = (CFG.salon && CFG.salon.phone) || '';
    var p = b.date.split('-').map(Number);
    var dayName = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'bg-BG', { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(p[0], p[1] - 1, p[2])));
    var MONTHS = LANG === 'en' ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      : ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
    var dateTxt = dayName.charAt(0).toUpperCase() + dayName.slice(1) + ', ' + p[2] + ' ' + MONTHS[p[1] - 1];
    function row(label, value) { return h('div', { class: 'dn-row' }, h('span', { text: label }), value); }
    var reset = function () { state.done = null; state.serviceIds = []; state.date = ''; state.time = ''; state.pick = ''; state.slots = null; state.form.note = ''; state.form.consent = false; document.body.classList.remove('booked'); render(); };
    return h('div', { class: 'done' },
      h('div', { class: 'done-seal', 'aria-hidden': 'true', text: '✓' }),
      h('h3', { text: first ? TXT.doneHi.replace('{name}', first) : TXT.doneTitle }),
      h('p', { class: 'done-sub', text: TXT.doneSub }),
      h('div', { class: 'dn-card' },
        h('div', { class: 'dn-when' }, h('b', { text: dateTxt }), h('span', { text: b.time + ' – ' + end })),
        h('div', { class: 'dn-rows' },
          row(TXT.sumService, h('b', { text: b.service })),
          row(TXT.sumStaff, h('b', { text: b.staff })),
          row(TXT.doneDur, h('b', { text: dur + ' ' + TXT.min })),
          row(TXT.sumPrice, h('b', { text: b.price === '—' ? TXT.free : b.price })),
          row(TXT.doneWhere, h('b', null, addr, h('a', { href: route, target: '_blank', rel: 'noopener', text: TXT.route }))))),
      h('div', { class: 'done-actions' },
        h('a', { class: 'btn', href: gcal, target: '_blank', rel: 'noopener' }, TXT.addCal),
        h('a', { class: 'btn btn-ghost', href: icsUrl, download: 'beauty-bar-varna.ics' }, TXT.addIcs)),
      CFG.mail === false ? null : h('p', { class: 'done-mail', text: state.form.email ? TXT.doneMail.replace('{email}', state.form.email) : TXT.doneText }),
      h('p', { class: 'done-help' },
        b.token ? h('a', { href: (LANG === 'en' ? '/en' : '') + '/cancel.html?token=' + encodeURIComponent(b.token), text: TXT.doneCancel }) : null,
        b.token && phone ? h('span', { 'aria-hidden': 'true', text: ' · ' }) : null,
        phone ? h('a', { href: 'tel:' + phone.replace(/[^\d+]/g, ''), text: TXT.doneCall + ' ' + phone }) : null),
      h('button', { class: 'linkish', type: 'button', onclick: reset }, TXT.another));
  }

  function submit(e) {
    e.preventDefault();
    if (state.busy) return;
    var f = state.form;
    var hp = document.getElementById('f-web');
    state.error = ''; state.busy = true; render();
    fetch('/api/bookings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceIds: state.serviceIds, staffId: state.staff === 'any' && state.pick ? state.pick : state.staff, date: state.date, time: state.time,
        name: f.name, phone: f.phone, email: f.email, note: f.note, consent: f.consent, lang: LANG, website: hp ? hp.value : '',
      }),
    }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (r) {
        state.busy = false;
        if (r.body && r.body.ok && r.body.booking) { try { localStorage.setItem('bb_client', JSON.stringify({ name: f.name, phone: f.phone, email: f.email })); } catch (x) {} state.doneDur = totals().dur; state.done = r.body.booking; document.body.classList.add('booked'); render(); paintServices(); paintBar(); root.scrollIntoView({ behavior: 'smooth' }); return; }
        var code = r.body && r.body.error;
        state.error = (TXT['e_' + code] || TXT.e_generic).replace('{phone}', (CFG.salon && CFG.salon.phone) || '');
        if (code === 'slot_taken') { state.time = ''; loadSlots(); loadDays(); }
        render();
      }).catch(function () { state.busy = false; state.error = TXT.e_generic; render(); });
  }

  function render() {
    /* задържаме височината, докато прерисуваме – иначе страницата за миг се свива и екранът подскача */
    root.style.minHeight = root.offsetHeight + 'px';
    var oldPane = root.querySelector('.slots-pane'), paneH = oldPane ? oldPane.offsetHeight : 0;
    root.textContent = '';
    if (state.done) { root.appendChild(doneView()); root.style.minHeight = ''; return; }
    root.appendChild(serviceStep());
    root.appendChild(staffStep());
    root.appendChild(dateStep());
    root.appendChild(detailsStep());
    /* докато се зареждат часовете, панелът пази досегашната си височина – нищо под него не подскача */
    var pane = root.querySelector('.slots-pane'); if (pane && state.slots === null && paneH) pane.style.minHeight = paneH + 'px';
    root.style.minHeight = '';
    updateTicket();
    fitStep();
  }
  var tkPrev = {};
  function updateTicket() {
    var rows = document.getElementById('tk-rows'), tot = document.getElementById('tk-total'), code = document.getElementById('tk-num');
    if (!rows) return;
    var t = totals();
    var has = state.serviceIds.length > 0;
    var staffTxt = '', staffNote = '';
    if (has) {
      if (state.staff !== 'any') staffTxt = staffName(state.staff);
      else if (state.time && state.pick) { staffTxt = staffName(state.pick); staffNote = TXT.autoPicked; }
      else staffTxt = TXT.anyName;
    }
    var data = [
      ['svc', TXT.s1, has ? state.serviceIds.map(function (id) { return svc(id).name[LANG]; }) : null, TXT.tkPickSvc],
      ['stf', TXT.s2, staffTxt ? [staffTxt] : null, TXT.tkWait, staffNote],
      ['when', TXT.s3, state.date ? [tkDate(state.date) + (state.time ? ' · ' + state.time : '')] : null, TXT.tkWait],
    ];
    rows.textContent = '';
    data.forEach(function (d) {
      var key = d[2] ? d[2].join('|') + (d[4] || '') : '';
      var changed = tkPrev[d[0]] !== key; tkPrev[d[0]] = key;
      var dd = h('dd', { class: (d[2] ? '' : 'tk-empty') + (changed ? ' tk-anim' : '') });
      if (d[2]) d[2].forEach(function (line) { dd.appendChild(h('span', { class: 'tk-line', text: line })); });
      else dd.textContent = d[3];
      if (d[4]) dd.appendChild(h('small', { class: 'tk-note', text: d[4] }));
      rows.appendChild(h('div', { class: 'tk-row' + (d[2] ? ' on' : '') }, h('dt', { text: d[1] }), dd));
    });
    var totKey = t.n ? money(t.price) + ' · ' + fmtDur(t.dur) : '';
    tot.textContent = totKey || TXT.tkWait;
    tot.className = (totKey ? '' : 'tk-empty') + (tkPrev.tot !== totKey ? ' tk-anim' : ''); tkPrev.tot = totKey;
    if (code) {
      var c = 'BBV-' + (state.date ? state.date.replace(/-/g, '').replace(/^(\d{4})/, '$1-') : todayStr().slice(0, 4) + '-0000') + '-' + (state.time ? state.time.replace(':', '') : '0000');
      if (code.textContent !== c) { code.textContent = c; code.classList.remove('tk-anim'); void code.offsetWidth; code.classList.add('tk-anim'); }
    }
    paintBar();
  }

  var bar = h('div', { class: 'sel-bar', id: 'sel-bar', hidden: true });
  document.body.appendChild(bar);
  var bookVisible = false;
  var ticketVisible = false;
  var mq = window.matchMedia('(max-width: 767px)');
  function paintBar() {
    if (!CFG) return;
    var t = totals();
    var mobile = mq.matches;
    bar.textContent = '';
    var show = t.n > 0 && !state.done && (mobile ? !ticketVisible : !bookVisible);
    bar.hidden = !show;
    bar.classList.toggle('sel-bar-m', mobile);
    document.body.classList.toggle('has-sel', show);
    if (!show) return;
    var when = state.date && state.time ? shortDate(state.date) + ', ' + state.time : t.n + ' ' + (t.n === 1 ? TXT.proc1 : TXT.procN);
    bar.appendChild(h('div', { class: 'sel-info' }, h('b', { text: money(t.price) + ' · ' + fmtDur(t.dur) }), h('span', { text: when })));
    if (mobile) bar.appendChild(h('button', { class: 'btn', type: 'button', onclick: function () { var tk = document.querySelector('.ticket'); if (tk) tk.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, TXT.viewTicket));
    else bar.appendChild(h('a', { class: 'btn', href: '#book' }, TXT.cont + ' →'));
  }
  var tkEl = document.querySelector('.ticket');
  if (tkEl && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { ticketVisible = en[0].isIntersecting; paintBar(); }, { threshold: 0.3 }).observe(tkEl);
  if (mq.addEventListener) mq.addEventListener('change', paintBar);
  var bk = document.getElementById('book');
  if (bk && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { bookVisible = en[0].isIntersecting; paintBar(); }, { threshold: 0.1 }).observe(bk);

  function openNow() {
    var el = document.getElementById('tb-open-t'), box = document.getElementById('tb-open');
    if (!el || !CFG.hours) return;
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    var now = p.hour + ':' + p.minute, h = CFG.hours[wd];
    var open = h && now >= h[0] && now < h[1];
    box.classList.toggle('is-closed', !open);
    if (open) el.textContent = (LANG === 'en' ? 'Open now · until ' : 'Отворено сега · до ') + h[1];
    else {
      var nx = null, d;
      for (d = 0; d < 8 && !nx; d++) { var hh = CFG.hours[(wd + d) % 7]; if (hh && (d > 0 || now < hh[0])) nx = [d, hh[0]]; }
      el.textContent = nx ? (LANG === 'en' ? 'Closed · opens ' + (nx[0] === 0 ? 'today' : nx[0] === 1 ? 'tomorrow' : 'soon') + ' at ' : 'Затворено · отваряме ' + (nx[0] === 0 ? 'днес' : nx[0] === 1 ? 'утре' : 'скоро') + ' в ') + nx[1] : el.textContent;
    }
  }
  getJson('/api/config').then(function (c) {
    CFG = c; state.month = todayMonth(); openNow();
    /* ?s=<id> от страниците за процедури – услугата идва вече избрана */
    var pre = ''; try { pre = new URLSearchParams(location.search).get('s') || ''; } catch (x) {}
    if (pre && svc(pre)) { state.serviceIds = [pre]; loadDays(); }
    renderServices(); render(); if (pre && svc(pre)) paintBar();
  }).catch(function () {
    root.textContent = TXT.e_generic;
  });

  /* активна секция в менюто */
  (function () {
    var links = [].slice.call(document.querySelectorAll('.nav-links a'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    var ind = document.querySelector('.nav-ind');
    function moveInd(a) { if (!ind || !a) return; ind.style.width = a.offsetWidth - 28 + 'px'; ind.style.transform = 'translateX(' + (a.offsetLeft + 14) + 'px)'; ind.classList.add('on'); }
    links.forEach(function (a) { a.addEventListener('mouseenter', function () { moveInd(a); }); });
    var navL = document.querySelector('.nav-links');
    if (navL) navL.addEventListener('mouseleave', function () { moveInd(document.querySelector('.nav-links a[aria-current]')); });
    links.forEach(function (a) { var id = a.getAttribute('href').split('#')[1]; var el = id && document.getElementById(id); if (el) map[id] = a; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        /* секция без точка в менюто (напр. записването) – нищо не е подчертано */
        if (!map[e.target.id]) { if (ind) ind.classList.remove('on'); return; }
        map[e.target.id].setAttribute('aria-current', 'true');
        moveInd(map[e.target.id]);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    if (map.about && !map.why) map.why = map.about; /* „Защо Beauty Bar“ е част от „За нас“ */
    [].forEach.call(document.querySelectorAll('main > section[id], body > section[id]'), function (el) { io.observe(el); });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
    /* най-горе (в героя) нито една секция не е активна – махаме подчертаването */
    var firstTop = function () { return Math.min.apply(null, Object.keys(map).map(function (id) { return document.getElementById(id).getBoundingClientRect().top; })); };
    window.addEventListener('scroll', function () {
      if (firstTop() > window.innerHeight * 0.45) { links.forEach(function (a) { a.removeAttribute('aria-current'); }); if (ind) ind.classList.remove('on'); }
    }, { passive: true });
  })();
})();
