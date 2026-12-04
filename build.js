'use strict';
/**
 * Генерира статичните страници на двата езика:
 *   public/index.html, public/privacy.html, public/cancel.html        (български)
 *   public/en/index.html, public/en/privacy.html, public/en/cancel.html (английски)
 * Стартиране: node build.js
 * Всички текстове са в обекта D по-долу – оттук се редактира съдържанието.
 */
const fs = require('fs');
const path = require('path');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const S = config.salon;

const D = {
  bg: {
    lang: 'bg', htmlLang: 'bg', other: '/en/', otherLabel: 'EN', prefix: '',
    title: 'Beauty Bar Varna – салон за красота във Варна',
    desc: 'Козметични процедури за лице и тяло, мигли и вежди, HIFU, LPG и лазерна епилация във Варна. Запишете час онлайн.',
    nav: { services: 'Услуги и цени', book: 'Запиши час', about: 'За нас', contact: 'Контакти' },
    heroKicker: 'Салон за красота · Варна',
    heroTitle: 'Грижа за лицето и тялото, която виждате.',
    heroText: 'Съвременна апаратура, висококачествени продукти и индивидуален подход. Запишете час онлайн – изберете услуга, специалист, ден и час.',
    heroCta: 'Запиши час онлайн',
    heroCta2: 'Вижте цените',
    promoTitle: 'Безплатна консултация и тестова процедура',
    promoText: 'Запишете се за безплатна консултация и безплатна тестова процедура.',
    servicesTitle: 'Услуги и цени',
    servicesLead: 'Цените са в евро. Натиснете „Запиши“ до избраната процедура.',
    perMin: 'мин.',
    bookBtn: 'Запиши',
    free: 'Безплатно',
    notes: [
      'Пакетите се използват в рамките на 6 месеца, а промоционалните пакети – в рамките на 3 месеца.',
      'Процедура, отменена до 24 часа преди часа, не се счита за използвана.',
      'Процедура, отменена в рамките на 12 часа без основателна причина, се счита за използвана.',
    ],
    bookTitle: 'Запиши час онлайн',
    bookLead: 'Четири кратки стъпки. Ще получите потвърждение по имейл.',
    about: 'За нас',
    aboutText: 'Не пестим средства и енергия, като инвестираме във висококачествена апаратура, консумативи и обучения. Екипът на Beauty Bar Varna ще ви консултира и ще подбере процедурата според нуждите на кожата и тялото ви.',
    contactTitle: 'Контакти',
    address: 'Адрес', phone: 'Телефон', email: 'Имейл', hours: 'Работно време',
    days: { weekdays: 'Пон – Пет', sat: 'Събота', sun: 'Неделя' }, closed: 'почивен ден',
    follow: 'Последвайте ни',
    footerRights: 'Всички права запазени.',
    privacy: 'Политика за поверителност',
    skip: 'Към съдържанието',
    privacyTitle: 'Политика за поверителност',
    privacyBody: [
      ['Кой обработва данните ви', `Администратор на личните данни е ${S.name}, ${S.address.bg}, имейл: ${S.email}.`],
      ['Какви данни събираме', 'При запазване на час събираме име, телефон, имейл, избраната услуга, дата и час, както и по желание бележка от вас.'],
      ['Защо ги ползваме', 'Единствено за да потвърдим, организираме и – при нужда – променим или отменим вашия час, и за да се свържем с вас във връзка с него.'],
      ['Колко време ги пазим', 'Данните за записването се пазят толкова, колкото е необходимо за обслужването ви и за изпълнение на законови задължения.'],
      ['Вашите права', `Имате право да поискате достъп, поправка или изтриване на данните си, както и да подадете жалба до Комисията за защита на личните данни. Пишете ни на ${S.email}.`],
      ['Бисквитки', 'Сайтът не използва бисквитки за проследяване и реклама.'],
    ],
    privacyDraft: 'ЧЕРНОВА – текстът трябва да бъде прегледан и одобрен от салона преди публикуване.',
    cancelTitle: 'Отмяна на час',
    back: 'Към началото',
  },
  en: {
    lang: 'en', htmlLang: 'en', other: '/', otherLabel: 'БГ', prefix: '/en',
    title: 'Beauty Bar Varna – beauty salon in Varna, Bulgaria',
    desc: 'Facial and body treatments, lashes and brows, HIFU, LPG and laser hair removal in Varna. Book your appointment online.',
    nav: { services: 'Services & prices', book: 'Book now', about: 'About', contact: 'Contact' },
    heroKicker: 'Beauty salon · Varna',
    heroTitle: 'Face and body care you can see.',
    heroText: 'Modern equipment, high-quality products and a personal approach. Book online – choose the service, specialist, day and time.',
    heroCta: 'Book online',
    heroCta2: 'See prices',
    promoTitle: 'Free consultation and test treatment',
    promoText: 'Book a free consultation and a free test treatment.',
    servicesTitle: 'Services & prices',
    servicesLead: 'Prices are in euros. Press “Book” next to the treatment you want.',
    perMin: 'min',
    bookBtn: 'Book',
    free: 'Free',
    notes: [
      'Packages must be used within 6 months; promotional packages within 3 months.',
      'A treatment cancelled up to 24 hours before the appointment is not counted as used.',
      'A treatment cancelled within 12 hours without a valid reason is counted as used.',
    ],
    bookTitle: 'Book online',
    bookLead: 'Four short steps. You will receive a confirmation by email.',
    about: 'About us',
    aboutText: 'We spare no money or energy, investing in high-quality equipment, consumables and training. The Beauty Bar Varna team will advise you and choose the treatment that fits the needs of your skin and body.',
    contactTitle: 'Contact',
    address: 'Address', phone: 'Phone', email: 'Email', hours: 'Opening hours',
    days: { weekdays: 'Mon – Fri', sat: 'Saturday', sun: 'Sunday' }, closed: 'closed',
    follow: 'Follow us',
    footerRights: 'All rights reserved.',
    privacy: 'Privacy policy',
    skip: 'Skip to content',
    privacyTitle: 'Privacy policy',
    privacyBody: [
      ['Who processes your data', `The data controller is ${S.name}, ${S.address.en}, email: ${S.email}.`],
      ['What data we collect', 'When you book we collect your name, phone, email, the chosen service, date and time, and an optional note from you.'],
      ['Why we use it', 'Only to confirm, organise and, if needed, change or cancel your appointment, and to contact you about it.'],
      ['How long we keep it', 'Booking data is kept as long as needed to serve you and to meet legal obligations.'],
      ['Your rights', `You may request access to, correction or deletion of your data, and lodge a complaint with the Bulgarian Commission for Personal Data Protection. Write to us at ${S.email}.`],
      ['Cookies', 'This site does not use tracking or advertising cookies.'],
    ],
    privacyDraft: 'DRAFT – this text must be reviewed and approved by the salon before publishing.',
    cancelTitle: 'Cancel appointment',
    back: 'Back to home',
  },
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* допълнителни текстове (отзиви, социални мрежи, лайтбокс) */
const X = {
  bg: {
    nav: { reviews: 'Отзиви' },
    freeBadge: 'Безплатно',
    reviewsTitle: 'Какво казват клиентите ни',
    reviewsLead: 'Истински съобщения, отзиви и картички от клиентите ни. Натиснете, за да ги прочетете.',
    reviewsHint: 'Натиснете за увеличение',
    reviews: [
      { cap: '', alt: 'Съобщение от клиент: „Исках само да ви благодаря. Резултатът от процедурата надмина очакванията ми, а вниманието и усмивката, с които посрещате всеки прекрачил прага на студиото ви са безценни.“' },
      { cap: '', alt: 'Отзив с пет звезди: салонът е малък, но чист и уютен, служителките са лъчезарни, внимателни и професионалисти, които обясняват всичко. Препоръчва екипа.' },
      { cap: '', alt: 'Съобщение от клиент: благодарност за прекрасното отношение на Злати и Дани и за резултата след серия процедури и една HIFU процедура – целулитът е почти изчезнал.' },
      { cap: '', alt: 'Ръкописна картичка от клиент с поздрав за петия рожден ден на салона и благодарности към екипа.' },
    ],
    social: 'Социални мрежи', messenger: 'Пишете ни в Messenger', call: 'Обадете се', close: 'Затвори', prev: 'Предишна', next: 'Следваща',
    stickyBook: 'Запиши час', menu: 'Меню', mapShow: 'Покажи картата', mapNote: 'Зареждането на картата ползва OpenStreetMap.', directions: 'Упътвания', openNow: 'Отворено сега', closedNow: 'Затворено', until: 'до', opensAt: 'отваря', galleryTitle: 'Салонът отвътре', galleryLead: 'Малко уют и атмосфера от Beauty Bar Varna.', mapTitle: 'Как да ни намерите',
  },
  en: {
    nav: { reviews: 'Reviews' },
    freeBadge: 'Free',
    reviewsTitle: 'What our clients say',
    reviewsLead: 'Real messages, reviews and cards from our clients. Tap to read them.',
    reviewsHint: 'Tap to enlarge',
    reviews: [
      { cap: '', alt: 'Client message (in Bulgarian): “I just wanted to thank you. The result of the treatment exceeded my expectations, and the attention and smile with which you welcome everyone are priceless.”' },
      { cap: '', alt: 'Five-star review (in Bulgarian): the salon is small but clean and cosy, the staff are radiant, attentive professionals who explain everything. Recommends the team.' },
      { cap: '', alt: 'Client message (in Bulgarian): thanks for the wonderful attitude of Zlati and Dani and for the result after a series of treatments and one HIFU session – cellulite has almost disappeared.' },
      { cap: '', alt: 'Handwritten card from a client with birthday wishes for the salon’s 5th anniversary and thanks to the team.' },
    ],
    social: 'Social media', messenger: 'Message us on Messenger', call: 'Call us', close: 'Close', prev: 'Previous', next: 'Next',
    stickyBook: 'Book now', menu: 'Menu', mapShow: 'Show the map', mapNote: 'Loading the map uses OpenStreetMap.', directions: 'Get directions', openNow: 'Open now', closedNow: 'Closed', until: 'until', opensAt: 'opens', galleryTitle: 'Inside the salon', galleryLead: 'A little comfort and atmosphere from Beauty Bar Varna.', mapTitle: 'How to find us',
  },
};
for (const k of ['bg', 'en']) Object.assign(D[k], X[k], { nav: Object.assign({}, D[k].nav, X[k].nav) });

const ICONS = {
  instagram: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z"/></svg>',
  messenger: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2.5C6.7 2.5 2.5 6.5 2.5 11.5c0 2.8 1.3 5.2 3.4 6.9V22l3.3-1.8c.9.2 1.8.4 2.8.4 5.3 0 9.5-4 9.5-9.1S17.3 2.5 12 2.5zm1 12.2-2.4-2.6-4.7 2.6 5.2-5.5 2.5 2.6 4.6-2.6-5.2 5.5z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z"/></svg>',
};
function socialLinks(L, cls) {
  return `<div class="social ${cls || ''}" role="group" aria-label="${esc(L.social)}">
    <a href="${esc(S.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.instagram}<span>Instagram</span></a>
    <a href="${esc(S.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${ICONS.facebook}<span>Facebook</span></a>
    <a href="${esc(S.messenger)}" target="_blank" rel="noopener" aria-label="Messenger">${ICONS.messenger}<span>Messenger</span></a>
  </div>`;
}

function hoursBlock(L) {
  const h = config.hours;
  const fmt = (v) => (v ? `${v[0]} – ${v[1]}` : L.closed);
  const same = ['1', '2', '3', '4', '5'].every((d) => JSON.stringify(h[d]) === JSON.stringify(h['1']));
  const rows = same
    ? [[L.days.weekdays, fmt(h['1'])]]
    : ['1', '2', '3', '4', '5'].map((d, i) => [(L.lang === 'bg' ? ['Пон', 'Вт', 'Ср', 'Четв', 'Пет'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])[i], fmt(h[d])]);
  rows.push([L.days.sat, fmt(h['6'])], [L.days.sun, fmt(h['0'])]);
  return rows.map(([d, t]) => `<div class="hours-row"><span>${esc(d)}</span><span>${esc(t)}</span></div>`).join('');
}

/** добавя ?v=хеш към css/js, за да не се държат старите версии в кеша на браузъра */
function ver(p) {
  try { return p + '?v=' + require('crypto').createHash('md5').update(fs.readFileSync(path.join(__dirname, 'public', p))).digest('hex').slice(0, 8); } catch (e) { return p; }
}

function layout(L, inner, { page, scripts = [], extraHead = '' }) {
  const p = L.prefix;
  const alt = page === 'index' ? L.other : `${L.other}${page}.html`.replace('//', '/');
  const selfPath = page === 'index' ? `${p}/` : `${p}/${page}.html`;
  return `<!doctype html>
<html lang="${L.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#d9a7ae">
<title>${esc(page === 'index' ? L.title : (page === 'privacy' ? L.privacyTitle : L.cancelTitle) + ' – Beauty Bar Varna')}</title>
<meta name="description" content="${esc(L.desc)}">
${page === 'index' ? '' : '<meta name="robots" content="noindex">'}
<link rel="alternate" hreflang="bg" href="${L.lang === 'bg' ? selfPath : alt}">
<link rel="alternate" hreflang="en" href="${L.lang === 'en' ? selfPath : alt}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${ver('/style.css')}">
<link rel="stylesheet" href="${ver('/extra.css')}">
${extraHead}
</head>
<body>
<a class="skip" href="#main">${esc(L.skip)}</a>
<header class="site-header">
  <a class="brand" href="${p}/"><img class="brand-logo" src="/img/logo.png" alt="" width="46" height="46"><span>Beauty Bar <em>Varna</em></span></a>
  <nav class="nav" id="nav" aria-label="Main">
    <a href="${p}/#services">${esc(L.nav.services)}</a>
    <a href="${p}/#reviews">${esc(L.nav.reviews)}</a>
    <a href="${p}/#about">${esc(L.nav.about)}</a>
    <a href="${p}/#contact">${esc(L.nav.contact)}</a>
    <a class="btn btn-small" href="${p}/#book">${esc(L.nav.book)}</a>
  </nav>
  <div class="header-actions">
    <a class="lang" href="${alt}" hreflang="${L.other === '/' ? 'bg' : 'en'}" aria-label="${L.lang === 'bg' ? 'English version' : 'Българска версия'}">${L.otherLabel}</a>
    <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="${esc(L.menu)}"><span class="menu-label">${esc(L.menu)}</span><i class="menu-dots" aria-hidden="true"></i></button>
  </div>
</header>
<main id="main">
${inner}
</main>
<footer class="site-footer">
  ${socialLinks(L, 'social-footer')}
  <p>© ${new Date().getFullYear()} ${esc(S.name)}. ${esc(L.footerRights)}</p>
  <p><a href="${p}/privacy.html">${esc(L.privacy)}</a></p>
</footer>
${page === 'index' ? `<div class="sticky-cta" id="sticky-cta">
  <a class="btn" href="${p}/#book">${esc(L.stickyBook)}</a>
  <a class="icon-btn" href="tel:${esc(S.phone.replace(/\s/g, ''))}" aria-label="${esc(L.call)}">${ICONS.phone}</a>
  <a class="icon-btn" href="${esc(S.messenger)}" target="_blank" rel="noopener" aria-label="${esc(L.messenger)}">${ICONS.messenger}</a>
</div>
<dialog id="lightbox" class="lightbox" aria-label="${esc(L.reviewsTitle)}">
  <button type="button" class="lb-close" data-lb="close" aria-label="${esc(L.close)}">×</button>
  <button type="button" class="lb-nav lb-prev" data-lb="prev" aria-label="${esc(L.prev)}">‹</button>
  <img id="lb-img" alt="">
  <button type="button" class="lb-nav lb-next" data-lb="next" aria-label="${esc(L.next)}">›</button>
  <p id="lb-cap" class="lb-cap"></p>
</dialog>` : ''}
${scripts.map((s) => `<script src="${ver(s)}"></script>`).join('\n')}
</body>
</html>
`;
}

const MQ_ICONS = {
  face: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4c-5 0-8 3.6-8 8.5 0 6.6 3.4 11.5 8 15.5 4.6-4 8-8.900 8-15.500C24 7.600 21 4 16 4z"/><path d="M11.500 13h2M18.500 13h2M13.500 20c1.600 1.300 3.400 1.300 5 0"/></svg>',
  lash: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18c4.500-6 9-8.500 13-8.500S24.500 12 29 18c-4.500 5-9 7-13 7S7.500 23 3 18z"/><circle cx="16" cy="17.500" r="3.500"/><path d="M16 3v4M8 6l1.800 3M24 6l-1.800 3"/></svg>',
  hifu: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21c4-5 8-5 12 0s8 5 12 0"/><path d="M4 14c4-5 8-5 12 0s8 5 12 0"/><path d="M16 4v4M13 6l3-3 3 3"/></svg>',
  body: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3c-4 5-8 8-8 14a8 8 0 0016 0c0-6-4-9-8-14z"/><path d="M16 12v14M16 18l-4-3M16 21l4-3"/></svg>',
  laser: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3l2.600 7.400L26 13l-7.400 2.600L16 23l-2.600-7.400L6 13l7.400-2.600z"/><path d="M25 21l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z"/></svg>',
};
const MQ = {
  bg: {
    big: [['face', 'Лице'], ['lash', 'Мигли и вежди'], ['hifu', 'HIFU лифтинг'], ['body', 'Тяло'], ['laser', 'Лазерна епилация']],
    small: ['Почистване на лице', 'Карбонов пилинг', 'Хидратираща терапия', 'Lash Lift', 'Мигли 2D / 3D', 'Оформяне на вежди', '5D HIFU', 'LPG Cellu M6', 'Lipospheres', 'Анализ с Tanita', 'Лазерна епилация'],
  },
  en: {
    big: [['face', 'Face'], ['lash', 'Lashes & brows'], ['hifu', 'HIFU lifting'], ['body', 'Body'], ['laser', 'Laser hair removal']],
    small: ['Facial cleansing', 'Carbon peel', 'Hydrating therapy', 'Lash Lift', '2D / 3D lashes', 'Brow shaping', '5D HIFU', 'LPG Cellu M6', 'Lipospheres', 'Tanita analysis', 'Laser hair removal'],
  },
};
function marquee(L) {
  const m = MQ[L.lang];
  const row = (items, cls) => '<div class="mq-row ' + cls + '"><div class="mq-track">' + [0, 1].map(() => '<span class="mq-set">' + items + '</span>').join('') + '</div></div>';
  const big = m.big.map((x) => '<span class="mq-big">' + MQ_ICONS[x[0]] + '<b>' + esc(x[1]) + '</b></span><i class="mq-dot"></i>').join('');
  const small = m.small.map((t) => '<span class="mq-small">' + esc(t) + '</span><i class="mq-star">✦</i>').join('');
  return '<div class="mq" aria-hidden="true">' + row(big, 'mq-a') + row(small, 'mq-b') + '</div>';
}

/** Галерия: показва се само ако в public/img/gallery има снимки */
function galleryHtml(L) {
  let files = [];
  try { files = fs.readdirSync(path.join(__dirname, 'public', 'img', 'gallery')).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort(); } catch (e) { /* няма папка */ }
  if (!files.length) return '';
  return `
<section class="section" id="gallery">
  <h2>${esc(L.galleryTitle)}</h2>
  <p class="section-lead">${esc(L.galleryLead)}</p>
  <ul class="gallery" role="list">${files.map((f, i) => `<li><button type="button" class="gal-item" aria-label="${esc(L.reviewsHint)} (${i + 1}/${files.length})"><img src="/img/gallery/${esc(f)}" alt="" loading="lazy" decoding="async" data-cap=""></button></li>`).join('')}</ul>
</section>`;
}

function indexPage(L) {
  const p = L.prefix;
  return layout(L, `
<section class="hero">
  <span class="blob b1" aria-hidden="true"></span><span class="blob b2" aria-hidden="true"></span>
  <div class="hero-grid">
    <div class="hero-inner">
      <p class="kicker">${esc(L.heroKicker)}</p>
      <h1>${esc(L.heroTitle)}</h1>
      <p class="lead">${esc(L.heroText)}</p>
      <div class="hero-actions">
        <a class="btn" href="#book">${esc(L.heroCta)}</a>
        <a class="btn btn-ghost" href="#services">${esc(L.heroCta2)}</a>
      </div>
      ${socialLinks(L, 'social-hero')}
    </div>
    <img class="hero-photo" src="/img/hero.png" alt="" width="1680" height="1067" fetchpriority="high">
  </div>
</section>
${marquee(L)}
<section class="promo"><span class="promo-badge">${esc(L.freeBadge)}</span><strong>${esc(L.promoTitle)}</strong><span>${esc(L.promoText)}</span></section>

<section class="section" id="services">
  <h2>${esc(L.servicesTitle)}</h2>
  <p class="section-lead">${esc(L.servicesLead)}</p>
  <div id="services-root" class="services-root" aria-live="polite"></div>
  <ul class="notes">${L.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
</section>

<section class="section" id="reviews">
  <h2>${esc(L.reviewsTitle)}</h2>
  <p class="stars" aria-hidden="true">★★★★★</p>
  <p class="section-lead">${esc(L.reviewsLead)}</p>
  <ul class="reviews" role="list">
    ${L.reviews.map((r, i) => `<li><button type="button" class="review" data-index="${i}" aria-label="${esc(L.reviewsHint)} (${i + 1}/${L.reviews.length})" style="--r:${[-2.2, 1.6, -1.2, 2.4][i % 4]}deg">
      <img src="/img/review-${i + 1}.jpg" alt="${esc(r.alt)}" loading="lazy" decoding="async" data-cap="${esc(r.cap)}"></button></li>`).join('')}
  </ul>
</section>

<section class="section section-tint" id="book">
  <h2>${esc(L.bookTitle)}</h2>
  <p class="section-lead">${esc(L.bookLead)}</p>
  <div id="booking-root" class="booking"></div>
  <noscript><p>JavaScript is required for online booking. ${esc(S.phone)}</p></noscript>
</section>

<section class="section" id="about">
  <div class="about-grid">
    <div><h2>${esc(L.about)}</h2><p class="about-text">${esc(L.aboutText)}</p></div>
    <img class="about-photo" src="/img/lashes.png" alt="" width="1680" height="736" loading="lazy" decoding="async">
  </div>
</section>

<section class="section section-tint" id="contact">
  <h2>${esc(L.contactTitle)}</h2>
  <div class="contact-grid">
    <div>
      <dl class="contact-list">
        <dt>${esc(L.address)}</dt><dd>${esc(S.address[L.lang])}</dd>
        <dt>${esc(L.phone)}</dt><dd><a href="tel:${esc(S.phone.replace(/\s/g, ''))}">${esc(S.phone)}</a></dd>
        <dt>${esc(L.email)}</dt><dd><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></dd>
      </dl>
      <p class="follow">${esc(L.follow)}</p>
      ${socialLinks(L, 'social-contact')}
    </div>
    <div class="hours"><h3>${esc(L.hours)}</h3>${hoursBlock(L)}<p class="open-status" id="open-status" data-hours="${esc(JSON.stringify(Object.fromEntries(Object.entries(config.hours).filter(([k]) => k !== '_note'))))}" data-open="${esc(L.openNow)}" data-closed="${esc(L.closedNow)}" data-until="${esc(L.until)}" data-opens="${esc(L.opensAt)}" hidden></p></div>
  </div>
  <div class="map-card" id="map-card" data-src="https://www.openstreetmap.org/export/embed.html?bbox=27.9126%2C43.2012%2C27.9206%2C43.2062&amp;layer=mapnik&amp;marker=43.2037830%2C27.9166233">
    <div class="map-ph">
      <span class="map-pin" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.500A2.500 2.500 0 1112 6.500a2.500 2.500 0 010 5z"/></svg></span>
      <strong>${esc(L.mapTitle)}</strong>
      <span>${esc(S.address[L.lang])}</span>
      <button type="button" class="btn" id="map-load">${esc(L.mapShow)}</button>
      <small>${esc(L.mapNote)}</small>
    </div>
  </div>
  <p class="map-actions"><a class="btn btn-ghost" href="https://www.google.com/maps/dir/?api=1&amp;destination=43.2037830,27.9166233" target="_blank" rel="noopener">${esc(L.directions)}</a></p>
</section>${galleryHtml(L)}
`, { page: 'index', scripts: ['/app.js', '/ui.js'], extraHead: `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BeautySalon', name: S.name, telephone: S.phone, email: S.email,
    address: { '@type': 'PostalAddress', streetAddress: L.lang === 'bg' ? 'ул. Воден 19' : '19 Voden St.', addressLocality: L.lang === 'bg' ? 'Варна' : 'Varna', addressCountry: 'BG' },
    sameAs: [S.facebook, S.instagram],
  }).replace(/</g, '\\u003c')}</script>` }).replace('<body>', `<body data-lang="${L.lang}">`);
}

function privacyPage(L) {
  return layout(L, `
<section class="section narrow">
  <h1 class="page-title">${esc(L.privacyTitle)}</h1>
  <p class="draft">${esc(L.privacyDraft)}</p>
  ${L.privacyBody.map(([h, t]) => `<h2 class="h3">${esc(h)}</h2><p>${esc(t)}</p>`).join('\n')}
  <p><a href="${L.prefix}/">${esc(L.back)}</a></p>
</section>`, { page: 'privacy' });
}

function cancelPage(L) {
  return layout(L, `
<section class="section narrow">
  <h1 class="page-title">${esc(L.cancelTitle)}</h1>
  <div id="cancel-root" aria-live="polite"></div>
  <p><a href="${L.prefix}/">${esc(L.back)}</a></p>
</section>`, { page: 'cancel', scripts: ['/cancel.js'] }).replace('<body>', `<body data-lang="${L.lang}">`);
}

for (const L of [D.bg, D.en]) {
  const dir = path.join(__dirname, 'public', L.prefix.replace(/^\//, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), indexPage(L));
  fs.writeFileSync(path.join(dir, 'privacy.html'), privacyPage(L));
  fs.writeFileSync(path.join(dir, 'cancel.html'), cancelPage(L));
}
console.log('Страниците са генерирани в ./public');
