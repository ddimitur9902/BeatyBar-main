/* Отзиви от Google: оценка, брой и последните отзиви (през /api/reviews).
 * Ако Google не отговори (няма ключ), блокът остава скрит и се виждат само снимките. */
(function () {
  'use strict';
  var box = document.getElementById('g-reviews');
  if (!box || !window.fetch) return;
  var lang = box.getAttribute('data-lang') || 'bg';
  var more = box.getAttribute('data-more');
  var less = box.getAttribute('data-less');
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function stars(n) { var r = Math.round(n); return '★★★★★'.slice(0, r) + '☆☆☆☆☆'.slice(0, 5 - r); }

  fetch('/api/reviews?lang=' + lang).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.rating) return;
    var sum = document.getElementById('g-summary');
    document.querySelector('[data-g="rating"]').textContent = d.rating.toFixed(1).replace('.', lang === 'bg' ? ',' : '.');
    document.querySelector('[data-g="stars"]').textContent = stars(d.rating);
    if (d.count) document.querySelector('[data-g="count"]').textContent = d.count;
    else sum.querySelector('.g-count').hidden = true;
    sum.hidden = false; sum.classList.add('in');
    if (d.url) document.querySelectorAll('[data-g="url"]').forEach(function (a) { a.href = d.url; });
    if (d.write) document.querySelectorAll('[data-g="write"]').forEach(function (a) { a.href = d.write; });

    var list = d.reviews || [];
    if (!list.length) return;
    box.innerHTML = list.map(function (x) {
      var ini = (x.author || '?').trim().charAt(0).toUpperCase();
      var ava = x.photo
        ? '<img src="' + esc(x.photo) + '" alt="" width="40" height="40" loading="lazy" referrerpolicy="no-referrer">'
        : '<span aria-hidden="true">' + esc(ini) + '</span>';
      var long = x.text.length > 220;
      var name = x.link ? '<a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + esc(x.author) + '</a>' : esc(x.author);
      return '<article class="g-rv" role="listitem">' +
        '<span class="g-rv-q" aria-hidden="true">“</span>' +
        '<p class="g-rv-stars" aria-label="' + x.rating + '/5">' + stars(x.rating) + '</p>' +
        '<p class="g-rv-text' + (long ? ' clamp' : '') + '">' + esc(x.text).replace(/\n+/g, '<br>') + '</p>' +
        (long ? '<button type="button" class="g-rv-more">' + esc(more) + '</button>' : '') +
        '<footer><i class="g-ava">' + ava + '</i><span><b>' + name + '</b><small>' + esc(x.when) + '</small></span></footer>' +
        '</article>';
    }).join('');
    box.hidden = false; box.classList.add('in');
    var sub = document.getElementById('g-sub');
    if (sub) { sub.hidden = false; sub.classList.add('in'); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.g-rv-more');
      if (!b) return;
      var t = b.previousElementSibling;
      var open = t.classList.toggle('clamp');
      b.textContent = open ? more : less;
    });
  }).catch(function () { /* без отзиви от Google */ });
})();
