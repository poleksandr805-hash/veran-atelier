// All copy of the site in four languages. PL is primary. Demo project: no real business facts.
export type Lang = 'pl' | 'uk' | 'en' | 'ru';
export const LANGS: { id: Lang; label: string; html: string; intl: string }[] = [
  { id: 'pl', label: 'PL', html: 'pl', intl: 'pl-PL' },
  { id: 'uk', label: 'UA', html: 'uk', intl: 'uk-UA' },
  { id: 'en', label: 'EN', html: 'en', intl: 'en-GB' },
  { id: 'ru', label: 'RU', html: 'ru', intl: 'ru-RU' },
];

export type ServiceId = 'women' | 'men' | 'colour' | 'balayage' | 'styling' | 'care' | 'consult';

type Dict = {
  meta: { title: string; description: string };
  nav: { atelier: string; services: string; gallery: string; contact: string; book: string; menu: string; close: string; skip: string };
  hero: { kicker: string; title1: string; title2: string; sub1: string; sub2: string; scroll: string; deco: string };
  atelier: { label: string; title1: string; title2: string; p1: string; p2: string; points: string[] };
  interlude: { line1: string; line2: string };
  services: {
    label: string; title1: string; title2: string; intro: string; from: string; duration: string; min: string; book: string;
    items: Record<ServiceId, { name: string; desc: string }>;
  };
  gallery: { label: string; title1: string; title2: string; open: string; close: string; prev: string; next: string; captions: Record<string, string> };
  experience: { label: string; title1: string; title2: string; steps: { title: string; text: string }[] };
  reserve: { label: string; title: string; text: string; cta: string; mine: string; demo: string };
  contact: {
    label: string; title1: string; title2: string; city: string; hoursLabel: string; hours: [string, string][]; phoneLabel: string; emailLabel: string;
    map: string; demoData: string; book: string;
  };
  footer: { nav: string; langs: string; privacy: string; demo: string; credit: string; top: string; rights: string };
  privacy: { title: string; body: string[]; close: string };
  booking: {
    title: string; demoBadge: string; demoNote: string; close: string; back: string; next: string; step: string; of: string;
    steps: string[];
    chooseService: string; chooseStaff: string; any: string; anyDesc: string; staff: { id: string; role: string; desc: string }[];
    chooseDate: string; closed: string; full: string; chooseTime: string; noSlots: string; timezone: string;
    form: { name: string; phone: string; email: string; notes: string; consent: string; errName: string; errPhone: string; errEmail: string; errConsent: string; required: string };
    review: { title: string; service: string; staff: string; when: string; client: string; price: string; duration: string; confirm: string; edit: string };
    done: { title: string; text: string; code: string; reschedule: string; cancel: string; cancelConfirm: string; cancelled: string; close: string; manage: string; addCal: string };
    slotTaken: string; resched: string; weekdays: string;
  };
};

