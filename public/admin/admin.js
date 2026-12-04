(function () {
  'use strict';
  var rows = document.getElementById('rows');
  var from = document.getElementById('from');
  var showc = document.getElementById('showc');
  var empty = document.getElementById('empty');
  from.value = new Date().toISOString().slice(0, 10);

  function td(text) { var c = document.createElement('td'); c.textContent = text; return c; }
  function load() {
    fetch('/api/admin/bookings?from=' + encodeURIComponent(from.value), { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        rows.textContent = '';
        var list = j.bookings.filter(function (b) { return showc.checked || b.status === 'confirmed'; });
        empty.hidden = list.length > 0;
        list.forEach(function (b) {
          var tr = document.createElement('tr');
          if (b.status !== 'confirmed') tr.className = 'cancelled';
          tr.appendChild(td(b.date)); tr.appendChild(td(b.time + '–' + b.end)); tr.appendChild(td(b.service)); tr.appendChild(td(b.staff));
          var c = document.createElement('td');
          c.appendChild(document.createTextNode(b.name));
          c.appendChild(document.createElement('br'));
          var a = document.createElement('a'); a.href = 'tel:' + b.phone.replace(/[^\d+]/g, ''); a.textContent = b.phone; c.appendChild(a);
          c.appendChild(document.createElement('br'));
          var m = document.createElement('a'); m.href = 'mailto:' + b.email; m.textContent = b.email; c.appendChild(m);
          tr.appendChild(c); tr.appendChild(td(b.note || ''));
          var act = document.createElement('td');
          if (b.status === 'confirmed') {
            var btn = document.createElement('button'); btn.className = 'btn btn-small btn-ghost'; btn.type = 'button'; btn.textContent = 'Отмени';
            btn.addEventListener('click', function () {
              if (!confirm('Да се отмени ли часът на ' + b.name + ' (' + b.date + ' ' + b.time + ')?')) return;
              fetch('/api/admin/cancel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id }) }).then(load);
            });
            act.appendChild(btn);
          }
          tr.appendChild(act);
          rows.appendChild(tr);
        });
      })
      .catch(function () { rows.textContent = ''; empty.hidden = false; empty.textContent = 'Грешка при зареждане. Проверете дали е зададена ADMIN_PASSWORD.'; });
  }
  document.getElementById('reload').addEventListener('click', load);
  from.addEventListener('change', load);
  showc.addEventListener('change', load);
  load();
})();
