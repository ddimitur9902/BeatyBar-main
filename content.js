'use strict';
/**
 * Текстове за страниците с процедури, „Въпроси“, „Ваучери“ и блока „Първо посещение“.
 * ЧЕРНОВА: написани са по общодостъпна информация за процедурите – салонът трябва да ги
 * прегледа и поправи (особено броя сесии, противопоказанията и грижите след процедура).
 * Цените НЕ са тук – идват от services.json.
 */

/* ---------- страници за процедури (по една на категория от services.json) ---------- */
const PROCEDURES = {
  face: {
    slug: 'face',
    img: '/img/posts/ig-01.jpg',
    bg: {
      title: 'Процедури за лице във Варна',
      h1: 'Процедури за лице',
      lead: 'Почистване, пилинги, мезотерапия, микронидлинг, LPG Endermolift и RF лифтинг – подбираме процедурата според кожата ви, а не обратното.',
      metaDesc: 'Почистване на лице, пилинги, безиглена мезотерапия, микронидлинг, LPG и RF лифтинг във Варна. Безплатна консултация и онлайн записване.',
      what: 'Кожата на всеки човек е различна – мазна, суха, чувствителна, с акне, пигментации или първи бръчки. Затова започваме с разговор и оглед на кожата, а след това предлагаме една процедура или комбинация, която дава реален резултат. Работим с професионална апаратура и козметика (Sothys, MinePeel, Philaser, Eve Ace of Face, LPG и др.).',
      forWhom: ['Задръстени пори, черни точки и акне', 'Уморена, сива или дехидратирана кожа', 'Пигментации и неравен тен', 'Първи бръчки и загуба на тонус', 'Подготовка за специален повод'],
      steps: [['Консултация', 'Оглеждаме кожата и обсъждаме какво ви притеснява.'], ['Почистване', 'Кожата се подготвя, за да приеме активните съставки.'], ['Процедура', 'Апаратна или мануална – според плана.'], ['Грижа след това', 'Маска, серум и слънцезащита, плюс съвети за домашна грижа.']],
      sessions: 'Почистването е добре да се прави на всеки 4–6 седмици. Пилингите, мезотерапията и микронидлингът обикновено се правят в серия от 3–6 процедури през 2–4 седмици – точния брой ще ви кажем след консултацията.',
      before: ['Не използвайте ретиноиди и киселини 3–5 дни преди пилинг или микронидлинг.', 'Не идвайте с изгоряла от слънце кожа.', 'Кажете ни, ако приемате лекарства или имате алергии.'],
      after: ['Използвайте слънцезащита SPF 30–50 всеки ден.', 'Без сауна, басейн и грим 24 часа след по-интензивни процедури.', 'Не отлепяйте кожата, ако се белее след пилинг.'],
      contra: ['Активни възпаления, херпес или рани в зоната', 'Бременност и кърмене (за част от процедурите)', 'Прясна слънчева изгаряне', 'Пейсмейкър или метални импланти в зоната (за RF и микротокови процедури)'],
      faq: [['Коя процедура е подходяща за мен?', 'Това е въпросът, на който отговаряме на безплатната консултация. Често най-добрият резултат идва от комбинация – например почистване плюс хидратираща терапия.'], ['Ще се зачерви ли кожата ми?', 'След почистване и пилинг лекото зачервяване е нормално и обикновено преминава за няколко часа до ден.']],
    },
    en: {
      title: 'Facial treatments in Varna',
      h1: 'Facial treatments',
      lead: 'Cleansing, peels, needle-free mesotherapy, microneedling, LPG Endermolift and RF lifting – we choose the treatment for your skin, not the other way round.',
      metaDesc: 'Facial cleansing, peels, needle-free mesotherapy, microneedling, LPG and RF lifting in Varna. Free consultation and online booking.',
      what: 'Every skin is different – oily, dry, sensitive, acne-prone, with pigmentation or first wrinkles. That is why we start with a conversation and a skin check, and then suggest one treatment or a combination that gives real results. We work with professional devices and cosmetics (Sothys, MinePeel, Philaser, Eve Ace of Face, LPG and more).',
      forWhom: ['Clogged pores, blackheads and acne', 'Tired, dull or dehydrated skin', 'Pigmentation and uneven tone', 'First wrinkles and loss of firmness', 'Getting ready for a special occasion'],
      steps: [['Consultation', 'We look at your skin and talk about what bothers you.'], ['Cleansing', 'The skin is prepared to absorb the active ingredients.'], ['Treatment', 'Device-based or manual – according to the plan.'], ['Aftercare', 'Mask, serum and sun protection, plus home-care tips.']],
      sessions: 'Cleansing is best repeated every 4–6 weeks. Peels, mesotherapy and microneedling are usually done as a course of 3–6 sessions, 2–4 weeks apart – we will tell you the exact number after the consultation.',
      before: ['Stop retinoids and acids 3–5 days before a peel or microneedling.', 'Do not come with sunburnt skin.', 'Tell us about any medication or allergies.'],
      after: ['Use SPF 30–50 every day.', 'No sauna, pool or make-up for 24 hours after more intensive treatments.', 'Do not pick at flaking skin after a peel.'],
      contra: ['Active inflammation, cold sores or wounds in the area', 'Pregnancy and breastfeeding (for some treatments)', 'Fresh sunburn', 'Pacemaker or metal implants in the area (for RF and microcurrent treatments)'],
      faq: [['Which treatment is right for me?', 'That is exactly what the free consultation is for. Often the best result comes from a combination – for example cleansing plus a hydrating therapy.'], ['Will my skin be red afterwards?', 'Mild redness after cleansing or a peel is normal and usually fades within a few hours to a day.']],
    },
  },

  lashes: {
    slug: 'lashes',
    img: '/img/lashes.png',
    bg: {
      title: 'Мигли и вежди във Варна – Lash Lift, 2D/3D/5D мигли',
      h1: 'Мигли и вежди',
      lead: 'Оформяне и боядисване на вежди, Lash Lift и поставяне на мигли – класически, 2D, 3D и 5D. Естествен или по-драматичен ефект – вие избирате.',
      metaDesc: 'Поставяне на мигли (класически, 2D, 3D, 5D), Lash Lift, оформяне и боядисване на вежди във Варна. Запишете час онлайн.',
      what: 'Добре оформените вежди и мигли променят изражението на цялото лице. При поставянето на мигли всеки изкуствен косъм се залепва към един естествен – така миглите изглеждат естествено и не се увреждат. Lash Lift е алтернатива без удължаване: извиваме, боядисваме и подхранваме вашите собствени мигли.',
      forWhom: ['Искате изразителен поглед без ежедневна спирала', 'Миглите ви са прави или светли', 'Предстои ви почивка, сватба или събитие', 'Искате вежди с ясна, подредена форма'],
      steps: [['Избор на ефект', 'Обсъждаме дължина, извивка и обем.'], ['Подготовка', 'Почистване и обезмасляване на миглите.'], ['Поставяне', 'Косъм по косъм – спокойно, със затворени очи.'], ['Съвети', 'Как да поддържате миглите, за да издържат по-дълго.']],
      sessions: 'Поставените мигли се поддържат на 2–3 седмици (подръжката е по-евтина от ново поставяне). Lash Lift издържа около 6–8 седмици, а боята на веждите – около 3–4 седмици.',
      before: ['Елате без грим и спирала.', 'Не къдрете миглите и не слагайте масла в деня на процедурата.', 'Ако носите контактни лещи, ги свалете преди процедурата.'],
      after: ['Не мокрете миглите 24 часа.', 'Не използвайте олиосъдържащи продукти около очите.', 'Не търкайте очите и не спете по лице, ако може.', 'Решете миглите с четчица всеки ден.'],
      contra: ['Възпаление на очите или клепачите', 'Алергия към лепило или боя (правим тест при нужда)', 'Скорошна операция на очите'],
      faq: [['Увреждат ли се собствените ми мигли?', 'Не, ако поставянето е правилно – всеки изкуствен косъм е на отделен естествен и е с подходяща тежест.'], ['Каква е разликата между 2D, 3D и 5D?', 'Броят изкуствени косъмчета на един естествен. Колкото по-голямо е числото, толкова по-гъст и драматичен е ефектът.']],
    },
    en: {
      title: 'Lashes & brows in Varna – Lash Lift, 2D/3D/5D lashes',
      h1: 'Lashes & brows',
      lead: 'Brow shaping and tinting, Lash Lift and lash extensions – classic, 2D, 3D and 5D. Natural or more dramatic – you choose.',
      metaDesc: 'Lash extensions (classic, 2D, 3D, 5D), Lash Lift, brow shaping and tinting in Varna. Book online.',
      what: 'Well-shaped brows and lashes change the expression of the whole face. With lash extensions each artificial lash is attached to a single natural one, so they look natural and do not damage your lashes. Lash Lift is an alternative without extensions: we curl, tint and nourish your own lashes.',
      forWhom: ['You want expressive eyes without daily mascara', 'Your lashes are straight or light', 'You have a holiday, wedding or event coming up', 'You want neat, well-defined brows'],
      steps: [['Choosing the look', 'We discuss length, curl and volume.'], ['Preparation', 'Cleansing and degreasing the lashes.'], ['Application', 'Lash by lash – relaxed, with your eyes closed.'], ['Tips', 'How to care for the lashes so they last longer.']],
      sessions: 'Extensions need a refill every 2–3 weeks (cheaper than a new set). Lash Lift lasts about 6–8 weeks, brow tint about 3–4 weeks.',
      before: ['Come without make-up or mascara.', 'Do not curl your lashes or use oils on the day.', 'If you wear contact lenses, remove them before the treatment.'],
      after: ['Keep the lashes dry for 24 hours.', 'Avoid oil-based products around the eyes.', 'Do not rub your eyes and try not to sleep face down.', 'Brush the lashes daily.'],
      contra: ['Eye or eyelid inflammation', 'Allergy to the glue or tint (we can do a patch test)', 'Recent eye surgery'],
      faq: [['Will my natural lashes be damaged?', 'Not if they are applied correctly – each extension sits on a separate natural lash and has the right weight.'], ['What is the difference between 2D, 3D and 5D?', 'The number of artificial lashes per natural lash. The higher the number, the fuller and more dramatic the look.']],
    },
  },

  hifu: {
    slug: 'hifu',
    img: '/img/posts/ig-13.jpg',
    bg: {
      title: '5D HIFU лифтинг във Варна – лице, шия, двойна брадичка',
      h1: '5D HIFU лифтинг',
      lead: 'Неинвазивен лифтинг с фокусиран ултразвук – стяга кожата на лицето, шията и околоочния контур без игли, разрези и възстановяване.',
      metaDesc: '5D HIFU лифтинг на лице, шия, двойна брадичка и околоочен контур във Варна. Без игли и възстановителен период. Безплатна консултация.',
      what: 'HIFU (High Intensity Focused Ultrasound) насочва ултразвукова енергия в дълбоките слоеве на кожата – там, където хирургът би работил при лифтинг. Енергията загрява тъканта в малки точки и стимулира тялото да произвежда нов колаген. Резултатът е постепенно стягане и повдигане на контурите, което се развива в следващите седмици.',
      forWhom: ['Отпусната кожа на лицето и шията', 'Неясен овал на лицето', 'Двойна брадичка', 'Спуснати клепачи и бръчки около очите', 'Хора, които искат лифтинг без операция'],
      steps: [['Консултация', 'Определяме зоните и очаквания резултат.'], ['Почистване', 'Кожата се почиства и се нанася гел.'], ['Процедура', 'Апаратът работи по линии – усеща се като топли убождания.'], ['Веднага след това', 'Можете да се върнете към обичайния си ден.']],
      sessions: 'Първи ефект често се вижда веднага, но пълният резултат се развива за 2–3 месеца, докато се образува новият колаген. Обикновено е достатъчна 1 процедура, с поддържаща след 6–12 месеца.',
      before: ['Елате без грим в зоната.', 'Не правете пилинг или лазер в същата зона 2 седмици преди това.', 'Кажете ни, ако имате филъри или импланти.'],
      after: ['Може да има леко зачервяване или чувствителност за 1–2 дни.', 'Използвайте слънцезащита.', 'Без сауна и интензивен спорт 24 часа.'],
      contra: ['Бременност и кърмене', 'Възпаления, акне или рани в зоната', 'Метални импланти или пейсмейкър', 'Скорошни филъри в зоната', 'Онкологични заболявания и автоимунни болести'],
      faq: [['Боли ли HIFU?', 'Усещането е като топли убождания или леко щипане в костните зони. Повечето клиенти го понасят добре, а регулираме мощността според вас.'], ['Кога ще видя резултат?', 'Част от стягането се вижда веднага, а основният ефект се натрупва 6–12 седмици след процедурата.']],
    },
    en: {
      title: '5D HIFU lifting in Varna – face, neck, double chin',
      h1: '5D HIFU lifting',
      lead: 'Non-invasive lifting with focused ultrasound – tightens the skin of the face, neck and eye area without needles, incisions or downtime.',
      metaDesc: '5D HIFU lifting of the face, neck, double chin and eye area in Varna. No needles and no downtime. Free consultation.',
      what: 'HIFU (High Intensity Focused Ultrasound) delivers ultrasound energy to the deep layers of the skin – the same layer a surgeon works on in a facelift. The energy heats the tissue in tiny points and stimulates the body to produce new collagen. The result is a gradual tightening and lifting of the contours over the following weeks.',
      forWhom: ['Sagging skin on the face and neck', 'A less defined jawline', 'Double chin', 'Hooded eyelids and wrinkles around the eyes', 'Anyone who wants a lift without surgery'],
      steps: [['Consultation', 'We choose the areas and discuss the expected result.'], ['Cleansing', 'The skin is cleansed and gel is applied.'], ['Treatment', 'The device works in lines – it feels like warm pricks.'], ['Right after', 'You can go back to your normal day.']],
      sessions: 'Some effect is often visible immediately, but the full result develops over 2–3 months as new collagen forms. One session is usually enough, with a maintenance session after 6–12 months.',
      before: ['Come without make-up in the area.', 'No peels or laser in the same area for 2 weeks before.', 'Tell us if you have fillers or implants.'],
      after: ['Mild redness or tenderness for 1–2 days is possible.', 'Use sun protection.', 'No sauna or intense sport for 24 hours.'],
      contra: ['Pregnancy and breastfeeding', 'Inflammation, acne or wounds in the area', 'Metal implants or pacemaker', 'Recent fillers in the area', 'Cancer and autoimmune diseases'],
      faq: [['Does HIFU hurt?', 'It feels like warm pricks or a light pinch over bony areas. Most clients tolerate it well, and we adjust the power to you.'], ['When will I see results?', 'Some tightening is visible right away, and the main effect builds up 6–12 weeks after the treatment.']],
    },
  },

  body: {
    slug: 'body',
    img: '/img/posts/ig-14.jpg',
    bg: {
      title: 'Процедури за тяло във Варна – LPG, кавитация, HIFU, EMS',
      h1: 'Процедури за тяло',
      lead: 'LPG Cellu M6, Lipospheres, кавитация, Vacuum RF, EMS тренировка и HIFU за тяло – за целулит, стягане, оформяне и възстановяване след раждане.',
      metaDesc: 'LPG ендермомасаж, кавитация, Lipospheres, RF лифтинг, EMS и 5D HIFU за тяло във Варна. Безплатен телесен анализ Tanita.',
      what: 'Процедурите за тяло работят най-добре в серия и в комбинация – например LPG за дрениране и целулит заедно с кавитация или RF за стягане. Започваме с безплатно измерване с телесен анализатор Tanita, за да имаме ясна отправна точка и да следим резултата.',
      forWhom: ['Целулит и задържане на течности', 'Отпусната кожа след отслабване или раждане', 'Локални мастни натрупвания', 'Стрии и белези', 'Слаб мускулен тонус и тазово дъно (EMSeat)'],
      steps: [['Анализ', 'Безплатно измерване с Tanita и разговор за целите.'], ['План', 'Избираме процедури и честота.'], ['Серия процедури', 'Обикновено 1–2 пъти седмично.'], ['Контрол', 'Повторно измерване и сравнение.']],
      sessions: 'LPG и Lipospheres обикновено се правят в серия от 10–12 процедури, 2 пъти седмично. Кавитацията и RF – 6–10 процедури. Резултатът е по-добър, ако пиете достатъчно вода и се движите.',
      before: ['Пийте повече вода в деня на процедурата.', 'Не се хранете обилно 1–2 часа преди кавитация.', 'Кажете ни за здравословни проблеми и лекарства.'],
      after: ['Пийте 1,5–2 литра вода дневно по време на серията.', 'Леко раздвижване или разходка помага на дренажа.', 'Ограничете солта и алкохола.'],
      contra: ['Бременност', 'Разширени вени и тромбофлебит в зоната (за LPG)', 'Пейсмейкър и метални импланти (за RF, EMS и кавитация)', 'Сърдечни и бъбречни заболявания', 'Онкологични заболявания'],
      faq: [['Ще отслабна ли от процедурите?', 'Процедурите оформят и стягат, намаляват обиколките и целулита. Най-добри резултати има в комбинация с движение и хранене.'], ['Колко струва серията?', 'Цената е на процедура (виж по-долу). Питайте ни за пакетни цени при серия.']],
    },
    en: {
      title: 'Body treatments in Varna – LPG, cavitation, HIFU, EMS',
      h1: 'Body treatments',
      lead: 'LPG Cellu M6, Lipospheres, cavitation, Vacuum RF, EMS training and body HIFU – for cellulite, tightening, shaping and post-pregnancy recovery.',
      metaDesc: 'LPG endermology, cavitation, Lipospheres, RF lifting, EMS and 5D body HIFU in Varna. Free Tanita body analysis.',
      what: 'Body treatments work best as a course and in combination – for example LPG for drainage and cellulite together with cavitation or RF for tightening. We start with a free Tanita body-composition measurement so we have a clear starting point and can track the result.',
      forWhom: ['Cellulite and fluid retention', 'Loose skin after weight loss or pregnancy', 'Stubborn fat deposits', 'Stretch marks and scars', 'Weak muscle tone and pelvic floor (EMSeat)'],
      steps: [['Analysis', 'Free Tanita measurement and a talk about your goals.'], ['Plan', 'We choose treatments and frequency.'], ['Course', 'Usually 1–2 times a week.'], ['Check-up', 'A new measurement and comparison.']],
      sessions: 'LPG and Lipospheres are usually done as a course of 10–12 sessions, twice a week. Cavitation and RF – 6–10 sessions. Results are better if you drink enough water and stay active.',
      before: ['Drink more water on the day of the treatment.', 'Avoid a heavy meal 1–2 hours before cavitation.', 'Tell us about health issues and medication.'],
      after: ['Drink 1.5–2 litres of water a day during the course.', 'Light movement or a walk helps drainage.', 'Limit salt and alcohol.'],
      contra: ['Pregnancy', 'Varicose veins and thrombophlebitis in the area (for LPG)', 'Pacemaker and metal implants (for RF, EMS and cavitation)', 'Heart and kidney disease', 'Cancer'],
      faq: [['Will I lose weight?', 'The treatments shape and tighten, reducing measurements and cellulite. The best results come together with exercise and diet.'], ['How much does a course cost?', 'Prices are per session (see below). Ask us about package prices for a course.']],
    },
  },

  laser: {
    slug: 'laser',
    img: '/img/posts/ig-10.jpg',
    bg: {
      title: 'Диодна лазерна епилация във Варна – Sapphire LS-1200',
      h1: 'Лазерна епилация',
      lead: 'Диоден лазер Sapphire LS-1200 с охлаждане – за трайно намаляване на окосмяването по лицето и тялото, бързо и с минимален дискомфорт.',
      metaDesc: 'Диодна лазерна епилация със Sapphire LS-1200 във Варна – лице, подмишници, бикини, крака и цяло тяло. Цени по зони и онлайн записване.',
      what: 'Диодният лазер разпознава пигмента в космения фоликул и го загрява, без да уврежда кожата около него. Така фоликулът постепенно губи способността си да произвежда нов косъм. Апаратът има вградено охлаждане, което прави процедурата поносима дори в по-чувствителните зони.',
      forWhom: ['Жени и мъже, които искат гладка кожа без бръснене', 'Врастнали косми и раздразнение след бръснене', 'Нежелано окосмяване по лицето', 'Големи зони като крака и гръб'],
      steps: [['Консултация', 'Определяме типа кожа и косъм и правим тест.'], ['Подготовка', 'Зоната трябва да е избръсната 12–24 ч. преди това.'], ['Процедура', 'Бързи импулси с охлаждане – усеща се топлина.'], ['Грижа след това', 'Успокояващ крем и слънцезащита.']],
      sessions: 'Космите растат на цикли, затова са нужни обикновено 6–8 процедури през 4–8 седмици (за лицето – по-често). След серията може да е нужна поддържаща процедура 1–2 пъти годишно.',
      before: ['Избръснете зоната 12–24 часа преди процедурата – не епилирайте с кола маска или епилатор 4 седмици преди това.', 'Без слънце, солариум и автобронзант 2 седмици преди това.', 'Не нанасяйте кремове и дезодорант в деня на процедурата.'],
      after: ['Без слънце и солариум 2 седмици – използвайте SPF 50.', 'Без сауна, басейн и интензивен спорт 24–48 часа.', 'Не скубете космите между процедурите – само бръснене.'],
      contra: ['Бременност и кърмене', 'Тен от слънце или солариум', 'Възпаления, рани или херпес в зоната', 'Фоточувствителни лекарства', 'Много светли, сиви или руси косми (лазерът не ги разпознава)'],
      faq: [['Боли ли лазерната епилация?', 'Усеща се топлина и леко убождане. Благодарение на охлаждането на апарата повечето клиенти я понасят без проблем.'], ['Може ли през лятото?', 'Може за зони, които не са на слънце, ако кожата не е загоряла. За по-сигурен резултат е най-добре серията да се започне през есента.']],
    },
    en: {
      title: 'Diode laser hair removal in Varna – Sapphire LS-1200',
      h1: 'Laser hair removal',
      lead: 'Sapphire LS-1200 diode laser with cooling – long-lasting hair reduction on the face and body, fast and with minimal discomfort.',
      metaDesc: 'Diode laser hair removal with Sapphire LS-1200 in Varna – face, underarms, bikini, legs and full body. Prices per area and online booking.',
      what: 'A diode laser targets the pigment in the hair follicle and heats it without damaging the surrounding skin. Over time the follicle loses its ability to grow new hair. The device has built-in cooling, which makes the treatment comfortable even in sensitive areas.',
      forWhom: ['Women and men who want smooth skin without shaving', 'Ingrown hairs and irritation after shaving', 'Unwanted facial hair', 'Large areas such as legs and back'],
      steps: [['Consultation', 'We check your skin and hair type and do a test patch.'], ['Preparation', 'Shave the area 12–24 hours before.'], ['Treatment', 'Quick pulses with cooling – you feel warmth.'], ['Aftercare', 'Soothing cream and sun protection.']],
      sessions: 'Hair grows in cycles, so 6–8 sessions 4–8 weeks apart are usually needed (more often for the face). After the course a maintenance session once or twice a year may be needed.',
      before: ['Shave the area 12–24 hours before – no waxing or epilating for 4 weeks before.', 'No sun, tanning beds or self-tan for 2 weeks before.', 'No creams or deodorant on the day.'],
      after: ['No sun or tanning beds for 2 weeks – use SPF 50.', 'No sauna, pool or intense sport for 24–48 hours.', 'Do not pluck between sessions – shaving only.'],
      contra: ['Pregnancy and breastfeeding', 'A tan from the sun or tanning beds', 'Inflammation, wounds or cold sores in the area', 'Photosensitising medication', 'Very light, grey or blonde hair (the laser cannot detect it)'],
      faq: [['Does laser hair removal hurt?', 'You feel warmth and a light prick. Thanks to the cooling, most clients tolerate it easily.'], ['Can I do it in summer?', 'Yes, for areas not exposed to the sun and if the skin is not tanned. For the best result, start the course in autumn.']],
    },
  },
};