const pl: Dict = {
  meta: {
    title: 'VÉRAN Atelier — Hair Design & Personal Style, Wrocław',
    description: 'VÉRAN Atelier — butikowe atelier fryzjerskie we Wrocławiu. Strzyżenie, koloryzacja, balayage i stylizacja z indywidualnym podejściem. Projekt demonstracyjny NEXOR STUDIO.',
  },
  nav: { atelier: 'Atelier', services: 'Usługi', gallery: 'Galeria', contact: 'Kontakt', book: 'Umów wizytę', menu: 'Menu', close: 'Zamknij', skip: 'Przejdź do treści' },
  hero: {
    kicker: 'Hair atelier — Wrocław', title1: 'Sztuka', title2: 'precyzji.', sub1: 'Indywidualne podejście.', sub2: 'Ponadczasowy styl.',
    scroll: 'Przewiń', deco: 'VÉRAN',
  },
  atelier: {
    label: '01 — Atelier', title1: 'Piękno tkwi', title2: 'w szczegółach.',
    p1: 'VÉRAN to atelier, w którym fryzura powstaje jak szyty na miarę projekt. Zaczynamy od rozmowy, kształtu twarzy i rytmu Twojego dnia — dopiero potem sięgamy po nożyczki.',
    p2: 'Pracujemy spokojnie, bez pośpiechu i bez szablonów. Precyzyjne cięcie, przemyślany kolor i pielęgnacja, która zostaje z Tobą na długo po wyjściu z salonu.',
    points: ['Konsultacja przed każdą usługą', 'Jedna osoba — jeden fotel — pełna uwaga', 'Kobiety i mężczyźni'],
  },
  interlude: { line1: 'Każde cięcie', line2: 'zaczyna się od rozmowy.' },
  services: {
    label: '02 — Usługi', title1: 'Usługi', title2: 'i rytuały', intro: 'Ceny orientacyjne — końcowa wycena zależy od długości i kondycji włosów. Wybierz usługę, aby zobaczyć szczegóły.',
    from: 'od', duration: 'Czas', min: 'min', book: 'Zarezerwuj',
    items: {
      women: { name: 'Strzyżenie damskie', desc: 'Konsultacja, mycie z masażem, precyzyjne cięcie dopasowane do rysów twarzy i naturalnego układu włosów, modelowanie.' },
      men: { name: 'Strzyżenie męskie', desc: 'Klasyczne lub nowoczesne cięcie nożyczkami i maszynką, wykończenie konturów, stylizacja i wskazówki do codziennej pielęgnacji.' },
      colour: { name: 'Koloryzacja', desc: 'Kolor zaprojektowany pod karnację i styl — od subtelnego odświeżenia po pełną zmianę. Zawiera pielęgnację ochronną.' },
      balayage: { name: 'Balayage', desc: 'Ręcznie malowane rozjaśnienia o miękkim przejściu, które pięknie odrastają. Tonowanie i pielęgnacja w cenie.' },
      styling: { name: 'Modelowanie', desc: 'Fale, gładkie upięcie albo objętość na wyjście — stylizacja dopasowana do okazji i stroju.' },
      care: { name: 'Pielęgnacja włosów', desc: 'Rytuał regenerujący dobrany po diagnozie skóry głowy i włosów: oczyszczanie, odbudowa, nawilżenie.' },
      consult: { name: 'Konsultacja', desc: 'Rozmowa i analiza włosów przed większą zmianą. Wspólnie planujemy cięcie, kolor i pielęgnację.' },
    },
  },
  gallery: {
    label: '03 — Galeria', title1: 'Galeria', title2: 'atelier', open: 'Powiększ zdjęcie', close: 'Zamknij galerię', prev: 'Poprzednie', next: 'Następne',
    captions: { 'basins-row': 'Stanowisko mycia', 'hair-macro-a': 'Faktura — ruch włosa', 'marble-vanity': 'Marmur i ciepłe światło', 'chair-leather': 'Fotel — czarna skóra', 'marble-basin': 'Detal — marmur i szkło', 'tools-towel': 'Narzędzia gotowe do pracy', 'mirror-light': 'Lustro w porannym świetle', 'products-dark': 'Pielęgnacja' },
  },
  experience: {
    label: '04 — Doświadczenie', title1: 'Doświadczenie', title2: 'VÉRAN',
    steps: [
      { title: 'Konsultacja', text: 'Słuchamy, oglądamy włosy w świetle dziennym i ustalamy, czego naprawdę potrzebujesz.' },
      { title: 'Indywidualny dobór', text: 'Dobieramy formę, kolor i produkty do Twojej twarzy, stylu życia i czasu, jaki masz rano.' },
      { title: 'Precyzyjne wykonanie', text: 'Cięcie sekcja po sekcji, kontrola każdej linii. Spokojnie, bez pośpiechu.' },
      { title: 'Finalna stylizacja', text: 'Wykończenie i krótka instrukcja, jak samodzielnie odtworzyć efekt w domu.' },
    ],
  },
  reserve: {
    label: '05 — Rezerwacja', title: 'Czas na zmianę.', text: 'Wybierz usługę, specjalistę i dogodny termin. Rezerwacja zajmuje mniej niż minutę.',
    cta: 'Umów wizytę', mine: 'Twoja rezerwacja', demo: 'Rezerwacja demonstracyjna — żadne dane nie są wysyłane.',
  },
  contact: {
    label: '06 — Kontakt', title1: 'Do zobaczenia', title2: 'we Wrocławiu.', city: 'Wrocław, Polska', hoursLabel: 'Godziny otwarcia',
    hours: [['Wt — Pt', '10:00 — 20:00'], ['Sobota', '09:00 — 16:00'], ['Nd — Pn', 'zamknięte']],
    phoneLabel: 'Telefon', emailLabel: 'E-mail', map: 'Otwórz mapę Wrocławia', demoData: 'Dane kontaktowe i godziny są demonstracyjne.', book: 'Umów wizytę',
  },
  footer: {
    nav: 'Nawigacja', langs: 'Język', privacy: 'Polityka prywatności', demo: 'Projekt demonstracyjny — fikcyjna marka, bez realnej działalności.',
    credit: 'Designed & Developed by', top: 'Do góry', rights: 'Wszystkie zdjęcia: Unsplash License.',
  },
  privacy: {
    title: 'Polityka prywatności (demo)',
    body: [
      'To jest strona demonstracyjna studia NEXOR STUDIO. Marka VÉRAN Atelier jest fikcyjna.',
      'Formularz rezerwacji działa wyłącznie w Twojej przeglądarce. Wpisane dane są zapisywane tylko lokalnie (localStorage) i nie są przesyłane na żaden serwer.',
      'Strona nie używa plików cookie reklamowych ani narzędzi analitycznych. Możesz usunąć zapisane dane, anulując rezerwację lub czyszcząc dane strony w przeglądarce.',
    ],
    close: 'Zamknij',
  },
  booking: {
    title: 'Umów wizytę', demoBadge: 'Demo', demoNote: 'Rezerwacja demonstracyjna: nie wysyłamy e-maili ani SMS, dane zostają w tej przeglądarce.',
    close: 'Zamknij', back: 'Wstecz', next: 'Dalej', step: 'Krok', of: 'z',
    steps: ['Usługa', 'Specjalista', 'Data', 'Godzina', 'Dane', 'Podsumowanie', 'Potwierdzenie'],
    chooseService: 'Wybierz usługę', chooseStaff: 'Wybierz specjalistę', any: 'Dowolny specjalista', anyDesc: 'Pierwszy wolny termin',
    staff: [
      { id: 's1', role: 'Stylista senior', desc: 'Cięcie, kolor, balayage' },
      { id: 's2', role: 'Specjalista koloryzacji', desc: 'Koloryzacja, balayage, pielęgnacja' },
      { id: 's3', role: 'Stylista', desc: 'Cięcie, modelowanie, pielęgnacja' },
    ],
    chooseDate: 'Wybierz datę', closed: 'zamknięte', full: 'brak wolnych terminów', chooseTime: 'Wybierz godzinę', noSlots: 'Brak wolnych terminów tego dnia. Wybierz inną datę.',
    timezone: 'Strefa czasowa: Europa/Warszawa',
    form: {
      name: 'Imię i nazwisko', phone: 'Telefon', email: 'E-mail', notes: 'Uwagi (opcjonalnie)',
      consent: 'Rozumiem, że to rezerwacja demonstracyjna, a dane zostają tylko w mojej przeglądarce.',
      errName: 'Podaj imię — same litery, min. 2.', errPhone: 'Podaj poprawny numer telefonu, np. +48 512 345 678.', errEmail: 'Podaj poprawny adres e-mail.', errConsent: 'Zaznacz zgodę, aby kontynuować.', required: 'wymagane',
    },
    review: { title: 'Sprawdź szczegóły', service: 'Usługa', staff: 'Specjalista', when: 'Termin', client: 'Dane', price: 'Cena', duration: 'Czas trwania', confirm: 'Potwierdź rezerwację', edit: 'Zmień' },
    done: {
      title: 'Do zobaczenia.', text: 'Twoja wizyta (demo) została zapisana w tej przeglądarce.', code: 'Kod rezerwacji', reschedule: 'Przenieś wizytę', cancel: 'Anuluj wizytę',
      cancelConfirm: 'Na pewno anulować tę wizytę?', cancelled: 'Wizyta została anulowana.', close: 'Zamknij', manage: 'Zarządzaj', addCal: 'Dodaj do kalendarza (.ics)',
    },
    slotTaken: 'Ten termin został właśnie zajęty. Wybierz inną godzinę.', resched: 'Przenoszenie wizyty', weekdays: 'Pn,Wt,Śr,Cz,Pt,So,Nd',
  },
};

