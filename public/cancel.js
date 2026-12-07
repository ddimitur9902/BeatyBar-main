/* Страница „Вашият час“ (линкът от имейла): преместване или отмяна */
(function () {
  'use strict';
  var LANG = document.body.getAttribute('data-lang') === 'en' ? 'en' : 'bg';
  var T = {
    bg: {
      notFound: 'Часът не е намерен. Проверете линка от имейла или ни се обадете.', cancelled: 'Този час вече е отменен.', ok: 'Часът е отменен. Благодарим, че ни уведомихте!',
      btn: 'Отмени часа', confirm: 'Сигурни ли сте, че искате да отмените този час?', err: 'Нещо се обърка. Опитайте отново или ни се обадете.',
      free: 'До часа остават повече от 24 часа – можете безплатно да го преместите или отмените.',
      mid: 'До часа остават по-малко от 24 часа. Ще се радваме, ако ни се обадите, но може да отмените и тук.',
      late: 'До часа остават по-малко от 12 часа. Според правилата ни процедурата може да се счита за използвана, освен при уважителна причина.',
      past: 'Този час вече е минал или започнал и не може да се отмени онлайн.',
      tooLate: 'Часът вече е започнал и не може да се отмени онлайн.',
      call: 'Въпроси? Обадете се на', again: 'Запишете нов час', months: ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'],
      move: 'Премести часа', moveTitle: 'Изберете нов ден и час', moveSame: 'При същия специалист, за същите процедури.',
      day: 'Ден', time: 'Час', noDays: 'Няма свободни дни в следващите седмици. Обадете ни се и ще намерим час.', noSlots: 'В този ден няма свободни часове.',
      moveBtn: 'Премести за', moved: 'Готово! Часът е преместен. Изпратихме ви имейл с новите детайли.',
      moveLate: 'Часът може да се мести онлайн до 24 часа предварително. Моля, обадете ни се.', taken: 'Този час току-що беше зает. Изберете друг.',
      loading: 'Зареждане…', back: 'Назад', moveLateInfo: 'Преместване онлайн е възможно до 24 часа преди часа – обадете ни се, ако искате да го смените.',
    },
    en: {
      notFound: 'Appointment not found. Check the link in your email or call us.', cancelled: 'This appointment is already cancelled.', ok: 'Your appointment has been cancelled. Thank you for letting us know!',
      btn: 'Cancel appointment', confirm: 'Are you sure you want to cancel this appointment?', err: 'Something went wrong. Please try again or call us.',
      free: 'More than 24 hours remain – you can move or cancel it free of charge.',
      mid: 'Less than 24 hours remain. We would appreciate a call, but you can also cancel here.',
      late: 'Less than 12 hours remain. Under our policy the treatment may count as used, unless there is a valid reason.',
      past: 'This appointment has already started or passed and cannot be cancelled online.',
      tooLate: 'The appointment has already started and cannot be cancelled online.',
      call: 'Questions? Call us at', again: 'Book a new appointment', months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      move: 'Move appointment', moveTitle: 'Choose a new day and time', moveSame: 'With the same specialist, for the same treatments.',
      day: 'Day', time: 'Time', noDays: 'No free days in the coming weeks. Call us and we will find a time.', noSlots: 'No free times on this day.',
      moveBtn: 'Move to', moved: 'Done! Your appointment has been moved. We have emailed you the new details.',
      moveLate: 'Appointments can be moved online up to 24 hours in advance. Please call us.', taken: 'This time was just taken. Please choose another.',
      loading: 'Loading…', back: 'Back', moveLateInfo: 'Online changes are possible up to 24 hours before – please call us if you need to change it.',
    },
  }[LANG];
  var PHONE = '+359 894 233 459';
  var root = document.getElementById('cancel-root');
  var token = new URLSearchParams(location.search).get('token') || '';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function msg(text, kind) { return el('p', 'msg msg-' + kind, text); }
  function getJson(u) { return fetch(u).then(function (r) { return r.json(); }); }
  function postJson(u, o) { return fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }); }
  function help() {
    var p = el('p', 'hint');
    p.appendChild(document.createTextNode(T.call + ' '));
    var a = el('a', '', PHONE); a.href = 'tel:' + PHONE.replace(/[^\d+]/g, ''); p.appendChild(a);
    p.appendChild(document.createTextNode(' · '));
    var b = el('a', '', T.again); b.href = (LANG === 'en' ? '/en' : '') + '/#book'; p.appendChild(b);
    return p;
  }
  function fmtDay(date, long) {
    var d = date.split('-').map(Number);
    var wd = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'bg-BG', { weekday: long ? 'long' : 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(d[0], d[1] - 1, d[2])));
    wd = wd.charAt(0).toUpperCase() + wd.slice(1);
    return long ? wd + ', ' + d[2] + ' ' + T.months[d[1] - 1] : wd + ' ' + d[2] + ' ' + T.months[d[1] - 1].slice(0, 3);
  }
  function when(b) { return fmtDay(b.date, true) + ' · ' + b.time; }
  function done(node) { root.textContent = ''; root.appendChild(node); root.appendChild(help()); }
  function card(b) {
    var c = el('div', 'summary appt-card');
    c.appendChild(el('p', 'cancel-when', when(b)));
    c.appendChild(el('p', '', b.service + ' · ' + b.staff + (b.price && b.price !== '—' ? ' · ' + b.price : '')));
    return c;
  }

  if (!token) { done(msg(T.notFound, 'err')); return; }
  var tq = 'token=' + encodeURIComponent(token);

  /* ---------- преместване: дни → часове → потвърждение ---------- */
  function months() {
    var n = new Date(), out = [];
    for (var i = 0; i < 3; i++) { var d = new Date(n.getFullYear(), n.getMonth() + i, 1); out.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')); }
    return out;
  }
  function openMove(b, actions) {
    actions.hidden = true;
    var box = el('div', 'move-box');
    var head = el('div', 'move-head');
    head.appendChild(el('h2', 'h3', T.moveTitle));
    var back = el('button', 'btn btn-ghost btn-small', T.back); back.type = 'button';
    back.addEventListener('click', function () { box.remove(); actions.hidden = false; });
    head.appendChild(back);
    box.appendChild(head);
    box.appendChild(el('p', 'hint', T.moveSame));
    var daysEl = el('div', 'move-days'); daysEl.setAttribute('role', 'group'); daysEl.setAttribute('aria-label', T.day);
    var slotsEl = el('div', 'slots move-slots'); slotsEl.setAttribute('role', 'group'); slotsEl.setAttribute('aria-label', T.time);
    var note = el('div', 'move-note');
    daysEl.appendChild(el('p', 'hint', T.loading));
    box.appendChild(daysEl); box.appendChild(slotsEl); box.appendChild(note);
    root.insertBefore(box, actions.nextSibling);

    var today = new Date(); var todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    Promise.all(months().map(function (m) { return getJson('/api/reschedule?' + tq + '&month=' + m).catch(function () { return {}; }); })).then(function (res) {
      var list = [];
      res.forEach(function (r) { Object.keys(r.days || {}).forEach(function (d) { if (r.days[d] > 0 && d >= todayStr) list.push(d); }); });
      list.sort(); list = list.slice(0, 24);
      daysEl.textContent = '';
      if (!list.length) { daysEl.appendChild(msg(T.noDays, 'err')); return; }
      list.forEach(function (d) {
        var chip = el('button', 'chip move-day' + (d === b.date ? ' is-current' : ''), fmtDay(d, false)); chip.type = 'button';
        chip.setAttribute('aria-pressed', 'false');
        chip.addEventListener('click', function () {
          [].forEach.call(daysEl.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
          chip.setAttribute('aria-pressed', 'true');
          loadSlots(d);
        });
        daysEl.appendChild(chip);
      });
    });

    function loadSlots(d) {
      slotsEl.textContent = ''; note.textContent = '';
      slotsEl.appendChild(el('p', 'hint', T.loading));
      getJson('/api/reschedule?' + tq + '&date=' + d).then(function (r) {
        slotsEl.textContent = '';
        var times = (r.slots || []).filter(function (t) { return !(d === b.date && t === b.time); });
        if (!times.length) { slotsEl.appendChild(el('p', 'hint', T.noSlots)); return; }
        times.forEach(function (t) {
          var s = el('button', 'slot', t); s.type = 'button'; s.setAttribute('aria-pressed', 'false');
          s.addEventListener('click', function () {
            [].forEach.call(slotsEl.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
            s.setAttribute('aria-pressed', 'true');
            confirmBtn(d, t);
          });
          slotsEl.appendChild(s);
        });
      }).catch(function () { slotsEl.textContent = ''; slotsEl.appendChild(msg(T.err, 'err')); });
    }

    function confirmBtn(d, t) {
      note.textContent = '';
      var go = el('button', 'btn', T.moveBtn + ' ' + fmtDay(d, false) + ', ' + t + ' →'); go.type = 'button';
      go.addEventListener('click', function () {
        go.disabled = true;
        postJson('/api/reschedule', { token: token, date: d, time: t }).then(function (r) {
          if (r.ok) { done(card(r.booking)); root.insertBefore(msg(T.moved, 'ok'), root.children[1]); return; }
          go.disabled = false;
          if (r.error === 'slot_taken') { note.appendChild(msg(T.taken, 'err')); loadSlots(d); return; }
          note.textContent = '';
          note.appendChild(msg(r.error === 'too_late' ? T.moveLate : T.err, 'err'));
        }).catch(function () { go.disabled = false; note.appendChild(msg(T.err, 'err')); });
      });
      note.appendChild(go);
    }
  }

  /* ---------- зареждане ---------- */
  getJson('/api/cancel?' + tq + '&lang=' + LANG).then(function (j) {
    if (!j.booking) { done(msg(T.notFound, 'err')); return; }
    var b = j.booking;
    root.appendChild(card(b));
    if (b.status === 'cancelled') { root.appendChild(msg(T.cancelled, 'ok')); root.appendChild(help()); return; }
    var left = typeof b.minutesLeft === 'number' ? b.minutesLeft : 99999;
    if (left <= 0) { root.appendChild(msg(T.past, 'err')); root.appendChild(help()); return; }
    var canMove = left >= 1440;
    root.appendChild(msg(left >= 1440 ? T.free : left >= 720 ? T.mid : T.late, left >= 1440 ? 'ok' : 'err'));
    if (!canMove) root.appendChild(el('p', 'hint', T.moveLateInfo));

    var actions = el('p', 'hero-actions appt-actions');
    if (canMove) {
      var mv = el('button', 'btn', T.move); mv.type = 'button';
      mv.addEventListener('click', function () { openMove(b, actions); });
      actions.appendChild(mv);
    }
    var btn = el('button', canMove ? 'btn btn-ghost' : 'btn', T.btn); btn.type = 'button';
    btn.addEventListener('click', function () {
      if (!window.confirm(T.confirm)) return;
      btn.disabled = true;
      postJson('/api/cancel', { token: token })
        .then(function (r) { done(r.ok ? msg(T.ok, 'ok') : msg(r.error === 'too_late' ? T.tooLate : T.err, 'err')); })
        .catch(function () { btn.disabled = false; root.appendChild(msg(T.err, 'err')); });
    });
    actions.appendChild(btn);
    root.appendChild(actions);
    root.appendChild(help());
  }).catch(function () { done(msg(T.err, 'err')); });
})();
