(function () {
  'use strict';
  var LANG = document.body.getAttribute('data-lang') === 'en' ? 'en' : 'bg';
  var T = {
    bg: {
      notFound: 'Часът не е намерен. Проверете линка от имейла или ни се обадете.', cancelled: 'Този час вече е отменен.', ok: 'Часът е отменен. Благодарим, че ни уведомихте!',
      btn: 'Да, отмени часа', confirm: 'Сигурни ли сте, че искате да отмените този час?', err: 'Нещо се обърка. Опитайте отново или ни се обадете.',
      free: 'Безплатна отмяна – до часа остават повече от 24 часа.',
      mid: 'До часа остават по-малко от 24 часа. Ще се радваме, ако ни се обадите, но може да отмените и тук.',
      late: 'До часа остават по-малко от 12 часа. Според правилата ни процедурата може да се счита за използвана, освен при уважителна причина.',
      past: 'Този час вече е минал или започнал и не може да се отмени онлайн.',
      tooLate: 'Часът вече е започнал и не може да се отмени онлайн.',
      call: 'Въпроси? Обадете се на', again: 'Запишете нов час', months: ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'],
    },
    en: {
      notFound: 'Appointment not found. Check the link in your email or call us.', cancelled: 'This appointment is already cancelled.', ok: 'Your appointment has been cancelled. Thank you for letting us know!',
      btn: 'Yes, cancel it', confirm: 'Are you sure you want to cancel this appointment?', err: 'Something went wrong. Please try again or call us.',
      free: 'Free cancellation – more than 24 hours before the appointment.',
      mid: 'Less than 24 hours remain. We would appreciate a call, but you can also cancel here.',
      late: 'Less than 12 hours remain. Under our policy the treatment may count as used, unless there is a valid reason.',
      past: 'This appointment has already started or passed and cannot be cancelled online.',
      tooLate: 'The appointment has already started and cannot be cancelled online.',
      call: 'Questions? Call us at', again: 'Book a new appointment', months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    },
  }[LANG];
  var PHONE = '+359 894 233 459';
  var root = document.getElementById('cancel-root');
  var token = new URLSearchParams(location.search).get('token') || '';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function msg(text, kind) { return el('p', 'msg msg-' + kind, text); }
  function help() {
    var p = el('p', 'hint');
    p.appendChild(document.createTextNode(T.call + ' '));
    var a = el('a', '', PHONE); a.href = 'tel:' + PHONE.replace(/[^\d+]/g, ''); p.appendChild(a);
    p.appendChild(document.createTextNode(' · '));
    var b = el('a', '', T.again); b.href = (LANG === 'en' ? '/en' : '') + '/#book'; p.appendChild(b);
    return p;
  }
  function when(b) {
    var d = b.date.split('-').map(Number);
    var wd = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'bg-BG', { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(d[0], d[1] - 1, d[2])));
    return wd.charAt(0).toUpperCase() + wd.slice(1) + ', ' + d[2] + ' ' + T.months[d[1] - 1] + ' · ' + b.time;
  }
  function done(node) { root.textContent = ''; root.appendChild(node); root.appendChild(help()); }
  if (!token) { done(msg(T.notFound, 'err')); return; }
  fetch('/api/cancel?token=' + encodeURIComponent(token) + '&lang=' + LANG).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.booking) { done(msg(T.notFound, 'err')); return; }
    var b = j.booking;
    var card = el('div', 'summary');
    card.appendChild(el('p', 'cancel-when', when(b)));
    card.appendChild(el('p', '', b.service + ' · ' + b.staff + (b.price && b.price !== '—' ? ' · ' + b.price : '')));
    root.appendChild(card);
    if (b.status === 'cancelled') { root.appendChild(msg(T.cancelled, 'ok')); root.appendChild(help()); return; }
    var left = typeof b.minutesLeft === 'number' ? b.minutesLeft : 99999;
    if (left <= 0) { root.appendChild(msg(T.past, 'err')); root.appendChild(help()); return; }
    root.appendChild(msg(left >= 1440 ? T.free : left >= 720 ? T.mid : T.late, left >= 1440 ? 'ok' : 'err'));
    var btn = el('button', 'btn', T.btn); btn.type = 'button';
    btn.addEventListener('click', function () {
      if (!window.confirm(T.confirm)) return;
      btn.disabled = true;
      fetch('/api/cancel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token }) })
        .then(function (r) { return r.json(); })
        .then(function (r) { done(r.ok ? msg(T.ok, 'ok') : msg(r.error === 'too_late' ? T.tooLate : T.err, 'err')); })
        .catch(function () { btn.disabled = false; root.appendChild(msg(T.err, 'err')); });
    });
    root.appendChild(btn);
    root.appendChild(help());
  }).catch(function () { done(msg(T.err, 'err')); });
})();