const uk: Dict = {
  meta: {
    title: 'VÉRAN Atelier — Hair Design & Personal Style, Вроцлав',
    description: 'VÉRAN Atelier — бутикове перукарське ательє у Вроцлаві. Стрижка, фарбування, балаяж і стилізація з індивідуальним підходом. Демонстраційний проєкт NEXOR STUDIO.',
  },
  nav: { atelier: 'Ательє', services: 'Послуги', gallery: 'Галерея', contact: 'Контакти', book: 'Записатися', menu: 'Меню', close: 'Закрити', skip: 'Перейти до змісту' },
  hero: { kicker: 'Перукарське ательє — Вроцлав', title1: 'Мистецтво', title2: 'точності.', sub1: 'Індивідуальний підхід.', sub2: 'Позачасовий стиль.', scroll: 'Гортайте', deco: 'VÉRAN' },
  atelier: {
    label: '01 — Ательє', title1: 'Краса —', title2: 'у деталях.',
    p1: 'VÉRAN — ательє, де зачіска створюється як річ, пошита на замовлення. Ми починаємо з розмови, форми обличчя та ритму вашого дня — і лише потім беремо ножиці.',
    p2: 'Працюємо спокійно, без поспіху й без шаблонів. Точна стрижка, продуманий колір і догляд, який залишається з вами надовго після візиту.',
    points: ['Консультація перед кожною послугою', 'Одна людина — одне крісло — повна увага', 'Для жінок і чоловіків'],
  },
  interlude: { line1: 'Кожна стрижка', line2: 'починається з розмови.' },
  services: {
    label: '02 — Послуги', title1: 'Послуги', title2: 'та ритуали', intro: 'Ціни орієнтовні — остаточна вартість залежить від довжини та стану волосся. Натисніть на послугу, щоб побачити деталі.',
    from: 'від', duration: 'Тривалість', min: 'хв', book: 'Записатися',
    items: {
      women: { name: 'Жіноча стрижка', desc: 'Консультація, миття з масажем, точна стрижка відповідно до рис обличчя та природного росту волосся, укладка.' },
      men: { name: 'Чоловіча стрижка', desc: 'Класична або сучасна стрижка ножицями й машинкою, оформлення контурів, укладка та поради щодо щоденного догляду.' },
      colour: { name: 'Фарбування', desc: 'Колір, підібраний під тон шкіри та стиль — від делікатного оновлення до повної зміни. Включає захисний догляд.' },
      balayage: { name: 'Балаяж', desc: 'Освітлення вручну з м’яким переходом, яке красиво відростає. Тонування та догляд включено.' },
      styling: { name: 'Укладка', desc: 'Хвилі, гладка зачіска чи об’єм на вихід — стилізація під подію та образ.' },
      care: { name: 'Догляд за волоссям', desc: 'Відновлювальний ритуал після діагностики шкіри голови та волосся: очищення, відновлення, зволоження.' },
      consult: { name: 'Консультація', desc: 'Розмова та аналіз волосся перед великою зміною. Разом плануємо стрижку, колір і догляд.' },
    },
  },
  gallery: {
    label: '03 — Галерея', title1: 'Галерея', title2: 'ательє', open: 'Збільшити фото', close: 'Закрити галерею', prev: 'Попереднє', next: 'Наступне',
    captions: { 'basins-row': 'Зона миття', 'hair-macro-a': 'Фактура — рух волосся', 'marble-vanity': 'Мармур і тепле світло', 'chair-leather': 'Крісло — чорна шкіра', 'marble-basin': 'Деталь — мармур і скло', 'tools-towel': 'Інструменти, готові до роботи', 'mirror-light': 'Дзеркало в ранковому світлі', 'products-dark': 'Догляд' },
  },
  experience: {
    label: '04 — Досвід', title1: 'Досвід', title2: 'VÉRAN',
    steps: [
      { title: 'Консультація', text: 'Слухаємо, оглядаємо волосся при денному світлі й визначаємо, що вам справді потрібно.' },
      { title: 'Індивідуальний підбір', text: 'Підбираємо форму, колір і засоби під ваше обличчя, спосіб життя та час, який у вас є зранку.' },
      { title: 'Точне виконання', text: 'Стрижка секція за секцією, контроль кожної лінії. Спокійно, без поспіху.' },
      { title: 'Фінальна стилізація', text: 'Завершення образу й коротка інструкція, як відтворити результат удома.' },
    ],
  },
  reserve: { label: '05 — Запис', title: 'Час змін.', text: 'Оберіть послугу, спеціаліста й зручний час. Запис займає менше хвилини.', cta: 'Записатися', mine: 'Ваш запис', demo: 'Демонстраційний запис — жодні дані не надсилаються.' },
  contact: {
    label: '06 — Контакти', title1: 'До зустрічі', title2: 'у Вроцлаві.', city: 'Вроцлав, Польща', hoursLabel: 'Години роботи',
    hours: [['Вт — Пт', '10:00 — 20:00'], ['Субота', '09:00 — 16:00'], ['Нд — Пн', 'зачинено']],
    phoneLabel: 'Телефон', emailLabel: 'E-mail', map: 'Відкрити карту Вроцлава', demoData: 'Контакти та години роботи демонстраційні.', book: 'Записатися',
  },
  footer: { nav: 'Навігація', langs: 'Мова', privacy: 'Політика конфіденційності', demo: 'Демонстраційний проєкт — вигаданий бренд без реальної діяльності.', credit: 'Designed & Developed by', top: 'Нагору', rights: 'Усі фото: Unsplash License.' },
  privacy: {
    title: 'Політика конфіденційності (демо)',
    body: [
      'Це демонстраційний сайт студії NEXOR STUDIO. Бренд VÉRAN Atelier вигаданий.',
      'Форма запису працює лише у вашому браузері. Введені дані зберігаються тільки локально (localStorage) і не передаються на жоден сервер.',
      'Сайт не використовує рекламних cookie та аналітики. Видалити збережені дані можна, скасувавши запис або очистивши дані сайту в браузері.',
    ],
    close: 'Закрити',
  },
  booking: {
    title: 'Запис на візит', demoBadge: 'Демо', demoNote: 'Демонстраційний запис: ми не надсилаємо e-mail чи SMS, дані залишаються в цьому браузері.',
    close: 'Закрити', back: 'Назад', next: 'Далі', step: 'Крок', of: 'з',
    steps: ['Послуга', 'Спеціаліст', 'Дата', 'Час', 'Дані', 'Перевірка', 'Підтвердження'],
    chooseService: 'Оберіть послугу', chooseStaff: 'Оберіть спеціаліста', any: 'Будь-який спеціаліст', anyDesc: 'Найближчий вільний час',
    staff: [
      { id: 's1', role: 'Старший стиліст', desc: 'Стрижка, колір, балаяж' },
      { id: 's2', role: 'Колорист', desc: 'Фарбування, балаяж, догляд' },
      { id: 's3', role: 'Стиліст', desc: 'Стрижка, укладка, догляд' },
    ],
    chooseDate: 'Оберіть дату', closed: 'зачинено', full: 'немає вільного часу', chooseTime: 'Оберіть час', noSlots: 'Цього дня вільного часу немає. Оберіть іншу дату.', timezone: 'Час: Європа/Варшава',
    form: {
      name: 'Ім’я та прізвище', phone: 'Телефон', email: 'E-mail', notes: 'Коментар (необов’язково)', consent: 'Я розумію, що це демонстраційний запис, а дані залишаються лише в моєму браузері.',
      errName: 'Вкажіть ім’я — лише літери, мін. 2.', errPhone: 'Вкажіть коректний номер телефону, напр. +48 512 345 678.', errEmail: 'Вкажіть коректну адресу e-mail.', errConsent: 'Позначте згоду, щоб продовжити.', required: 'обов’язково',
    },
    review: { title: 'Перевірте деталі', service: 'Послуга', staff: 'Спеціаліст', when: 'Дата й час', client: 'Дані', price: 'Ціна', duration: 'Тривалість', confirm: 'Підтвердити запис', edit: 'Змінити' },
    done: {
      title: 'До зустрічі.', text: 'Ваш візит (демо) збережено в цьому браузері.', code: 'Код запису', reschedule: 'Перенести візит', cancel: 'Скасувати візит',
      cancelConfirm: 'Точно скасувати цей візит?', cancelled: 'Візит скасовано.', close: 'Закрити', manage: 'Керувати', addCal: 'Додати в календар (.ics)',
    },
    slotTaken: 'Цей час щойно зайняли. Оберіть інший.', resched: 'Перенесення візиту', weekdays: 'Пн,Вт,Ср,Чт,Пт,Сб,Нд',
  },
};