/* ---------- общи въпроси ---------- */
const FAQ = {
  bg: [
    ['Записване и плащане', [
      ['Как да запиша час?', 'Онлайн от бутона „Запиши час“ – избирате услуга, специалист, ден и час и получавате потвърждение по имейл. Можете и да се обадите или да ни пишете в Messenger.'],
      ['Мога ли да запиша няколко процедури наведнъж?', 'Да. В онлайн записването можете да добавите до 6 процедури в едно посещение – системата сама изчислява общото време и цена.'],
      ['Как се плаща?', 'На място в салона, в брой или с карта (имаме ПОС терминал). Онлайн предплащане не е нужно.'],
      ['Какви са цените?', 'Всички цени са в евро и са публикувани в ценоразписа на сайта. Консултацията и тестовата процедура са безплатни.'],
    ]],
    ['Отмяна и закъснение', [
      ['Как да отменя час?', 'С линка „Отмяна на час“ от имейла за потвърждение или по телефона.'],
      ['До кога мога да отменя безплатно?', 'До 24 часа преди часа. Процедура, отменена в последните 12 часа без основателна причина, се счита за използвана (при пакети).'],
      ['Какво става, ако закъснея?', 'Обадете ни се. Ако закъснението е голямо, може да се наложи процедурата да е по-кратка или да я преместим, за да не чака следващият клиент.'],
    ]],
    ['Процедури', [
      ['Не знам коя процедура ми трябва.', 'Запишете безплатна консултация – ще погледнем кожата или зоната и ще предложим план. Без задължение да продължите.'],
      ['Колко процедури ще ми трябват?', 'Зависи от процедурата и целта. Повечето апаратни процедури дават най-добър резултат в серия – ще ви кажем точния брой на консултацията.'],
      ['Боли ли?', 'Повечето процедури са безболезнени или с лек дискомфорт (топлина, убождане). Винаги регулираме интензитета според вас.'],
      ['Мога ли да правя процедури по време на бременност?', 'Част от процедурите не са подходящи по време на бременност и кърмене. Кажете ни предварително и ще изберем безопасна алтернатива.'],
    ]],
    ['Пакети и ваучери', [
      ['Имате ли пакетни цени?', 'Да. Пакетите се използват в рамките на 6 месеца, а промоционалните – в рамките на 3 месеца.'],
      ['Предлагате ли ваучери за подарък?', 'Да – за сума по ваш избор или за конкретна процедура. Вижте страницата „Ваучери“.'],
    ]],
  ],
  en: [
    ['Booking and payment', [
      ['How do I book?', 'Online with the “Book now” button – choose a service, specialist, day and time and you will get an email confirmation. You can also call or message us on Messenger.'],
      ['Can I book several treatments at once?', 'Yes. You can add up to 6 treatments to one visit – the system calculates the total time and price.'],
      ['How do I pay?', 'At the salon, in cash or by card. No online prepayment is needed.'],
      ['What are the prices?', 'All prices are in euro and listed in the price list on the website. The consultation and test treatment are free.'],
    ]],
    ['Cancelling and being late', [
      ['How do I cancel?', 'Use the “Cancel appointment” link in your confirmation email or call us.'],
      ['Until when can I cancel for free?', 'Up to 24 hours before your appointment. A treatment cancelled within 12 hours without good reason counts as used (for packages).'],
      ['What if I am late?', 'Please call us. If you are very late the treatment may need to be shorter or moved so the next client does not have to wait.'],
    ]],
    ['Treatments', [
      ['I do not know which treatment I need.', 'Book a free consultation – we will look at your skin or the area and suggest a plan, with no obligation.'],
      ['How many sessions will I need?', 'It depends on the treatment and your goal. Most device treatments work best as a course – we will tell you the exact number at the consultation.'],
      ['Does it hurt?', 'Most treatments are painless or slightly uncomfortable (warmth, pricking). We always adjust the intensity to you.'],
      ['Can I have treatments while pregnant?', 'Some treatments are not suitable during pregnancy and breastfeeding. Let us know in advance and we will choose a safe alternative.'],
    ]],
    ['Packages and vouchers', [
      ['Do you have package prices?', 'Yes. Packages are valid for 6 months, promotional packages for 3 months.'],
      ['Do you offer gift vouchers?', 'Yes – for an amount of your choice or for a specific treatment. See the “Gift vouchers” page.'],
    ]],
  ],
};

