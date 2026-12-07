'use strict';
/**
 * Генерира статичните страници на двата езика:
 *   public/index.html, public/privacy.html, public/cancel.html        (български)
 *   public/en/index.html, public/en/privacy.html, public/en/cancel.html (английски)
 * Стартиране: node build.js
 *   + страници за процедури (procedures/*.html), faq.html, vouchers.html, 404.html, robots.txt, sitemap.xml
 * Стартиране: node build.js
 * Всички текстове са в обекта D по-долу – оттук се редактира съдържанието.
 * Текстовете за процедурите, въпросите, ваучерите и „Първо посещение“ са в content.js.
 */
const fs = require('fs');
const path = require('path');
const ICON = require('./public/icons.js').svg;
const { PROCEDURES, FAQ, VOUCHERS, FIRST_VISIT } = require('./content.js');
const CATALOG = JSON.parse(fs.readFileSync(path.join(__dirname, 'services.json'), 'utf8'));
const WHY_ICONS = ['welcome', 'tech', 'honest', 'hygiene'];

const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const S = config.salon;
/** публичен адрес на сайта – за картинката при споделяне (SITE_URL=https://... node build.js) */
const SITE = (process.env.SITE_URL || 'https://beatybar-main.ddimitur9952.workers.dev').replace(/\/+$/, '');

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
      ['Колко време ги пазим', 'Името, телефонът, имейлът и бележката към записването се изтриват автоматично 12 месеца след датата на часа. Остава само анонимен запис за услугата и датата.'],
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
      ['How long we keep it', 'Your name, phone, email and note are deleted automatically 12 months after the appointment date. Only an anonymous record of the service and date remains.'],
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
      { cap: '', alt: 'Съобщение от клиент: благодарност за прекрасното отношение на Злати и Диди и за резултата след серия процедури и една HIFU процедура – целулитът е почти изчезнал.' },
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
      { cap: '', alt: 'Client message (in Bulgarian): thanks for the wonderful attitude of Zlati and Didi and for the result after a series of treatments and one HIFU session – cellulite has almost disappeared.' },
      { cap: '', alt: 'Handwritten card from a client with birthday wishes for the salon’s 5th anniversary and thanks to the team.' },
    ],
    social: 'Social media', messenger: 'Message us on Messenger', call: 'Call us', close: 'Close', prev: 'Previous', next: 'Next',
    stickyBook: 'Book now', menu: 'Menu', mapShow: 'Show the map', mapNote: 'Loading the map uses OpenStreetMap.', directions: 'Get directions', openNow: 'Open now', closedNow: 'Closed', until: 'until', opensAt: 'opens', galleryTitle: 'Inside the salon', galleryLead: 'A little comfort and atmosphere from Beauty Bar Varna.', mapTitle: 'How to find us',
  },
};
const N = {
  bg: {
    heroKicker: 'Студио за красота · ул. Воден 19, Варна',
    heroTitleA: 'Красота, на която', heroTitleB: 'можете да се доверите.',
    heroText: 'Лице, тяло, мигли, HIFU и лазерна епилация – с внимание към всеки детайл. Посрещаме ви лично, обясняваме всичко и работим, докато резултатът стане видим.',
    heroCta: 'Запиши час онлайн', callCta: 'Обади се',
    trust: [['★ 5.0', 'оценки от клиенти'], ['5+ години', 'в грижа за вас'], ['2 специалистки', 'лично внимание'], ['0 €', 'консултация и тест']],
    nsLabel: 'Следващ свободен час', nsCta: 'Запази го', nsToday: 'Днес', nsTomorrow: 'Утре', sealText: 'БЕЗПЛАТНА КОНСУЛТАЦИЯ ✦ ТЕСТОВА ПРОЦЕДУРА ✦ ', sealBig: '0 €', sealSmall: 'консултация', floatA: 'Онлайн записване', floatA2: 'за 60 секунди, 24/7', floatB: 'Безплатна консултация', floatB2: 'и тестова процедура',
    whyKicker: 'Защо Beauty Bar', whyTitle: 'Влизате като клиент. Излизате като приятел.',
    why: [
      ['01', 'Лично посрещане', 'Малко, уютно студио, в което никой не бърза. Отделяме ви време, изслушваме ви и подбираме грижата специално за вас.'],
      ['02', 'Апаратура от висок клас', '5D HIFU, LPG Cellu M6, лазер и професионална козметика – инвестираме в най-доброто.'],
      ['03', 'Честни съвети', 'Първо консултация, после процедура. Ще ви кажем какво наистина ще ви помогне.'],
      ['04', 'Безупречна хигиена', 'Стерилни инструменти и консумативи за еднократна употреба при всяко посещение.'],
    ],
    teamKicker: 'Екипът', teamTitle: 'Злати и Диди', teamText: 'Двете специалистки зад Beauty Bar Varna. Постоянно се обучават, за да ви предложат най-новите и доказани процедури – с много търпение, усмивка и внимание към детайла.',
    teamRole: 'Козметик', ctaTitle: 'Вашият час ви чака.', ctaText: 'Изберете услуга и удобно време – или ни пишете и ще ви помогнем да изберете.', ctaMsg: 'Пиши в Messenger',
  },
  en: {
    heroKicker: 'Beauty studio · 19 Voden St., Varna',
    heroTitleA: 'Beauty you can', heroTitleB: 'truly trust.',
    heroText: 'Face, body, lashes, HIFU and laser hair removal – with care in every detail. We welcome you personally, explain everything and work until the result shows.',
    heroCta: 'Book online', callCta: 'Call us',
    trust: [['★ 5.0', 'client ratings'], ['5+ years', 'caring for you'], ['2 specialists', 'personal attention'], ['€0', 'consultation & test']],
    nsLabel: 'Next available', nsCta: 'Book it', nsToday: 'Today', nsTomorrow: 'Tomorrow', sealText: 'FREE CONSULTATION ✦ TEST TREATMENT ✦ ', sealBig: '€0', sealSmall: 'consultation', floatA: 'Online booking', floatA2: 'in 60 seconds, 24/7', floatB: 'Free consultation', floatB2: 'and test treatment',
    whyKicker: 'Why Beauty Bar', whyTitle: 'Come in as a client. Leave as a friend.',
    why: [
      ['01', 'A personal welcome', 'A small, cosy studio where nobody rushes. We take our time, listen to you and tailor every treatment to you.'],
      ['02', 'Premium equipment', '5D HIFU, LPG Cellu M6, laser and professional cosmetics – we invest in the best.'],
      ['03', 'Honest advice', 'Consultation first, treatment second. We tell you what will truly help.'],
      ['04', 'Spotless hygiene', 'Sterile tools and single-use consumables at every visit.'],
    ],
    teamKicker: 'The team', teamTitle: 'Zlati & Didi', teamText: 'The two specialists behind Beauty Bar Varna. Always training to bring you the newest proven treatments – with patience, a smile and attention to detail.',
    teamRole: 'Beautician', ctaTitle: 'Your appointment is waiting.', ctaText: 'Pick a service and a time that suits you – or message us and we will help you choose.', ctaMsg: 'Message on Messenger',
  },
};
const P = {
  bg: {
    manifestoAlt: 'Красотата е грижа… и отношение! Работим с апаратура LPG и Sapphire.', manifestoCap: 'Работим с оригинална апаратура LPG и Sapphire', offersKicker: 'Актуално', offersTitle: 'Предложения на сезона', offersLead: 'Най-новото от салона – натиснете, за да видите в цял размер.',
    offers: [['promo-december', 'Празнична Beauty селекция само през декември: карбонов пилинг 60 €, Minepeel за лице и шия 60 €, кавитация и радиочестота 35 €.'],
      ['promo-voucher', 'Подарете онлайн ваучер за подарък от Beauty Bar Varna.'], ['promo-friend', 'HIFU – доведи приятелка и получете −30% за всяка.']],
    igKicker: 'Instagram', igTitle: 'От нашия свят', igLead: 'Процедури, технологии и съвети – така работим всеки ден.', igFollow: 'Последвайте @beauty.bar.varna',
    ig: ['Хидратираща терапия за уморено лице', 'Дълбоко почистване на лице', 'Лифтинг терапия на лице', 'Биоревитализиращ пилинг', 'SQT биомикронидлинг', 'Микронидлинг Fusion Meso – 85 €', 'Защо избрахме лазера Sapphire LS-1200', 'Диоден лазер Sapphire LS-1200', 'Интелигентно охлаждане до −10°C', 'Не всеки лазер е еднакъв', 'Настройки според фототипа', 'RF радиочестотен лифтинг за тяло', 'HIFU за стягане и контуриране', 'LPG масаж срещу целулит', 'Кавитация за упорити мазнини', 'EMSZero за мускулен тонус'],
  },
  en: {
    manifestoAlt: 'Beauty is care… and attitude! We work with LPG and Sapphire equipment.', manifestoCap: 'Beauty is care… and attitude. Genuine LPG & Sapphire equipment', offersKicker: 'What’s on', offersTitle: 'Seasonal offers', offersLead: 'The latest from the salon – tap to view full size.',
    offers: [['promo-december', 'Holiday beauty selection, December only: carbon peel €60, Minepeel face & neck €60, cavitation + radiofrequency €35.'],
      ['promo-voucher', 'Give an online gift voucher from Beauty Bar Varna.'], ['promo-friend', 'HIFU – bring a friend and you both get 30% off.']],
    igKicker: 'Instagram', igTitle: 'From our world', igLead: 'Treatments, technology and tips – this is how we work every day.', igFollow: 'Follow @beauty.bar.varna',
    ig: ['Hydrating therapy for tired skin', 'Deep facial cleansing', 'Facial lifting therapy', 'Biorevitalising peel', 'SQT bio-microneedling', 'Fusion Meso microneedling – €85', 'Why we chose the Sapphire LS-1200 laser', 'Sapphire LS-1200 diode laser', 'Smart cooling down to −10°C', 'Not every laser is the same', 'Settings matched to your skin phototype', 'RF radiofrequency body lifting', 'HIFU tightening and contouring', 'LPG massage against cellulite', 'Cavitation for stubborn fat', 'EMSZero for muscle tone'],
  },
};
for (const k of ['bg', 'en']) Object.assign(D[k], N[k], P[k]);
function offersHtml(L) {
  const note = L.lang === 'en' ? ' (text on the image is in Bulgarian)' : '';
  return `
<section class="section offers" id="offers">
  <p class="eyebrow">${esc(L.offersKicker)}</p>
  <h2>${esc(L.offersTitle)}</h2>
  <p class="section-lead">${esc(L.offersLead)}</p>
  <div class="offers-grid">${L.offers.map(([f, alt], i) => {
    /* ваучерът и HIFU водят към своите страници; останалите се отварят в лайтбокс */
    const link = { 'promo-voucher': [`${L.prefix}/vouchers`, L.lang === 'en' ? 'Order a voucher' : 'Поръчай ваучер'], 'promo-friend': [`${L.prefix}/procedures/hifu`, L.lang === 'en' ? 'About HIFU' : 'Научете за HIFU'] }[f];
    const img = `<img src="/img/posts/${f}.jpg" alt="${esc(alt + note)}" loading="lazy" decoding="async" data-cap="${esc(alt)}">`;
    return link
      ? `<a class="offer offer-link o${i + 1}" href="${link[0]}">${img}<span class="offer-cta">${esc(link[1])} <span aria-hidden="true">→</span></span></a>`
      : `<button type="button" class="gal-item offer o${i + 1}" aria-label="${esc(alt)}">${img}</button>`;
  }).join('')}</div>
</section>`;
}
function igHtml(L) {
  return `
<section class="ig" id="instagram">
  <div class="ig-head">
    <div><p class="eyebrow">${esc(L.igKicker)}</p><h2>${esc(L.igTitle)}</h2><p class="section-lead">${esc(L.igLead)}</p></div>
    <a class="btn btn-ghost" href="${esc(S.instagram)}" target="_blank" rel="noopener">${ICONS.instagram}${esc(L.igFollow)}</a>
  </div>
  <ul class="ig-track" role="list">${L.ig.map((alt, i) => `<li><button type="button" class="gal-item ig-item" aria-label="${esc(alt)}"><img src="/img/posts/ig-${String(i + 1).padStart(2, '0')}.jpg" alt="${esc(alt)}" loading="lazy" decoding="async" data-cap="${esc(alt)}"></button></li>`).join('')}</ul>
</section>`;
}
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

