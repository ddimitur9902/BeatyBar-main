(function () {
  'use strict';
  var LANG = document.body.getAttribute('data-lang') === 'en' ? 'en' : 'bg';
  var T = {
    bg: { notFound: 'Часът не е намерен.', cancelled: 'Този час е отменен.', ok: 'Часът е отменен.', btn: 'Отмени часа', confirm: 'Сигурни ли сте, че искате да отмените този час?', err: 'Грешка. Опитайте отново.', policy: 'Отмяна по-малко от 24 часа преди часа може да се счита за използвана процедура.' },
    en: { notFound: 'Appointment not found.', cancelled: 'This appointment is cancelled.', ok: 'Your appointment has been cancelled.', btn: 'Cancel appointment', confirm: 'Are you sure you want to cancel this appointment?', err: 'Error. Please try again.', policy: 'Cancelling less than 24 hours before may count the treatment as used.' },
  }[LANG];
  var root = document.getElementById('cancel-root');
  var token = new URLSearchParams(location.search).get('token') || '';
  function p(text, cls) { var el = document.createElement('p'); el.textContent = text; if (cls) el.className = cls; return el; }
  if (!token) { root.appendChild(p(T.notFound)); return; }
  fetch('/api/cancel?token=' + encodeURIComponent(token) + '&lang=' + LANG).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.booking) { root.appendChild(p(T.notFound)); return; }
    var b = j.booking;
    root.appendChild(p(b.service + ' · ' + b.staff + ' · ' + b.date + ' ' + b.time));
    if (b.status === 'cancelled') { root.appendChild(p(T.cancelled, 'msg msg-ok')); return; }
    root.appendChild(p(T.policy, 'hint'));
    var btn = document.createElement('button');
    btn.className = 'btn'; btn.type = 'button'; btn.textContent = T.btn;
    btn.addEventListener('click', function () {
      if (!window.confirm(T.confirm)) return;
      btn.disabled = true;
      fetch('/api/cancel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token }) })
        .then(function (r) { return r.json(); })
        .then(function (r) { root.textContent = ''; root.appendChild(p(r.ok ? T.ok : T.err, r.ok ? 'msg msg-ok' : 'msg msg-err')); })
        .catch(function () { btn.disabled = false; root.appendChild(p(T.err, 'msg msg-err')); });
    });
    root.appendChild(btn);
  }).catch(function () { root.appendChild(p(T.err, 'msg msg-err')); });
})();