/* ---------- ваучери ---------- */
const VOUCHERS = {
  amounts: [30, 50, 100, 150],
  bg: {
    title: 'Ваучер за подарък',
    h1: 'Подарете грижа',
    lead: 'Ваучер за Beauty Bar Varna – за сума по ваш избор или за конкретна процедура. Красив подарък за рожден ден, празник или просто така.',
    metaDesc: 'Ваучер за подарък от Beauty Bar Varna – за сума по избор или конкретна процедура. Поръчайте по телефона или в Messenger.',
    amountsTitle: 'Изберете стойност',
    perks: ['Валиден 6 месеца', 'За всички процедури', 'Отпечатан или електронен'],
    custom: 'Друга сума',
    orService: 'или конкретна процедура – например HIFU, почистване на лице или поставяне на мигли.',
    howTitle: 'Как става',
    how: [['Изберете', 'Сума или процедура и за кого е ваучерът.'], ['Свържете се с нас', 'По телефона или в Messenger – ще ви кажем как да го платите.'], ['Вземете го', 'Отпечатан, в плик, от салона – или електронен, за да го изпратите директно.']],
    termsTitle: 'Условия',
    terms: ['Ваучерът е валиден 6 месеца от датата на издаване.', 'Може да се използва за всички процедури в салона.', 'Ако процедурата струва по-малко, остатъкът остава за следващо посещение.', 'Ваучерът не се заменя за пари.'],
    order: 'Поръчай в Messenger', call: 'Обади се',
    msg: 'Здравейте! Искам да поръчам ваучер за подарък на стойност',
  },
  en: {
    title: 'Gift voucher',
    h1: 'Give the gift of care',
    lead: 'A Beauty Bar Varna voucher – for an amount of your choice or for a specific treatment. A lovely gift for a birthday, holiday or just because.',
    metaDesc: 'Beauty Bar Varna gift voucher – for any amount or a specific treatment. Order by phone or on Messenger.',
    amountsTitle: 'Choose a value',
    perks: ['Valid for 6 months', 'For any treatment', 'Printed or digital'],
    custom: 'Other amount',
    orService: 'or a specific treatment – for example HIFU, a facial or lash extensions.',
    howTitle: 'How it works',
    how: [['Choose', 'An amount or a treatment and who the voucher is for.'], ['Contact us', 'By phone or on Messenger – we will tell you how to pay.'], ['Get it', 'Printed, in an envelope, from the salon – or digital, to send straight away.']],
    termsTitle: 'Terms',
    terms: ['The voucher is valid for 6 months from the date of issue.', 'It can be used for any treatment at the salon.', 'If the treatment costs less, the balance stays for your next visit.', 'The voucher cannot be exchanged for cash.'],
    order: 'Order on Messenger', call: 'Call us',
    msg: 'Hello! I would like to order a gift voucher worth',
  },
};