const en: Dict = {
  meta: {
    title: 'VÉRAN Atelier — Hair Design & Personal Style, Wrocław',
    description: 'VÉRAN Atelier — a boutique hair atelier in Wrocław. Cuts, colour, balayage and styling with a personal approach. A NEXOR STUDIO demo project.',
  },
  nav: { atelier: 'Atelier', services: 'Services', gallery: 'Gallery', contact: 'Contact', book: 'Book a visit', menu: 'Menu', close: 'Close', skip: 'Skip to content' },
  hero: { kicker: 'Hair atelier — Wrocław', title1: 'The art', title2: 'of precision.', sub1: 'A personal approach.', sub2: 'Timeless style.', scroll: 'Scroll', deco: 'VÉRAN' },
  atelier: {
    label: '01 — Atelier', title1: 'Beauty lives', title2: 'in the details.',
    p1: 'VÉRAN is an atelier where a haircut is made like a bespoke garment. We begin with a conversation, the shape of your face and the rhythm of your day — only then do we pick up the shears.',
    p2: 'We work calmly, without rush and without templates. A precise cut, considered colour and care that stays with you long after you leave the chair.',
    points: ['A consultation before every service', 'One person — one chair — full attention', 'For women and men'],
  },
  interlude: { line1: 'Every cut', line2: 'begins with a conversation.' },
  services: {
    label: '02 — Services', title1: 'Services', title2: '& rituals', intro: 'Indicative prices — the final quote depends on hair length and condition. Select a service to see the details.',
    from: 'from', duration: 'Duration', min: 'min', book: 'Book',
    items: {
      women: { name: 'Women’s haircut', desc: 'Consultation, wash with scalp massage, a precise cut shaped to your features and natural fall, blow-dry.' },
      men: { name: 'Men’s haircut', desc: 'Classic or contemporary scissor and clipper cut, clean outlines, styling and advice for everyday care.' },
      colour: { name: 'Colour', desc: 'Colour designed for your skin tone and style — from a subtle refresh to a full change. Protective care included.' },
      balayage: { name: 'Balayage', desc: 'Hand-painted lightening with a soft blend that grows out beautifully. Toning and care included.' },
      styling: { name: 'Styling', desc: 'Waves, a sleek up-do or volume for the evening — styling matched to the occasion and the outfit.' },
      care: { name: 'Hair care ritual', desc: 'A restorative ritual chosen after a scalp and hair diagnosis: cleanse, rebuild, hydrate.' },
      consult: { name: 'Consultation', desc: 'A conversation and hair analysis before a bigger change. Together we plan the cut, colour and care.' },
    },
  },
  gallery: {
    label: '03 — Gallery', title1: 'The atelier', title2: 'gallery', open: 'Enlarge photo', close: 'Close gallery', prev: 'Previous', next: 'Next',
    captions: { 'basins-row': 'Wash station', 'hair-macro-a': 'Texture — movement', 'marble-vanity': 'Marble and warm light', 'chair-leather': 'Chair — black leather', 'marble-basin': 'Detail — marble and glass', 'tools-towel': 'Tools, laid out', 'mirror-light': 'Mirror in morning light', 'products-dark': 'Care' },
  },
  experience: {
    label: '04 — Experience', title1: 'The VÉRAN', title2: 'experience',
    steps: [
      { title: 'Consultation', text: 'We listen, look at your hair in daylight and agree on what you really need.' },
      { title: 'Individual selection', text: 'We choose the shape, colour and products for your face, your lifestyle and the time you have in the morning.' },
      { title: 'Precise execution', text: 'Section by section, every line checked. Calmly, without rush.' },
      { title: 'Final styling', text: 'The finish, plus a short guide to recreating the look at home.' },
    ],
  },
  reserve: { label: '05 — Booking', title: 'Time for a change.', text: 'Choose a service, a specialist and a time that suits you. Booking takes less than a minute.', cta: 'Book a visit', mine: 'Your booking', demo: 'Demo booking — no data is sent anywhere.' },
  contact: {
    label: '06 — Contact', title1: 'See you', title2: 'in Wrocław.', city: 'Wrocław, Poland', hoursLabel: 'Opening hours',
    hours: [['Tue — Fri', '10:00 — 20:00'], ['Saturday', '09:00 — 16:00'], ['Sun — Mon', 'closed']],
    phoneLabel: 'Phone', emailLabel: 'E-mail', map: 'Open the map of Wrocław', demoData: 'Contact details and hours are for demonstration only.', book: 'Book a visit',
  },
  footer: { nav: 'Navigation', langs: 'Language', privacy: 'Privacy policy', demo: 'Demo project — a fictional brand with no real business.', credit: 'Designed & Developed by', top: 'Back to top', rights: 'All photos: Unsplash License.' },
  privacy: {
    title: 'Privacy policy (demo)',
    body: [
      'This is a demonstration website by NEXOR STUDIO. The VÉRAN Atelier brand is fictional.',
      'The booking form runs only in your browser. Anything you enter is stored locally (localStorage) and is never sent to a server.',
      'The site uses no advertising cookies or analytics. You can remove stored data by cancelling your booking or clearing site data in your browser.',
    ],
    close: 'Close',
  },
  booking: {
    title: 'Book a visit', demoBadge: 'Demo', demoNote: 'Demo booking: we send no e-mails or texts, your data stays in this browser.',
    close: 'Close', back: 'Back', next: 'Next', step: 'Step', of: 'of',
    steps: ['Service', 'Specialist', 'Date', 'Time', 'Details', 'Review', 'Confirmation'],
    chooseService: 'Choose a service', chooseStaff: 'Choose a specialist', any: 'Any specialist', anyDesc: 'First available time',
    staff: [
      { id: 's1', role: 'Senior Stylist', desc: 'Cut, colour, balayage' },
      { id: 's2', role: 'Colour Specialist', desc: 'Colour, balayage, care' },
      { id: 's3', role: 'Stylist', desc: 'Cut, styling, care' },
    ],
    chooseDate: 'Choose a date', closed: 'closed', full: 'fully booked', chooseTime: 'Choose a time', noSlots: 'No free times on this day. Please choose another date.', timezone: 'Time zone: Europe/Warsaw',
    form: {
      name: 'Full name', phone: 'Phone', email: 'E-mail', notes: 'Notes (optional)', consent: 'I understand this is a demo booking and my data stays only in my browser.',
      errName: 'Enter your name — letters only, min. 2.', errPhone: 'Enter a valid phone number, e.g. +48 512 345 678.', errEmail: 'Enter a valid e-mail address.', errConsent: 'Tick the box to continue.', required: 'required',
    },
    review: { title: 'Check the details', service: 'Service', staff: 'Specialist', when: 'Date & time', client: 'Details', price: 'Price', duration: 'Duration', confirm: 'Confirm booking', edit: 'Change' },
    done: {
      title: 'See you soon.', text: 'Your (demo) visit has been saved in this browser.', code: 'Booking code', reschedule: 'Reschedule', cancel: 'Cancel visit',
      cancelConfirm: 'Cancel this visit?', cancelled: 'The visit has been cancelled.', close: 'Close', manage: 'Manage', addCal: 'Add to calendar (.ics)',
    },
    slotTaken: 'This time has just been taken. Please choose another.', resched: 'Rescheduling', weekdays: 'Mo,Tu,We,Th,Fr,Sa,Su',
  },
};