function layout(L, inner, { page, scripts = [], extraHead = '', title = '', desc = '', index = false }) {
  const p = L.prefix;
  const ext = index ? '' : '.html'; /* публичните вътрешни страници са без .html (Cloudflare пренасочва) */
  const alt = page === 'index' ? L.other : `${L.other}${page}${ext}`.replace('//', '/');
  const selfPath = page === 'index' ? `${p}/` : `${p}/${page}${ext}`;
  return `<!doctype html>
<html lang="${L.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f7efe9">
<title>${esc(page === 'index' ? L.title : (title || (page === 'privacy' ? L.privacyTitle : page === '404' ? L.nfTitle : L.cancelTitle)) + ' – Beauty Bar Varna')}</title>
<meta name="description" content="${esc(desc || L.desc)}">
${page === 'index' || index ? `<link rel="canonical" href="${SITE}${selfPath}">` : '<meta name="robots" content="noindex">'}
<link rel="alternate" hreflang="bg" href="${L.lang === 'bg' ? selfPath : alt}">
<link rel="alternate" hreflang="en" href="${L.lang === 'en' ? selfPath : alt}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/logo-b.jpg">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Beauty Bar Varna">
<meta property="og:title" content="${esc(title ? title + ' – Beauty Bar Varna' : L.title)}">
<meta property="og:description" content="${esc(desc || L.desc)}">
<meta property="og:image" content="${SITE}/img/cover.jpg">
<meta property="og:image:width" content="2048"><meta property="og:image:height" content="762">
<meta property="og:locale" content="${L.lang === 'en' ? 'en_GB' : 'bg_BG'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/cormorant-garamond-cyrillic-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/manrope-cyrillic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ver('/style.css')}">
<link rel="stylesheet" href="${ver('/extra.css')}">
<link rel="stylesheet" href="${ver('/theme.css')}">
<link rel="stylesheet" href="${ver('/v2.css')}">
${extraHead}
</head>
<body>
<a class="skip" href="#main">${esc(L.skip)}</a>
<div class="topbar"><div class="topbar-in">
  <span class="tb-open" id="tb-open"><i class="dot-live" aria-hidden="true"></i><span id="tb-open-t">${esc(S.address[L.lang])}</span></span>
  <span class="tb-mid">✦ ${L.lang === 'en' ? 'Free consultation &amp; test treatment' : 'Безплатна консултация и тестова процедура'} ✦</span>
  <a class="tb-phone" href="tel:${esc(S.phone.replace(/\s/g, ''))}">${ICONS.phone}${esc(S.phone)}</a>
</div></div>
<header class="site-header">
  <a class="brand" href="${p}/"><span class="brand-mark" aria-hidden="true"></span><span class="brand-txt"><b>Beauty Bar</b><small>Varna · Studio</small></span></a>
  <nav class="nav" id="nav" aria-label="Main">
    <span class="nav-links">
    <a href="${p}/#offers">${esc(L.offersKicker)}</a>
    <a href="${p}/#services">${esc(L.nav.services)}</a>
    <a href="${p}/#about">${esc(L.nav.about)}</a>
    <a href="${p}/#reviews">${esc(L.nav.reviews)}</a>
    <a href="${p}/vouchers"${page === 'vouchers' ? ' aria-current="page"' : ''}>${L.lang === 'en' ? 'Vouchers' : 'Ваучери'}</a>
    <a href="${p}/#contact">${esc(L.nav.contact)}</a>
      <i class="nav-ind" aria-hidden="true"></i>
    </span>
    <a class="btn btn-small" href="${p}/#book">${esc(L.nav.book)}</a>
  </nav>
  <div class="header-actions">
    <div class="lang-switch" role="group" aria-label="Language / Език">${L.lang === 'bg'
      ? `<span class="on" aria-current="true">BG</span><a href="${alt}" hreflang="en" lang="en" aria-label="English version">EN</a>`
      : `<a href="${alt}" hreflang="bg" lang="bg" aria-label="Българска версия">BG</a><span class="on" aria-current="true">EN</span>`}</div>
    <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="${esc(L.menu)}"><span class="menu-label">${esc(L.menu)}</span><i class="menu-dots" aria-hidden="true"></i></button>
  </div>
</header>
<main id="main">
${inner}
</main>
<footer class="site-footer ft">
  <div class="ft-cta">
    <p class="ft-cta-t">${L.lang === 'en' ? 'Ready for some time just for you?' : 'Време е за малко грижа за себе си?'}</p>
    <a class="btn" href="${p}/#book">${esc(L.nav.book)}</a>
  </div>
  <div class="ft-grid">
    <div class="ft-brand">
      <img class="footer-mark" src="/img/logo-b.jpg" alt="" width="96" height="96" loading="lazy">
      <p>${L.lang === 'en' ? 'Face and body care, lashes and brows, HIFU, LPG and laser hair removal in Varna.' : 'Грижа за лицето и тялото, мигли и вежди, HIFU, LPG и лазерна епилация във Варна.'}</p>
      ${socialLinks(L, 'social-footer')}
    </div>
    <div class="ft-col">
      <h3>${esc(L.contactTitle)}</h3>
      <ul role="list">
        <li><a href="https://www.google.com/maps/dir/?api=1&amp;destination=43.2037830,27.9166233" target="_blank" rel="noopener">${esc(S.address[L.lang])}</a></li>
        <li><a href="tel:${esc(S.phone.replace(/\s/g, ''))}">${esc(S.phone)}</a></li>
        <li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
        <li><a href="${esc(S.messenger)}" target="_blank" rel="noopener">Messenger</a></li>
      </ul>
    </div>
    <div class="ft-col ft-hours">
      <h3>${esc(L.hours)}</h3>
      ${hoursBlock(L)}
    </div>
    <div class="ft-col">
      <h3>${L.lang === 'en' ? 'Explore' : 'Разгледайте'}</h3>
      <ul role="list">
        <li><a href="${p}/#services">${esc(L.nav.services)}</a></li>
        <li><a href="${p}/#offers">${esc(L.offersKicker)}</a></li>
        <li><a href="${p}/#about">${esc(L.nav.about)}</a></li>
        <li><a href="${p}/#reviews">${esc(L.nav.reviews)}</a></li>
        <li><a href="${p}/faq">${L.lang === 'en' ? 'FAQ' : 'Въпроси'}</a></li>
        <li><a href="${p}/vouchers">${L.lang === 'en' ? 'Gift vouchers' : 'Ваучери'}</a></li>
      </ul>
    </div>
  </div>
  <div class="ft-bottom">
    <p>© ${new Date().getFullYear()} ${esc(S.name)}. ${esc(L.footerRights)}</p>
    <p><a href="${p}/privacy.html">${esc(L.privacy)}</a></p>
  </div>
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
<section class="hero hero-x">
  <div class="hero-grid">
    <div class="hero-inner">
      <p class="kicker"><span class="dot-live" aria-hidden="true"></span>${esc(L.heroKicker)}</p>
      <h1>${esc(L.heroTitleA)} <em>${esc(L.heroTitleB)}</em></h1>
      <p class="lead">${esc(L.heroText)}</p>
      <div class="hero-actions">
        <a class="btn btn-lg" href="#book">${esc(L.heroCta)} <span aria-hidden="true">→</span></a>
        <a class="btn btn-ghost btn-lg" href="tel:${esc(S.phone.replace(/\s/g, ''))}">${ICONS.phone}${esc(L.callCta)}</a>
      </div>
      <ul class="trust" role="list">${L.trust.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')}</ul>
    </div>
    <div class="hero-visual">
      <div class="arch"><img class="hero-photo" src="/img/hero.png" alt="" width="1680" height="1067" fetchpriority="high"></div>
      <a class="next-slot" id="next-slot" href="#book" hidden data-lang="${L.lang}">
        <span class="ns-label"><i class="ns-pulse" aria-hidden="true"></i>${esc(L.nsLabel)}</span>
        <span class="ns-when" id="ns-when">—</span>
        <span class="ns-cta">${esc(L.nsCta)} <span aria-hidden="true">→</span></span>
      </a>
      <div class="seal" role="img" aria-label="${esc(L.floatB + ' ' + L.floatB2)}">
        <svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="seal-c-${L.lang}" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"/></defs>
          <text><textPath href="#seal-c-${L.lang}" textLength="462">${esc(L.sealText)}</textPath></text></svg>
        <span class="seal-in"><b>${esc(L.sealBig)}</b></span>
      </div>
    </div>
  </div>
</section>
${marquee(L)}

${offersHtml(L)}

<div class="band-soft"><section class="section" id="services" data-word="${L.lang==='en'?'menu':'цени'}">
  <h2>${esc(L.servicesTitle)}</h2>
  <p class="section-lead">${esc(L.servicesLead)}</p>
  <nav class="proc-cards" aria-label="${L.lang === 'en' ? 'About the treatments' : 'За процедурите'}">
    ${CATALOG.categories.map((c) => catCard(L, c)).join('\n    ')}
  </nav>
  <div id="services-root" class="services-root" aria-live="polite"></div>
  <ul class="notes">${L.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
</section></div>

<section class="section why" id="why" data-word="${L.lang==='en'?'care':'грижа'}">
  <p class="eyebrow eyebrow-sprig">${ICON('sprig')}${esc(L.whyKicker)}</p>
  <h2>${esc(L.whyTitle)}</h2>
  <ul class="why-grid" role="list">${L.why.map(([n, t, d]) => `<li class="why-card"><span class="why-ico">${ICON(WHY_ICONS[Number(n) - 1])}</span><span class="why-n">${n}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul>
</section>

<section class="manifesto" aria-label="${esc(L.manifestoAlt)}">
  <img src="/img/cover.jpg" alt="${esc(L.manifestoAlt)}" width="2048" height="762" loading="lazy" decoding="async">
  <p class="manifesto-cap"><span>${esc(L.manifestoCap)}</span></p>
</section>

<section class="section" id="about">
  <div class="about-grid">
    <div><p class="eyebrow">${esc(L.teamKicker)}</p><h2>${esc(L.teamTitle)}</h2><p class="about-text">${esc(L.teamText)}</p><p class="about-text">${esc(L.aboutText)}</p>
      <ul class="team" role="list">${config.staff.map((m) => `<li><span class="mono" aria-hidden="true">${esc(m.name[L.lang][0])}</span><b>${esc(m.name[L.lang])}</b><small>${esc(L.teamRole)}</small></li>`).join('')}</ul></div>
    <img class="about-photo" src="/img/lashes.png" alt="" width="1680" height="736" loading="lazy" decoding="async">
  </div>
</section>

<div class="band"><section class="section" id="reviews" data-word="${L.lang==='en'?'love':'обич'}">
  <h2>${esc(L.reviewsTitle)}</h2>
  <p class="stars" aria-hidden="true">★★★★★</p>
  <p class="section-lead">${esc(L.reviewsLead)}</p>
  <div class="g-summary" id="g-summary" hidden>
    <span class="g-logo" aria-hidden="true">G</span>
    <b class="g-rate" data-g="rating">5.0</b>
    <span class="g-stars" aria-hidden="true"><i data-g="stars">★★★★★</i></span>
    <span class="g-count">${L.lang === 'en' ? 'from' : 'от'} <b data-g="count"></b> ${L.lang === 'en' ? 'Google reviews' : 'отзива в Google'}</span>
  </div>
  <div class="g-reviews" id="g-reviews" role="list" data-lang="${L.lang}" data-more="${L.lang === 'en' ? 'Read more' : 'Още'}" data-less="${L.lang === 'en' ? 'Less' : 'По-малко'}" hidden></div>
  <p class="g-cta">
    <a class="btn btn-light" data-g="url" href="https://www.google.com/search?kgmid=/g/11lgkv8fvp&amp;hl=${L.lang}" target="_blank" rel="noopener"><span class="g-logo" aria-hidden="true">G</span>${L.lang === 'en' ? 'Read all reviews on Google' : 'Виж всички отзиви в Google'}</a>
    <a class="btn btn-ghost-light" data-g="write" href="https://www.google.com/search?kgmid=/g/11lgkv8fvp&amp;hl=${L.lang}" target="_blank" rel="noopener">★ ${L.lang === 'en' ? 'Leave a review' : 'Оставете отзив'}</a>
  </p>
  <p class="g-sub" hidden id="g-sub">${L.lang === 'en' ? 'Messages and cards from our clients' : 'Съобщения и картички от клиентите ни'}</p>
  <ul class="reviews" role="list">
    ${L.reviews.map((r, i) => `<li><button type="button" class="review" data-index="${i}" aria-label="${esc(L.reviewsHint)} (${i + 1}/${L.reviews.length})" style="--r:${[-2.2, 1.6, -1.2, 2.4][i % 4]}deg">
      <img src="/img/review-${i + 1}.jpg" alt="${esc(r.alt)}" loading="lazy" decoding="async" data-cap="${esc(r.cap)}"></button></li>`).join('')}
  </ul>
</section></div>

${firstVisitHtml(L)}

<section class="section section-tint" id="book" data-word="${L.lang==='en'?'time':'час'}">
  <h2>${esc(L.bookTitle)}</h2>
  <p class="section-lead">${esc(L.bookLead)}</p>
  <aside class="book-side">
    <div class="ticket" aria-live="polite" data-ok="${L.lang === 'en' ? 'Booked' : 'Записано'}">
      <div class="tk-head"><span class="brand-mark" aria-hidden="true"></span><div><b>Beauty Bar</b><small>Varna · ${L.lang === 'en' ? 'your visit' : 'вашето посещение'}</small></div></div>
      <dl class="tk-rows" id="tk-rows"></dl>
      <div class="tk-total"><span>${L.lang === 'en' ? 'Total' : 'Общо'}</span><b id="tk-total">—</b></div>
      <div class="tk-code" aria-hidden="true"></div>
      <span class="tk-num" id="tk-num"></span>
    </div>
    <ul class="book-perks" role="list">
      <li>${ICON('honest')}<span>${L.lang === 'en' ? 'Instant confirmation by email' : 'Потвърждение веднага по имейл'}</span></li>
      <li>${ICON('welcome')}<span>${L.lang === 'en' ? 'Free cancellation up to 24 h before' : 'Безплатна отмяна до 24 ч. преди часа'}</span></li>
      <li>${ICON('sprig')}<span>${L.lang === 'en' ? 'Free consultation & test' : 'Безплатна консултация и тест'}</span></li>
    </ul>
  </aside>
  <div id="booking-root" class="booking"></div>
  <noscript><p>JavaScript is required for online booking. ${esc(S.phone)}</p></noscript>
</section>

${igHtml(L)}

<section class="cta-band">
  <div><h2>${esc(L.ctaTitle)}</h2><p>${esc(L.ctaText)}</p></div>
  <div class="cta-actions"><a class="btn btn-lg btn-light" href="#book">${esc(L.heroCta)}</a><a class="btn btn-lg btn-outline-light" href="${esc(S.messenger)}" target="_blank" rel="noopener">${ICONS.messenger}${esc(L.ctaMsg)}</a></div>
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
    <div class="hours"><h3>${esc(L.hours)}</h3>${hoursBlock(L)}<p class="open-status" id="open-status" data-hours="${esc(JSON.stringify(Object.fromEntries(Object.entries(config.hours).filter(([k]) => k !== '_note'))))}" data-open="${esc(L.openNow)}" data-closed="${esc(L.closedNow)}" data-until="${esc(L.until)}" data-opens="${esc(L.opensAt)}" hidden></p>
      <div class="hours-cta">
        <p>${L.lang === 'en' ? 'Book online any time – even when we are closed.' : 'Записвайте се онлайн по всяко време – дори когато сме затворени.'}</p>
        <p class="hero-actions"><a class="btn" href="#book">${esc(L.nav.book)}</a> <a class="btn btn-ghost" href="tel:${esc(S.phone.replace(/\s/g, ''))}">${ICONS.phone}${esc(L.call)}</a></p>
      </div></div>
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
  <p class="map-actions"><span>${L.lang === 'en' ? 'Directions:' : 'Упътвания:'}</span>
    <a class="btn btn-ghost" href="https://www.google.com/maps/dir/?api=1&amp;destination=43.2037830,27.9166233" target="_blank" rel="noopener">Google Maps</a>
    <a class="btn btn-ghost" href="https://waze.com/ul?ll=43.2037830,27.9166233&amp;navigate=yes" target="_blank" rel="noopener">Waze</a></p>
</section>${galleryHtml(L)}
`, { page: 'index', scripts: ['/icons.js', '/app.js', '/ui.js', '/hero.js', '/reviews.js'], extraHead: `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BeautySalon', name: S.name, telephone: S.phone, email: S.email,
    address: { '@type': 'PostalAddress', streetAddress: L.lang === 'bg' ? 'ул. Воден 19' : '19 Voden St.', addressLocality: L.lang === 'bg' ? 'Варна' : 'Varna', addressCountry: 'BG' },
    url: `${SITE}${L.prefix}/`, image: `${SITE}/img/cover.jpg`, logo: `${SITE}/img/logo.png`,
    geo: { '@type': 'GeoCoordinates', latitude: 43.203783, longitude: 27.9166233 },
    priceRange: '€€', currenciesAccepted: 'EUR',
    openingHoursSpecification: openingHours(),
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

/* ---------- страници за процедури, въпроси, ваучери ---------- */
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const DRAFT = {
  bg: 'ЧЕРНОВА – текстът е общ и трябва да бъде прегледан и одобрен от салона преди публикуване.',
  en: 'DRAFT – this text is general and must be reviewed and approved by the salon before publishing.',
};
const UI = {
  bg: { home: 'Начало', procs: 'Процедури', what: 'Какво представлява', forWhom: 'Подходящо при', how: 'Как протича', sessions: 'Колко процедури са нужни', before: 'Преди процедурата', after: 'След процедурата', contra: 'Кога не е подходящо', prices: 'Цени', book: 'Запиши', bookNow: 'Запиши час', call: 'Обади се', faq: 'Въпроси', other: 'Други процедури', free: 'Безплатно', min: 'мин.', contraNote: 'Ако имате съмнения, кажете ни на консултацията – ще изберем безопасна алтернатива.', ask: 'Не намерихте отговор?', askText: 'Обадете ни се или ни пишете – отговаряме бързо.' },
  en: { home: 'Home', procs: 'Treatments', what: 'What it is', forWhom: 'Good for', how: 'How it works', sessions: 'How many sessions', before: 'Before the treatment', after: 'After the treatment', contra: 'When it is not suitable', prices: 'Prices', book: 'Book', bookNow: 'Book now', call: 'Call us', faq: 'Questions', other: 'Other treatments', free: 'Free', min: 'min', contraNote: 'If in doubt, tell us at the consultation – we will choose a safe alternative.', ask: 'Did not find an answer?', askText: 'Call or message us – we reply quickly.' },
};
const tel = () => S.phone.replace(/\s/g, '');
function crumbs(L, items) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="${L.prefix}/">${esc(UI[L.lang].home)}</a>${items.map(([t, h]) => ` <span aria-hidden="true">/</span> ${h ? `<a href="${h}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}`).join('')}</nav>`;
}
function faqList(items) {
  return items.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
}
const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/** карта на категория: икона, име, брой процедури и цена „от“ – без изрязани постове */
function catCard(L, c) {
  const all = CATALOG.services.filter((x) => x.cat === c.id);
  const from = Math.min(...all.filter((x) => x.price).map((x) => x.price));
  const meta = L.lang === 'en' ? `${all.length} treatments · from ${from} €` : `${all.length} процедури · от ${from} €`;
  const go = L.lang === 'en' ? 'How it works, aftercare' : 'Как протича, грижи';
  return `<a class="pc" href="${L.prefix}/procedures/${c.id}"><span class="pc-ico" aria-hidden="true">${ICON(c.id)}</span><b>${esc(c.name[L.lang])}</b><small>${esc(meta)}</small><span class="pc-go">${esc(go)} →</span></a>`;
}

function procedurePage(L, cat) {
  const P = PROCEDURES[cat.id];
  const t = P[L.lang];
  const u = UI[L.lang];
  const p = L.prefix;
  const list = CATALOG.services.filter((s) => s.cat === cat.id);
  const others = CATALOG.categories.filter((c) => c.id !== cat.id);
  const ul = (a) => `<ul class="ticks">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return layout(L, `
<section class="section proc-hero">
  <div class="proc-hero-txt">
    ${crumbs(L, [[u.procs, `${p}/#services`], [cat.name[L.lang], '']])}
    <h1>${esc(t.h1)}</h1>
    <p class="lead">${esc(t.lead)}</p>
    <p class="hero-actions">
      <a class="btn btn-lg" href="#prices">${esc(u.bookNow)} <span aria-hidden="true">→</span></a>
      <a class="btn btn-ghost btn-lg" href="tel:${esc(tel())}">${ICONS.phone}${esc(u.call)}</a>
    </p>
  </div>
  <img class="proc-hero-img" src="${P.img}" alt="" loading="eager" decoding="async">
</section>

<section class="section proc-body">
  <p class="draft">${esc(DRAFT[L.lang])}</p>
  <div class="proc-grid">
    <div><h2 class="h3">${esc(u.what)}</h2><p>${esc(t.what)}</p></div>
    <div class="proc-card"><h2 class="h3">${esc(u.forWhom)}</h2>${ul(t.forWhom)}</div>
  </div>

  <h2 class="h3">${esc(u.how)}</h2>
  <ol class="proc-steps">${t.steps.map(([h, d]) => `<li><b>${esc(h)}</b><span>${esc(d)}</span></li>`).join('')}</ol>

  <div class="proc-note"><h2 class="h3">${esc(u.sessions)}</h2><p>${esc(t.sessions)}</p></div>

  <div class="proc-grid">
    <div class="proc-card"><h2 class="h3">${esc(u.before)}</h2>${ul(t.before)}</div>
    <div class="proc-card"><h2 class="h3">${esc(u.after)}</h2>${ul(t.after)}</div>
  </div>

  <div class="proc-contra"><h2 class="h3">${esc(u.contra)}</h2>${ul(t.contra)}<p><small>${esc(u.contraNote)}</small></p></div>
</section>

<section class="section proc-prices" id="prices">
  <h2>${esc(u.prices)}</h2>
  <ul class="price-list" role="list">
    ${list.map((s) => `<li><span class="pl-name">${esc(s.name[L.lang])}<small>${s.dur} ${esc(u.min)}</small></span><b class="pl-price">${s.price ? `${s.price} €` : esc(u.free)}</b><a class="btn btn-small" href="${p}/?s=${encodeURIComponent(s.id)}#book">${esc(u.book)}</a></li>`).join('\n    ')}
  </ul>
</section>

<section class="section narrow proc-faq">
  <h2 class="h3">${esc(u.faq)}</h2>
  ${faqList(t.faq)}
  <p class="proc-more"><a href="${p}/faq">${esc(FIRST_VISIT[L.lang].faq)} →</a></p>
</section>

<section class="section proc-others">
  <h2 class="h3">${esc(u.other)}</h2>
  <ul class="proc-cards proc-other-list" role="list">${others.map((c) => `<li>${catCard(L, c)}</li>`).join('')}</ul>
</section>`, {
    page: `procedures/${cat.id}`, title: t.title, desc: t.metaDesc, index: true, scripts: ['/ui.js'],
    extraHead: jsonLd(faqLd(t.faq)) + jsonLd({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: u.home, item: `${SITE}${p}/` },
        { '@type': 'ListItem', position: 2, name: cat.name[L.lang], item: `${SITE}${p}/procedures/${cat.id}` },
      ],
    }),
  }).replace('<body>', `<body data-lang="${L.lang}">`);
}

function faqPage(L) {
  const u = UI[L.lang];
  const groups = FAQ[L.lang];
  const all = groups.flatMap(([, qs]) => qs);
  const title = L.lang === 'en' ? 'Frequently asked questions' : 'Често задавани въпроси';
  return layout(L, `
<section class="section narrow faq-page">
  ${crumbs(L, [[title, '']])}
  <h1 class="page-title">${esc(title)}</h1>
  <p class="draft">${esc(DRAFT[L.lang])}</p>
  ${groups.map(([g, qs]) => `<h2 class="h3">${esc(g)}</h2>\n  ${faqList(qs)}`).join('\n  ')}
  <div class="proc-note faq-ask">
    <h2 class="h3">${esc(u.ask)}</h2><p>${esc(u.askText)}</p>
    <p class="hero-actions"><a class="btn" href="tel:${esc(tel())}">${ICONS.phone}${esc(S.phone)}</a> <a class="btn btn-ghost" href="${esc(S.messenger)}" target="_blank" rel="noopener">${ICONS.messenger}Messenger</a></p>
  </div>
</section>`, { page: 'faq', title, desc: L.lang === 'en' ? 'Answers about booking, cancellation, payment and treatments at Beauty Bar Varna.' : 'Отговори за записване, отмяна, плащане и процедурите в Beauty Bar Varna.', index: true, scripts: ['/ui.js'], extraHead: jsonLd(faqLd(all)) })
    .replace('<body>', `<body data-lang="${L.lang}">`);
}

function voucherPage(L) {
  const V = VOUCHERS[L.lang];
  const msg = (a) => `${S.messenger}?text=${encodeURIComponent(a ? `${V.msg} ${a} €.` : V.msg.replace(/ на стойност$| worth$/, '') + '.')}`;
  return layout(L, `
<section class="section proc-hero voucher-hero">
  <div class="proc-hero-txt">
    ${crumbs(L, [[V.title, '']])}
    <h1>${esc(V.h1)}</h1>
    <p class="lead">${esc(V.lead)}</p>
    <p class="hero-actions"><a class="btn btn-lg" href="#amounts">${esc(V.amountsTitle)} <span aria-hidden="true">↓</span></a> <a class="btn btn-ghost btn-lg" href="${esc(msg(0))}" target="_blank" rel="noopener">${ICONS.messenger}${esc(V.order)}</a></p>
    <ul class="v-perks" role="list">${V.perks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  </div>
  <img class="proc-hero-img" src="/img/posts/promo-voucher.jpg" alt="" width="1748" height="1240" loading="eager" decoding="async">
</section>
<section class="section v-main" id="amounts">
  <h2 class="h3">${esc(V.amountsTitle)}</h2>
  <ul class="v-amounts" role="list">
    ${VOUCHERS.amounts.map((a) => `<li><a class="v-card" href="${esc(msg(a))}" target="_blank" rel="noopener"><span class="v-brand">Beauty Bar · Varna</span><b>${a} €</b><span class="v-cta">${esc(V.order)} →</span></a></li>`).join('\n    ')}
    <li><a class="v-card v-custom" href="${esc(msg(0))}" target="_blank" rel="noopener"><span class="v-brand">Beauty Bar · Varna</span><b>${esc(V.custom)}</b><span class="v-cta">${esc(V.order)} →</span></a></li>
  </ul>
  <p class="section-lead">${esc(V.orService)}</p>
  <h2 class="h3">${esc(V.howTitle)}</h2>
  <ol class="proc-steps">${V.how.map(([h, d]) => `<li><b>${esc(h)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
  <div class="proc-grid">
    <div class="proc-card"><h2 class="h3">${esc(V.termsTitle)}</h2><ul class="ticks">${V.terms.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="proc-card voucher-contact">
      <p class="hero-actions"><a class="btn" href="${esc(msg(0))}" target="_blank" rel="noopener">${ICONS.messenger}${esc(V.order)}</a> <a class="btn btn-ghost" href="tel:${esc(tel())}">${ICONS.phone}${esc(V.call)}</a></p>
      <p class="draft">${esc(DRAFT[L.lang])}</p>
    </div>
  </div>
</section>`, { page: 'vouchers', title: V.title, desc: V.metaDesc, index: true, scripts: ['/ui.js'] })
    .replace('<body>', `<body data-lang="${L.lang}">`);
}

function firstVisitHtml(L) {
  const F = FIRST_VISIT[L.lang];
  return `<section class="section first-visit" id="first-visit">
  <p class="eyebrow">${esc(F.kicker)}</p>
  <h2>${esc(F.title)}</h2>
  <p class="section-lead">${esc(F.lead)}</p>
  <ol class="fv-steps">${F.steps.map(([h, d], i) => `<li><span class="fv-n" aria-hidden="true">0${i + 1}</span><b>${esc(h)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
  <p class="hero-actions"><a class="btn" href="#book">${esc(F.cta)} <span aria-hidden="true">→</span></a> <a class="btn btn-ghost" href="${L.prefix}/faq">${esc(F.faq)}</a></p>
</section>`;
}

/** работно време от config.json във вида на schema.org */
function openingHours() {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const groups = new Map();
  for (let d = 0; d < 7; d++) {
    const h = config.hours[String(d)];
    if (!h) continue;
    const k = h.join('-');
    if (!groups.has(k)) groups.set(k, { '@type': 'OpeningHoursSpecification', dayOfWeek: [], opens: h[0], closes: h[1] });
    groups.get(k).dayOfWeek.push(names[d]);
  }
  return [...groups.values()];
}

/** страница „не е намерено“ – двуезична, Cloudflare я връща за всеки липсващ адрес */
function notFoundPage() {
  const L = { ...D.bg, nfTitle: 'Страницата не е намерена' };
  return layout(L, `
<section class="section narrow" style="text-align:center">
  <p class="eyebrow">404</p>
  <h1 class="page-title">Страницата не е намерена</h1>
  <p>Възможно е адресът да е сгрешен или страницата да е преместена.</p>
  <p lang="en"><i>Page not found. The address may be wrong or the page has moved.</i></p>
  <p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:24px">
    <a class="btn" href="/#book">Запиши час</a>
    <a class="btn btn-ghost" href="/">Към началото</a>
    <a class="btn btn-ghost" href="/en/" lang="en">English</a>
  </p>
</section>`, { page: '404' }).replace('<body>', '<body data-lang="bg">');
}

for (const L of [D.bg, D.en]) {
  const dir = path.join(__dirname, 'public', L.prefix.replace(/^\//, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), indexPage(L));
  fs.writeFileSync(path.join(dir, 'privacy.html'), privacyPage(L));
  fs.writeFileSync(path.join(dir, 'cancel.html'), cancelPage(L));
  fs.writeFileSync(path.join(dir, 'faq.html'), faqPage(L));
  fs.writeFileSync(path.join(dir, 'vouchers.html'), voucherPage(L));
  fs.mkdirSync(path.join(dir, 'procedures'), { recursive: true });
  for (const cat of CATALOG.categories) fs.writeFileSync(path.join(dir, 'procedures', `${cat.id}.html`), procedurePage(L, cat));
}
fs.writeFileSync(path.join(__dirname, 'public', '404.html'), notFoundPage());
fs.writeFileSync(path.join(__dirname, 'public', 'robots.txt'), [
  'User-agent: *', 'Disallow: /admin/', 'Disallow: /api/', 'Disallow: /cal/',
  'Disallow: /cancel.html', 'Disallow: /en/cancel.html', `Sitemap: ${SITE}/sitemap.xml`, '',
].join('\n'));
const today = new Date().toISOString().slice(0, 10);
/* всяка публична страница на двата езика, с връзка към другия език */
const PUBLIC_PAGES = ['/', '/faq', '/vouchers', ...CATALOG.categories.map((c) => `/procedures/${c.id}`)];
const urls = PUBLIC_PAGES.flatMap((pg) => {
  const alts = `<xhtml:link rel="alternate" hreflang="bg" href="${SITE}${pg}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en${pg}"/>`;
  return [`${SITE}${pg}`, `${SITE}/en${pg}`].map((loc) => `  <url><loc>${loc}</loc><lastmod>${today}</lastmod>${alts}</url>`);
});
fs.writeFileSync(path.join(__dirname, 'public', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);
console.log('Страниците са генерирани в ./public');