/* ---------- блок „Първо посещение“ на началната страница ---------- */
const FIRST_VISIT = {
  bg: {
    kicker: 'Първо посещение',
    title: 'За първи път при нас?',
    lead: 'Ето какво да очаквате – без изненади.',
    steps: [
      ['Безплатна консултация', 'Разговаряме, оглеждаме кожата или зоната и чуваме какво искате да постигнете.'],
      ['Тестова процедура', 'Също безплатно – за да усетите процедурата, преди да решите.'],
      ['Ясен план и цена', 'Предлагаме процедури и брой сесии. Цената знаете предварително.'],
      ['Без задължение', 'Решавате вие – спокойно, без натиск за пакети.'],
    ],
    cta: 'Запиши час онлайн', faq: 'Често задавани въпроси',
  },
  en: {
    kicker: 'First visit',
    title: 'Coming to us for the first time?',
    lead: 'Here is what to expect – no surprises.',
    steps: [
      ['Free consultation', 'We talk, look at your skin or the area and listen to what you want to achieve.'],
      ['Test treatment', 'Also free – so you can feel the treatment before you decide.'],
      ['A clear plan and price', 'We suggest treatments and the number of sessions. You know the price in advance.'],
      ['No obligation', 'You decide – calmly, with no pressure to buy packages.'],
    ],
    cta: 'Book online', faq: 'Frequently asked questions',
  },
};

module.exports = { PROCEDURES, FAQ, VOUCHERS, FIRST_VISIT };