const ru: Dict = {
  meta: {
    title: 'VÉRAN Atelier — Hair Design & Personal Style, Вроцлав',
    description: 'VÉRAN Atelier — бутиковое парикмахерское ателье во Вроцлаве. Стрижка, окрашивание, балаяж и укладка с индивидуальным подходом. Демонстрационный проект NEXOR STUDIO.',
  },
  nav: { atelier: 'Ателье', services: 'Услуги', gallery: 'Галерея', contact: 'Контакты', book: 'Записаться', menu: 'Меню', close: 'Закрыть', skip: 'Перейти к содержанию' },
  hero: { kicker: 'Парикмахерское ателье — Вроцлав', title1: 'Искусство', title2: 'точности.', sub1: 'Индивидуальный подход.', sub2: 'Вне времени.', scroll: 'Листайте', deco: 'VÉRAN' },
  atelier: {
    label: '01 — Ателье', title1: 'Красота —', title2: 'в деталях.',
    p1: 'VÉRAN — ателье, где причёска создаётся как вещь, сшитая на заказ. Мы начинаем с разговора, формы лица и ритма вашего дня — и только потом берём ножницы.',
    p2: 'Работаем спокойно, без спешки и без шаблонов. Точная стрижка, продуманный цвет и уход, который остаётся с вами надолго после визита.',
    points: ['Консультация перед каждой услугой', 'Один человек — одно кресло — полное внимание', 'Для женщин и мужчин'],
  },
  interlude: { line1: 'Каждая стрижка', line2: 'начинается с разговора.' },
  services: {
    label: '02 — Услуги', title1: 'Услуги', title2: 'и ритуалы', intro: 'Цены ориентировочные — итоговая стоимость зависит от длины и состояния волос. Нажмите на услугу, чтобы увидеть детали.',
    from: 'от', duration: 'Длительность', min: 'мин', book: 'Записаться',
    items: {
      women: { name: 'Женская стрижка', desc: 'Консультация, мытьё с массажем, точная стрижка по чертам лица и естественному росту волос, укладка.' },
      men: { name: 'Мужская стрижка', desc: 'Классическая или современная стрижка ножницами и машинкой, оформление контуров, укладка и советы по уходу.' },
      colour: { name: 'Окрашивание', desc: 'Цвет, подобранный под тон кожи и стиль — от деликатного обновления до полной смены. Включает защитный уход.' },
      balayage: { name: 'Балаяж', desc: 'Осветление вручную с мягким переходом, которое красиво отрастает. Тонирование и уход включены.' },
      styling: { name: 'Укладка', desc: 'Волны, гладкая причёска или объём на выход — укладка под событие и образ.' },
      care: { name: 'Уход за волосами', desc: 'Восстанавливающий ритуал после диагностики кожи головы и волос: очищение, восстановление, увлажнение.' },
      consult: { name: 'Консультация', desc: 'Разговор и анализ волос перед большой переменой. Вместе планируем стрижку, цвет и уход.' },
    },
  },
  gallery: {
    label: '03 — Галерея', title1: 'Галерея', title2: 'ателье', open: 'Увеличить фото', close: 'Закрыть галерею', prev: 'Предыдущее', next: 'Следующее',
    captions: { 'basins-row': 'Зона мытья', 'hair-macro-a': 'Фактура — движение волос', 'marble-vanity': 'Мрамор и тёплый свет', 'chair-leather': 'Кресло — чёрная кожа', 'marble-basin': 'Деталь — мрамор и стекло', 'tools-towel': 'Инструменты, готовые к работе', 'mirror-light': 'Зеркало в утреннем свете', 'products-dark': 'Уход' },
  },
  experience: {
    label: '04 — Опыт', title1: 'Опыт', title2: 'VÉRAN',
    steps: [
      { title: 'Консультация', text: 'Слушаем, смотрим волосы при дневном свете и определяем, что вам действительно нужно.' },
      { title: 'Индивидуальный подбор', text: 'Подбираем форму, цвет и средства под ваше лицо, образ жизни и время, которое есть у вас утром.' },
      { title: 'Точное исполнение', text: 'Стрижка секция за секцией, контроль каждой линии. Спокойно, без спешки.' },
      { title: 'Финальная укладка', text: 'Завершение образа и короткая инструкция, как повторить результат дома.' },
    ],
  },
  reserve: { label: '05 — Запись', title: 'Время перемен.', text: 'Выберите услугу, специалиста и удобное время. Запись занимает меньше минуты.', cta: 'Записаться', mine: 'Ваша запись', demo: 'Демонстрационная запись — никакие данные не отправляются.' },
  contact: {
    label: '06 — Контакты', title1: 'До встречи', title2: 'во Вроцлаве.', city: 'Вроцлав, Польша', hoursLabel: 'Часы работы',
    hours: [['Вт — Пт', '10:00 — 20:00'], ['Суббота', '09:00 — 16:00'], ['Вс — Пн', 'закрыто']],
    phoneLabel: 'Телефон', emailLabel: 'E-mail', map: 'Открыть карту Вроцлава', demoData: 'Контакты и часы работы демонстрационные.', book: 'Записаться',
  },
  footer: { nav: 'Навигация', langs: 'Язык', privacy: 'Политика конфиденциальности', demo: 'Демонстрационный проект — вымышленный бренд без реальной деятельности.', credit: 'Designed & Developed by', top: 'Наверх', rights: 'Все фото: Unsplash License.' },
  privacy: {
    title: 'Политика конфиденциальности (демо)',
    body: [
      'Это демонстрационный сайт студии NEXOR STUDIO. Бренд VÉRAN Atelier вымышленный.',
      'Форма записи работает только в вашем браузере. Введённые данные хранятся локально (localStorage) и не передаются ни на какой сервер.',
      'Сайт не использует рекламные cookie и аналитику. Удалить сохранённые данные можно, отменив запись или очистив данные сайта в браузере.',
    ],
    close: 'Закрыть',
  },
  booking: {
    title: 'Запись на визит', demoBadge: 'Демо', demoNote: 'Демонстрационная запись: мы не отправляем e-mail и SMS, данные остаются в этом браузере.',
    close: 'Закрыть', back: 'Назад', next: 'Далее', step: 'Шаг', of: 'из',
    steps: ['Услуга', 'Специалист', 'Дата', 'Время', 'Данные', 'Проверка', 'Подтверждение'],
    chooseService: 'Выберите услугу', chooseStaff: 'Выберите специалиста', any: 'Любой специалист', anyDesc: 'Ближайшее свободное время',
    staff: [
      { id: 's1', role: 'Старший стилист', desc: 'Стрижка, цвет, балаяж' },
      { id: 's2', role: 'Колорист', desc: 'Окрашивание, балаяж, уход' },
      { id: 's3', role: 'Стилист', desc: 'Стрижка, укладка, уход' },
    ],
    chooseDate: 'Выберите дату', closed: 'закрыто', full: 'нет свободного времени', chooseTime: 'Выберите время', noSlots: 'В этот день свободного времени нет. Выберите другую дату.', timezone: 'Время: Европа/Варшава',
    form: {
      name: 'Имя и фамилия', phone: 'Телефон', email: 'E-mail', notes: 'Комментарий (необязательно)', consent: 'Я понимаю, что это демонстрационная запись, а данные остаются только в моём браузере.',
      errName: 'Укажите имя — только буквы, мин. 2.', errPhone: 'Укажите корректный номер телефона, напр. +48 512 345 678.', errEmail: 'Укажите корректный адрес e-mail.', errConsent: 'Отметьте согласие, чтобы продолжить.', required: 'обязательно',
    },
    review: { title: 'Проверьте детали', service: 'Услуга', staff: 'Специалист', when: 'Дата и время', client: 'Данные', price: 'Цена', duration: 'Длительность', confirm: 'Подтвердить запись', edit: 'Изменить' },
    done: {
      title: 'До встречи.', text: 'Ваш визит (демо) сохранён в этом браузере.', code: 'Код записи', reschedule: 'Перенести визит', cancel: 'Отменить визит',
      cancelConfirm: 'Точно отменить этот визит?', cancelled: 'Визит отменён.', close: 'Закрыть', manage: 'Управлять', addCal: 'Добавить в календарь (.ics)',
    },
    slotTaken: 'Это время только что заняли. Выберите другое.', resched: 'Перенос визита', weekdays: 'Пн,Вт,Ср,Чт,Пт,Сб,Вс',
  },
};

export const DICTS: Record<Lang, Dict> = { pl, uk, en, ru };
export type T = Dict;
