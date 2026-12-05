/* Hero: показва реалния следващ свободен час (за първата услуга от каталога) */
(function () {
  'use strict';
  var card = document.getElementById('next-slot');
  if (!card || !window.fetch) return;
  var en = card.getAttribute('data-lang') === 'en';
  var T = en ? { today: 'Today', tomorrow: 'Tomorrow', loc: 'en-GB' } : { today: 'Днес', tomorrow: 'Утре', loc: 'bg-BG' };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function j(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  var now = new Date();
  var months = [ymd(now).slice(0, 7), ymd(new Date(now.getFullYear(), now.getMonth() + 1, 1)).slice(0, 7)];
  j('/api/config').then(function (c) {
    var sid = c.services[0].id;
    function tryMonth(i) {
      if (i >= months.length) throw 0;
      return j('/api/days?services=' + sid + '&staff=any&month=' + months[i]).then(function (r) {
        var d = Object.keys(r.days || {}).sort().filter(function (k) { return r.days[k]; })[0];
        return d || tryMonth(i + 1);
      });
    }
    return tryMonth(0).then(function (date) {
      return j('/api/availability?services=' + sid + '&date=' + date + '&staff=any').then(function (r) {
        if (!r.slots || !r.slots.length) throw 0;
        var t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        var p = date.split('-').map(Number);
        var label = date === ymd(now) ? T.today : date === ymd(t) ? T.tomorrow
          : new Intl.DateTimeFormat(T.loc, { weekday: 'short', day: 'numeric', month: 'long' }).format(new Date(p[0], p[1] - 1, p[2]));
        document.getElementById('ns-when').textContent = label + ' · ' + r.slots[0].time;
        card.hidden = false;
        requestAnimationFrame(function () { card.classList.add('in'); });
      });
    });
  }).catch(function () { /* без карта, ако API не отговаря */ });
})();
