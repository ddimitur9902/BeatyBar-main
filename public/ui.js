(function () {
  'use strict';

  /* ---------- лайтбокс за отзивите ---------- */
  var dlg = document.getElementById('lightbox');
  var items = Array.prototype.slice.call(document.querySelectorAll('.review, .gal-item'));
  var cur = 0;
  function show(i) {
    cur = (i + items.length) % items.length;
    var img = items[cur].querySelector('img');
    var big = document.getElementById('lb-img');
    big.src = img.getAttribute('src');
    big.alt = img.getAttribute('alt') || '';
    document.getElementById('lb-cap').textContent = img.getAttribute('data-cap') || '';
  }
  if (dlg && items.length && typeof dlg.showModal === 'function') {
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); dlg.showModal(); });
    });
    dlg.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-lb');
      if (a === 'close' || e.target === dlg) dlg.close();
      else if (a === 'prev') show(cur - 1);
      else if (a === 'next') show(cur + 1);
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  /* ---------- мобилна лента „Запиши час“: скрива се, докато формата е на екрана ---------- */
  var sticky = document.getElementById('sticky-cta');
  var book = document.getElementById('book');
  if (sticky && book && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      sticky.classList.toggle('is-hidden', en[0].isIntersecting);
    }, { threshold: 0.15 }).observe(book);
  }

  /* ---------- плавно появяване на секциите ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var els = document.querySelectorAll('.section > *, .contact-grid > *');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.08 });
    document.documentElement.classList.add('reveal-on');
    els.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
})();

/* ---------- мобилно меню ---------- */
(function () {
  var header = document.querySelector('.site-header');
  var btn = document.getElementById('menu-btn');
  if (!header || !btn) return;
  function set(open) { header.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); set(!header.classList.contains('open')); });
  header.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();

/* ---------- хедър със сянка и лек паралакс на снимката ---------- */
(function () {
  var header = document.querySelector('.site-header');
  var photo = document.querySelector('.hero-photo');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tick = false;
  function upd() {
    tick = false;
    var y = window.scrollY || 0;
    // хистерезис: смаляването на хедъра променя височината на страницата,
    // затова праговете за вкл./изкл. са раздалечени (иначе трепери)
    if (header) {
      var on = header.classList.contains('scrolled');
      if (!on && y > 80) header.classList.add('scrolled');
      else if (on && y < 10) header.classList.remove('scrolled');
    }
    if (photo && !reduce && y < 900) photo.style.setProperty('--py', Math.round(y * 0.06) + 'px');
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();


/* ---------- карта (зарежда се след натискане) и „Отворено сега“ ---------- */
(function () {
  var card = document.getElementById('map-card');
  var btn = document.getElementById('map-load');
  if (card && btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = card.getAttribute('data-src');
      f.title = 'Map';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer';
      card.textContent = '';
      card.classList.add('loaded');
      card.appendChild(f);
    });
  }
  var st = document.getElementById('open-status');
  if (!st) return;
  try {
    var hours = JSON.parse(st.getAttribute('data-hours'));
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var get = function (t) { return parts.filter(function (p) { return p.type === t; })[0].value; };
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var d = days[get('weekday')];
    var now = parseInt(get('hour'), 10) % 24 * 60 + parseInt(get('minute'), 10);
    var toMin = function (x) { return parseInt(x.slice(0, 2), 10) * 60 + parseInt(x.slice(3), 10); };
    var h = hours[d];
    var open = h && now >= toMin(h[0]) && now < toMin(h[1]);
    st.textContent = open ? st.getAttribute('data-open') + ' · ' + st.getAttribute('data-until') + ' ' + h[1] : st.getAttribute('data-closed');
    st.classList.toggle('is-open', !!open);
    st.hidden = false;
  } catch (e) { /* без статус */ }
})();
