/* =========================================================================
   1-core.js — yordamchilar, saqlash, tarjimalar, savat, umumiy komponentlar
   ========================================================================= */

/* ---------- Kichik yordamchilar ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, c = 'size-5') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(window.ICONS || {})[n] || ''}</svg>`;
const pad = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDate = ts => { const d = new Date(ts); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const debounce = (fn, ms) => { let tm; return (...a) => { clearTimeout(tm); tm = setTimeout(() => fn(...a), ms); }; };

/* Tugma va maydon uslublari (Tailwind klasslari) */
const BTN = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50';
const BTN1 = BTN + ' h-12 bg-brand-600 px-5 text-white hover:bg-brand-700 active:bg-brand-800';
const BTN2 = BTN + ' h-12 border border-line bg-white px-5 text-ink hover:border-brand-600 hover:text-brand-700';
const BTN3 = BTN + ' h-12 bg-sale-600 px-5 text-white hover:bg-sale-700';
const FIELD = 'block w-full rounded-xl border border-line bg-white px-4 text-base text-ink placeholder:text-muted/70 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 aria-[invalid=true]:border-sale-500';
const INPUT = FIELD + ' h-12';
const AREA = FIELD + ' py-3';

/* ---------- Brauzerda saqlash (localStorage). Bo'lmasa ham sayt ishlaydi ---------- */
const KEY = 'sbm-demo-v1';
const store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
let warned = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); }
  catch { if (!warned) { warned = true; toast(t('noStorage'), 'warn'); } }
}

/* ---------- Tarjimalar ---------- */
let L = store.lang === 'ru' ? 'ru' : 'uz';
const T = {
  uz: {
    sum: 'so‘m', home: 'Bosh sahifa', catalog: 'Katalog', cart: 'Savat', contacts: 'Aloqa', account: 'Kabinet', login: 'Kirish', register: 'Ro‘yxatdan o‘tish', logout: 'Chiqish',
    navDelivery: 'Yetkazib berish va qaytarish', navAbout: 'Biz haqimizda',
    searchPh: 'Mahsulot yoki kategoriyani qidiring', find: 'Izlash',
    demoStrip: 'Bu demo-versiya: mahsulotlar va narxlar namunaviy, buyurtmalar hech qayerga yuborilmaydi.', demoAdmin: 'Admin panelni ko‘rish →',
    demoNote: 'Demo-versiya · rasmlar va narxlar namunaviy',
    promos: 'Aksiyalar', prev: 'Oldingi', next: 'Keyingi',
    perk1: 'Toshkent bo‘ylab yetkazib berish', perk1s: 'Kuryer eshigingizgacha olib keladi', perk2: 'Qulay to‘lov', perk2s: 'Naqd pul yoki karta orqali',
    perk3: 'Sifat kafolati', perk3s: 'Almashtirish va qaytarish', perk4: 'Ish vaqti',
    categories: 'Kategoriyalar', allCatalog: 'Butun katalog', seeAll: 'Barchasi', newArrivals: 'Yangi mahsulotlar', bestsellers: 'Ko‘p sotilganlar', onSale: 'Chegirmadagi mahsulotlar',
    visitTitle: 'Do‘konimizga tashrif buyuring', visitText: 'Mahsulotlarni jonli ko‘rib sotib olishingiz yoki saytda buyurtma berib, do‘kondan olib ketishingiz mumkin.', howToGet: 'Qanday borish mumkin',
    badgeNew: 'Yangi', outOfStock: 'Omborda yo‘q', soldOut: 'Tugagan', choose: 'Tanlash', toCart: 'Savatga', added: 'Savatga qo‘shildi', goCart: 'Savatga o‘tish', maxStock: 'Omborda faqat {0} dona bor',
    inStock: 'Omborda bor', lowStock: 'Kam qoldi: {0} dona', sku: 'Artikul', youSave: 'Tejaysiz: {0}', size: 'O‘lcham', color: 'Rang', addToCart: 'Savatga qo‘shish',
    chooseSize: 'Avval o‘lchamni tanlang', chooseColor: 'Avval rangni tanlang', description: 'Tavsif', specs: 'Xususiyatlar', similar: 'O‘xshash mahsulotlar', photos: 'Mahsulot rasmlari', photo: 'Rasm',
    infoDelivery: 'Toshkent bo‘ylab yetkazib berish', infoPickup: 'Do‘kondan olib ketish — bepul', infoPay: 'Naqd yoki karta orqali to‘lov', infoReturn: 'Almashtirish va qaytarish',
    filters: 'Filtrlar', close: 'Yopish', price: 'Narx', from: 'dan', to: 'gacha', brand: 'Brend', availability: 'Mavjudligi', onlyInStock: 'Faqat omborda borlari', onlySale: 'Faqat chegirmadagilar',
    reset: 'Tozalash', showN: 'Ko‘rsatish ({0})', sortBy: 'Saralash:', sortPop: 'Ommabop', sortCheap: 'Avval arzonlari', sortExp: 'Avval qimmatlari', sortNew: 'Avval yangilari',
    nProducts: '{0} ta mahsulot', all: 'Hammasi', pages: 'Sahifalar', noResults: 'Hech narsa topilmadi', noResultsText: 'Filtrlarni o‘zgartirib ko‘ring yoki boshqa so‘z bilan qidiring.',
    searchTitle: 'Qidiruv', searchFor: '«{0}» bo‘yicha natijalar', searchEmpty: 'Qidirish uchun so‘z kiriting', allResults: 'Barcha natijalar ({0})', inCategory: 'Kategoriya',
    cartEmpty: 'Savatingiz hozircha bo‘sh', cartEmptyText: 'Katalogdan kerakli mahsulotlarni tanlang — ular shu yerda paydo bo‘ladi.', startShopping: 'Xaridni boshlash',
    checkout: 'Rasmiylashtirish', clearCart: 'Savatni tozalash', clearCartQ: 'Savatdagi barcha mahsulotlar o‘chirilsinmi?', remove: 'O‘chirish', removed: 'Savatdan o‘chirildi',
    yourOrder: 'Buyurtmangiz', itemsN: 'Mahsulotlar ({0})', discount: 'Chegirma', delivery: 'Yetkazib berish', deliveryByOperator: 'operator aytadi', total: 'Jami', cancel: 'Bekor qilish',
    checkoutTitle: 'Buyurtmani rasmiylashtirish', coLoginHint: 'Kabinetga kirsangiz, ma’lumotlaringiz avtomatik to‘ldiriladi va buyurtmalar tarixi saqlanadi.',
    coContacts: 'Aloqa ma’lumotlari', coDelivery: 'Qabul qilish usuli', coPayment: 'To‘lov usuli', coComment: 'Izoh',
    fName: 'Ism va familiya', fNamePh: 'Masalan, Aziza Karimova', fPhone: 'Telefon raqami', fAddress: 'Yetkazib berish manzili', fAddressPh: 'Tuman, ko‘cha, uy va xonadon raqami',
    fLandmark: 'Mo‘ljal (ixtiyoriy)', fLandmarkPh: 'Masalan, maktab yonida', fCommentPh: 'Qo‘shimcha ma’lumot: qulay vaqt, qavat, domofon kodi…',
    dDelivery: 'Yetkazib berish', dDeliveryS: 'Toshkent bo‘ylab · narxini operator aytadi', dPickup: 'Do‘kondan olib ketish',
    pCash: 'Naqd pul', pCashS: 'Qabul qilganda to‘lash', pCard: 'Karta orqali', pCardS: 'Kuryerga yoki kassada terminal orqali', soon: 'Tez orada',
    placeOrder: 'Buyurtmani tasdiqlash', agree: 'Buyurtma berish orqali siz', agreeLink: 'yetkazib berish va qaytarish shartlariga rozilik bildirasiz',
    eName: 'Ismingizni kiriting', ePhone: 'Telefon raqamini to‘liq kiriting: +998 XX XXX XX XX', eAddress: 'Manzilni kiriting',
    thanks: 'Rahmat! Buyurtmangiz qabul qilindi', orderAccepted: 'Buyurtma qabul qilindi', orderAcceptedText: 'Operatorimiz tez orada qo‘ng‘iroq qilib, buyurtmani tasdiqlaydi.',
    orderNo: 'Buyurtma raqami', orderDetails: 'Buyurtma tafsilotlari', receive: 'Qabul qilish', payment: 'To‘lov', comment: 'Izoh', customer: 'Mijoz',
    tgDemo: 'Demo: do‘kon egasiga Telegram bot orqali shunday xabar boradi', continueShopping: 'Xaridni davom ettirish', myOrders: 'Mening buyurtmalarim',
    loginTitle: 'Kabinetga kirish', loginText: 'Telefon raqamingiz va parolingiz bilan kiring.', password: 'Parol', password2: 'Parolni takrorlang',
    noAccount: 'Hisobingiz yo‘qmi?', haveAccount: 'Hisobingiz bormi?', eLogin: 'Telefon yoki parol noto‘g‘ri', ePass: 'Parol kamida 6 ta belgidan iborat bo‘lsin', ePass2: 'Parollar mos kelmadi',
    eExists: 'Bu raqam allaqachon ro‘yxatdan o‘tgan', registerTitle: 'Ro‘yxatdan o‘tish', registerText: 'Buyurtmalaringiz tarixini kuzating va keyingi xaridlarda ma’lumotlarni qayta kiritmang.',
    demoAuth: 'Demo: hisob ma’lumotlari faqat shu brauzerda saqlanadi.', welcome: 'Xush kelibsiz, {0}!', hello: 'Salom, {0}', profile: 'Profil ma’lumotlari', saveBtn: 'Saqlash', saved: 'Saqlandi',
    noOrders: 'Hali buyurtmalar yo‘q', noOrdersText: 'Birinchi buyurtmangizni bering — u shu yerda ko‘rinadi.', loggedOut: 'Hisobdan chiqdingiz', ordersN: '{0} ta buyurtma',
    notFound: 'Sahifa topilmadi', notFoundText: 'Bunday sahifa yo‘q yoki o‘chirilgan.', toHome: 'Bosh sahifaga',
    address: 'Manzil', phone: 'Telefon', telegram: 'Telegram', hours: 'Ish vaqti', openMap: 'Yandex Xaritada ochish', mapNote: 'To‘liq saytda bu yerda interaktiv xarita bo‘ladi.', soonTg: 'Tez orada qo‘shiladi',
    sampleText: 'Namunaviy matn — aniq shartlarni siz bilan kelishib, keyin kiritamiz.',
    noStorage: 'Brauzer ma’lumotni saqlay olmadi: sahifa yangilanganda o‘zgarishlar yo‘qolishi mumkin',
    fCustomers: 'Mijozlarga', fAbout: 'Oziq-ovqatdan maishiy texnikagacha — kundalik xaridlar uchun hammasi bir joyda.', admin: 'Admin panel', pcs: 'dona'
  },
  ru: {
    sum: 'сум', home: 'Главная', catalog: 'Каталог', cart: 'Корзина', contacts: 'Контакты', account: 'Кабинет', login: 'Войти', register: 'Регистрация', logout: 'Выйти',
    navDelivery: 'Доставка и возврат', navAbout: 'О нас',
    searchPh: 'Поиск товаров и категорий', find: 'Найти',
    demoStrip: 'Это демо-версия: товары и цены условные, заказы никуда не отправляются.', demoAdmin: 'Посмотреть админ-панель →',
    demoNote: 'Демо-версия · фото и цены условные',
    promos: 'Акции', prev: 'Назад', next: 'Вперёд',
    perk1: 'Доставка по Ташкенту', perk1s: 'Курьер привезёт до двери', perk2: 'Удобная оплата', perk2s: 'Наличными или картой',
    perk3: 'Гарантия качества', perk3s: 'Обмен и возврат', perk4: 'Время работы',
    categories: 'Категории', allCatalog: 'Весь каталог', seeAll: 'Все', newArrivals: 'Новинки', bestsellers: 'Хиты продаж', onSale: 'Товары со скидкой',
    visitTitle: 'Приходите в наш магазин', visitText: 'Посмотрите товары вживую и купите на месте или закажите на сайте и заберите в магазине.', howToGet: 'Как добраться',
    badgeNew: 'Новинка', outOfStock: 'Нет в наличии', soldOut: 'Закончился', choose: 'Выбрать', toCart: 'В корзину', added: 'Добавлено в корзину', goCart: 'Перейти в корзину', maxStock: 'На складе всего {0} шт',
    inStock: 'В наличии', lowStock: 'Осталось мало: {0} шт', sku: 'Артикул', youSave: 'Экономия: {0}', size: 'Размер', color: 'Цвет', addToCart: 'Добавить в корзину',
    chooseSize: 'Сначала выберите размер', chooseColor: 'Сначала выберите цвет', description: 'Описание', specs: 'Характеристики', similar: 'Похожие товары', photos: 'Фото товара', photo: 'Фото',
    infoDelivery: 'Доставка по Ташкенту', infoPickup: 'Самовывоз из магазина — бесплатно', infoPay: 'Оплата наличными или картой', infoReturn: 'Обмен и возврат',
    filters: 'Фильтры', close: 'Закрыть', price: 'Цена', from: 'от', to: 'до', brand: 'Бренд', availability: 'Наличие', onlyInStock: 'Только в наличии', onlySale: 'Только со скидкой',
    reset: 'Сбросить', showN: 'Показать ({0})', sortBy: 'Сортировка:', sortPop: 'Популярные', sortCheap: 'Сначала дешёвые', sortExp: 'Сначала дорогие', sortNew: 'Сначала новые',
    nProducts: 'Товаров: {0}', all: 'Все', pages: 'Страницы', noResults: 'Ничего не найдено', noResultsText: 'Измените фильтры или попробуйте другой запрос.',
    searchTitle: 'Поиск', searchFor: 'Результаты по запросу «{0}»', searchEmpty: 'Введите запрос для поиска', allResults: 'Все результаты ({0})', inCategory: 'Категория',
    cartEmpty: 'Корзина пока пуста', cartEmptyText: 'Выберите товары в каталоге — они появятся здесь.', startShopping: 'Начать покупки',
    checkout: 'Оформить заказ', clearCart: 'Очистить корзину', clearCartQ: 'Удалить все товары из корзины?', remove: 'Удалить', removed: 'Удалено из корзины',
    yourOrder: 'Ваш заказ', itemsN: 'Товары ({0})', discount: 'Скидка', delivery: 'Доставка', deliveryByOperator: 'сообщит оператор', total: 'Итого', cancel: 'Отмена',
    checkoutTitle: 'Оформление заказа', coLoginHint: 'Войдите в кабинет — данные заполнятся автоматически, а история заказов сохранится.',
    coContacts: 'Контактные данные', coDelivery: 'Способ получения', coPayment: 'Способ оплаты', coComment: 'Комментарий',
    fName: 'Имя и фамилия', fNamePh: 'Например, Азиза Каримова', fPhone: 'Номер телефона', fAddress: 'Адрес доставки', fAddressPh: 'Район, улица, дом и квартира',
    fLandmark: 'Ориентир (необязательно)', fLandmarkPh: 'Например, рядом со школой', fCommentPh: 'Дополнительно: удобное время, этаж, код домофона…',
    dDelivery: 'Доставка', dDeliveryS: 'По Ташкенту · стоимость сообщит оператор', dPickup: 'Самовывоз из магазина',
    pCash: 'Наличные', pCashS: 'Оплата при получении', pCard: 'Картой', pCardS: 'Через терминал у курьера или на кассе', soon: 'Скоро',
    placeOrder: 'Подтвердить заказ', agree: 'Оформляя заказ, вы соглашаетесь с', agreeLink: 'условиями доставки и возврата',
    eName: 'Введите имя', ePhone: 'Введите номер полностью: +998 XX XXX XX XX', eAddress: 'Введите адрес',
    thanks: 'Спасибо! Заказ принят', orderAccepted: 'Заказ принят', orderAcceptedText: 'Наш оператор скоро позвонит, чтобы подтвердить заказ.',
    orderNo: 'Номер заказа', orderDetails: 'Детали заказа', receive: 'Получение', payment: 'Оплата', comment: 'Комментарий', customer: 'Покупатель',
    tgDemo: 'Демо: владельцу магазина в Telegram придёт такое сообщение', continueShopping: 'Продолжить покупки', myOrders: 'Мои заказы',
    loginTitle: 'Вход в кабинет', loginText: 'Войдите по номеру телефона и паролю.', password: 'Пароль', password2: 'Повторите пароль',
    noAccount: 'Нет аккаунта?', haveAccount: 'Уже есть аккаунт?', eLogin: 'Неверный телефон или пароль', ePass: 'Пароль — не менее 6 символов', ePass2: 'Пароли не совпадают',
    eExists: 'Этот номер уже зарегистрирован', registerTitle: 'Регистрация', registerText: 'Следите за историей заказов и не вводите данные заново при следующих покупках.',
    demoAuth: 'Демо: данные аккаунта хранятся только в этом браузере.', welcome: 'Добро пожаловать, {0}!', hello: 'Здравствуйте, {0}', profile: 'Данные профиля', saveBtn: 'Сохранить', saved: 'Сохранено',
    noOrders: 'Заказов пока нет', noOrdersText: 'Сделайте первый заказ — он появится здесь.', loggedOut: 'Вы вышли из аккаунта', ordersN: 'Заказов: {0}',
    notFound: 'Страница не найдена', notFoundText: 'Такой страницы нет или она удалена.', toHome: 'На главную',
    address: 'Адрес', phone: 'Телефон', telegram: 'Telegram', hours: 'Время работы', openMap: 'Открыть в Яндекс Картах', mapNote: 'На полном сайте здесь будет интерактивная карта.', soonTg: 'Скоро добавим',
    sampleText: 'Примерный текст — точные условия согласуем с вами и добавим позже.',
    noStorage: 'Браузер не смог сохранить данные: изменения могут пропасть после обновления страницы',
    fCustomers: 'Покупателям', fAbout: 'От продуктов до бытовой техники — всё для ежедневных покупок в одном месте.', admin: 'Админ-панель', pcs: 'шт'
  }
};
function t(k, ...a) {
  let s = T[L][k] ?? T.uz[k] ?? k;
  a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); });
  return s;
}
/* {uz, ru} ko'rinishidagi obyektdan joriy tildagisini olish */
const tx = o => (o && (o[L] || o.uz)) || '';

/* ---------- Pul: 125 000 so'm ---------- */
const num = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const money = n => num(n) + ' ' + t('sum');

/* ---------- Ma'lumotlar bazasi (demo: brauzer xotirasida) ---------- */
const SEED_VERSION = 1;
function seedDb() {
  const S = window.SEED;
  return {
    v: SEED_VERSION,
    settings: structuredClone(S.settings),
    categories: structuredClone(S.categories),
    products: S.products.map(p => ({
      ...structuredClone(p),
      images: Array.from({ length: p.n }, (_, i) => `img/p/${p.img}-${i + 1}.webp`),
      sizes: p.sizes || [], colors: p.colors || [], active: true, sku: 'SB-' + String(p.id).padStart(5, '0')
    })),
    banners: structuredClone(S.banners)
  };
}
let db = store.db && store.db.v === SEED_VERSION ? store.db : seedDb();
const saveDb = () => { store.db = db; save(); };

const P = id => db.products.find(p => p.id === id);
const C = id => db.categories.find(c => c.id === id);
const pName = p => (p[L] && p[L].name) || p.uz.name;
const pDesc = p => (p[L] && p[L].desc) || p.uz.desc || '';
const cName = c => (c ? c[L] || c.uz : '');
const tops = () => db.categories.filter(c => !c.parent);
const subs = id => db.categories.filter(c => c.parent === id);
const catIds = id => [id, ...subs(id).map(c => c.id)];
const active = () => db.products.filter(p => p.active !== false);
const priceOf = p => (p.sale && p.sale < p.price ? p.sale : p.price);
const discOf = p => (p.sale && p.sale < p.price ? Math.round((1 - p.sale / p.price) * 100) : 0);
const colorName = (p, uz) => tx((p.colors || []).find(c => c.uz === uz)) || uz;
/* Rasmi yo'q mahsulot uchun oddiy belgi */
const PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#f1f6f3"/><path d="M60 34 84 47v26L60 86 36 73V47zM36 47l24 13 24-13M60 60v26" fill="none" stroke="#6ce9a6" stroke-width="3" stroke-linejoin="round"/></svg>');
const img0 = p => (p.images && p.images[0]) || PH;
const catImg = c => c.image || (c.img ? `img/p/${c.img}.webp` : (active().find(p => catIds(c.id).includes(p.cat))?.images[0] || PH));
let NEW = new Set();
const refreshNew = () => { NEW = new Set(active().slice().sort((a, b) => b.added.localeCompare(a.added)).slice(0, 8).map(p => p.id)); };

/* ---------- Savat ---------- */
let cart = Array.isArray(store.cart) ? store.cart : [];
const ckey = (id, size, color) => [id, size || '', color || ''].join('|');
const cartLines = () => cart.map(i => ({ ...i, p: P(i.id) })).filter(i => i.p && i.p.active !== false);
const cartCount = () => cartLines().reduce((s, i) => s + i.qty, 0);
const inCartQty = id => cart.filter(i => i.id === id).reduce((s, i) => s + i.qty, 0);
function cartTotals() {
  let sum = 0, full = 0, count = 0;
  for (const l of cartLines()) { sum += priceOf(l.p) * l.qty; full += l.p.price * l.qty; count += l.qty; }
  return { sum, full, save: full - sum, count };
}
function persistCart() { store.cart = cart; save(); updateBadges(); }
function cartAdd(id, qty = 1, size = '', color = '') {
  const p = P(id);
  if (!p || p.stock <= 0) return false;
  const room = p.stock - inCartQty(id);
  if (room <= 0) { toast(t('maxStock', p.stock), 'warn'); return false; }
  const k = ckey(id, size, color), add = Math.min(qty, room), it = cart.find(i => i.k === k);
  if (it) it.qty += add; else cart.push({ k, id, qty: add, size, color });
  if (add < qty) toast(t('maxStock', p.stock), 'warn');
  persistCart();
  return true;
}
function cartSet(k, qty) {
  const it = cart.find(i => i.k === k);
  if (!it) return;
  const p = P(it.id), others = inCartQty(it.id) - it.qty;
  qty = Math.max(0, Math.min(qty, (p ? p.stock : 0) - others));
  if (qty <= 0) cart = cart.filter(i => i.k !== k); else it.qty = qty;
  persistCart();
}
const defColor = p => (p.colors.length === 1 ? p.colors[0].uz : '');

/* ---------- Foydalanuvchilar (demo) ---------- */
let users = Array.isArray(store.users) ? store.users : [];
let me = users.find(u => u.phone === store.session) || null;
const saveUsers = () => { store.users = users; save(); };
async function hashPass(s) {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sbm-demo:' + s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch { let h = 0; for (const ch of 'sbm-demo:' + s) h = (h * 31 + ch.charCodeAt(0)) | 0; return 'h' + h; }
}

/* ---------- Telefon: +998 XX XXX XX XX ---------- */
const CODES = ['20', '33', '50', '55', '61', '62', '65', '66', '67', '69', '70', '71', '72', '73', '74', '75', '76', '77', '78', '79', '88', '90', '91', '93', '94', '95', '97', '98', '99'];
function phoneDigits(v) {
  v = String(v || '').trim();
  let d = v.replace(/\D/g, '');
  if (v.startsWith('+998') || (d.length > 9 && d.startsWith('998'))) d = d.slice(3);
  return d.slice(0, 9);
}
function fmtPhone(v) {
  const d = phoneDigits(v);
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return '+998 ' + parts.join(' ');
}
const phoneOk = v => { const d = phoneDigits(v); return d.length === 9 && CODES.includes(d.slice(0, 2)); };

/* ---------- Buyurtmalar ---------- */
const STATUS = {
  NEW: { uz: 'Yangi', ru: 'Новый', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
  CONFIRMED: { uz: 'Tasdiqlangan', ru: 'Подтверждён', cls: 'bg-brand-50 text-brand-700 ring-brand-200' },
  SHIPPING: { uz: 'Yetkazilmoqda', ru: 'Доставляется', cls: 'bg-warn-50 text-warn-600 ring-amber-200' },
  DONE: { uz: 'Bajarildi', ru: 'Выполнен', cls: 'bg-gray-100 text-ink2 ring-gray-200' },
  CANCELLED: { uz: 'Bekor qilindi', ru: 'Отменён', cls: 'bg-sale-50 text-sale-700 ring-sale-100' }
};
const PAY = {
  cash: { uz: 'Naqd pul', ru: 'Наличные' },
  card: { uz: 'Karta orqali (kuryerga yoki kassada)', ru: 'Картой (курьеру или на кассе)' },
  click: { uz: 'Click', ru: 'Click' },
  payme: { uz: 'Payme', ru: 'Payme' }
};
const statusChip = s => `<span class="inline-flex h-7 items-center rounded-full px-2.5 text-[13px] font-semibold ring-1 ring-inset ${STATUS[s]?.cls || ''}">${esc(tx(STATUS[s]))}</span>`;

let orders = Array.isArray(store.orders) ? store.orders : [];
const statusOv = store.statusOv || {};
/* Admin panel statistikasi bo'sh ko'rinmasligi uchun namunaviy buyurtmalar (sanalari bugungi kunga nisbatan) */
function sampleOrders() {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const names = ['Aziza Karimova', 'Jasur Toshmatov', 'Dilnoza Rahimova', 'Bekzod Yusupov', 'Madina Aliyeva', 'Sardor Ergashev', 'Nilufar Saidova', 'Otabek Qodirov',
    'Gulnora Xasanova', 'Shaxzod Mirzayev', 'Kamola Ismoilova', 'Rustam Nazarov', 'Feruza Abdullayeva', 'Akmal Sobirov', 'Malika Tursunova', 'Doniyor Hamidov'];
  const addrs = ['Chilonzor tumani, 9-kvartal, 12-uy, 34-xonadon', 'Yunusobod tumani, 4-mavze, 25-uy', 'Mirzo Ulug‘bek tumani, Buyuk Ipak yo‘li ko‘chasi, 8-uy',
    'Sergeli tumani, 7-mavze, 41-uy', 'Olmazor tumani, Qorasaroy ko‘chasi, 15-uy', 'Yakkasaroy tumani, Shota Rustaveli ko‘chasi, 22-uy', 'Mirobod tumani, Taras Shevchenko ko‘chasi, 5-uy'];
  const plan = [[0, 'NEW'], [0, 'NEW'], [0, 'CONFIRMED'], [1, 'SHIPPING'], [1, 'DONE'], [2, 'DONE'], [3, 'DONE'], [4, 'CANCELLED'],
    [5, 'DONE'], [7, 'DONE'], [9, 'DONE'], [12, 'DONE'], [15, 'DONE'], [18, 'DONE'], [22, 'DONE'], [26, 'DONE']];
  const seedProducts = window.SEED.products;
  const now = Date.now();
  return plan.map(([days, status], i) => {
    const items = [];
    const n = 1 + Math.floor(rnd() * 3);
    for (let j = 0; j < n; j++) {
      const p = seedProducts[Math.floor(rnd() * seedProducts.length)];
      if (items.some(x => x.id === p.id)) continue;
      items.push({ id: p.id, name: { uz: p.uz.name, ru: p.ru.name }, price: p.sale || p.price, qty: 1 + Math.floor(rnd() * 2), size: p.sizes ? p.sizes[1] : '', color: p.colors ? p.colors[0] : null });
    }
    const delivery = rnd() < 0.7 ? 'delivery' : 'pickup';
    return {
      no: 'SB-' + (10001 + i), ts: now - days * 864e5 - (i + 1) * 23 * 6e4, status, sample: true,
      name: names[i], phone: `+998 90 555 ${pad(10 + i * 5)} ${pad(20 + i * 3)}`, delivery,
      address: delivery === 'delivery' ? addrs[i % addrs.length] : '', landmark: '', payment: rnd() < 0.6 ? 'cash' : 'card', comment: i === 0 ? 'Kechki 18:00 dan keyin qo‘ng‘iroq qiling' : '',
      items, total: items.reduce((s, x) => s + x.price * x.qty, 0)
    };
  });
}
const SAMPLE = sampleOrders();
const allOrders = () => [...orders, ...SAMPLE].map(o => ({ ...o, status: statusOv[o.no] || o.status })).sort((a, b) => b.ts - a.ts);
function setStatus(no, st) { statusOv[no] = st; store.statusOv = statusOv; save(); }
function nextNo() { store.seq = (store.seq || 10016) + 1; return 'SB-' + store.seq; }

/* Telegram botga yuboriladigan xabar matni (to'liq saytda server shu matnni yuboradi) */
function tgText(o) {
  const lines = [
    `🛒 Yangi buyurtma: ${o.no}`, `🕒 ${fmtDate(o.ts)}`, '',
    `👤 Mijoz: ${o.name}`, `📞 Telefon: ${o.phone}`,
    o.delivery === 'delivery' ? `🚚 Yetkazib berish: ${o.address}${o.landmark ? ' (mo‘ljal: ' + o.landmark + ')' : ''}` : '🏬 Do‘kondan olib ketadi',
    `💳 To‘lov: ${PAY[o.payment]?.uz || o.payment}`, '', '📦 Mahsulotlar:',
    ...o.items.map((it, i) => `${i + 1}. ${it.name.uz}${it.size ? ', ' + it.size : ''}${it.color ? ', ' + it.color.uz : ''} — ${it.qty} × ${num(it.price)} = ${num(it.qty * it.price)} so‘m`),
    '', `💰 Jami: ${num(o.total)} so‘m`
  ];
  if (o.comment) lines.push(`📝 Izoh: ${o.comment}`);
  return lines.join('\n');
}
const tgPreview = o => `<div class="overflow-hidden rounded-3xl border border-line">
  <div class="flex items-center gap-3 bg-[#517da2] px-4 py-3 text-white"><span class="grid size-10 place-items-center rounded-full bg-white/20">${ic('send', 'size-5')}</span>
    <div><div class="text-sm font-semibold">Shara-Bara buyurtmalar</div><div class="text-[13px] text-white/80">bot</div></div></div>
  <div class="tg p-3 sm:p-4"><div class="whitespace-pre-wrap break-words rounded-2xl rounded-tl-md bg-white p-3 text-[13px] leading-relaxed text-ink shadow-sm">${esc(tgText(o))}
    <div class="mt-1 text-right text-[13px] text-muted">${pad(new Date(o.ts).getHours())}:${pad(new Date(o.ts).getMinutes())}</div></div></div></div>`;

/* ---------- Kichik oyna va bildirishnoma ---------- */
let toastTm;
function toast(msg, kind = 'ok', link) {
  const el = $('#toast');
  if (!el) return;
  el.innerHTML = `<div role="status" class="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl ${kind === 'warn' ? 'bg-sale-600' : 'bg-ink'} py-3 pl-4 pr-3 text-sm font-medium text-white shadow-2xl">
    ${ic(kind === 'warn' ? 'circle-alert' : 'circle-check', 'size-5 shrink-0')}<span class="flex-1">${esc(msg)}</span>
    ${link ? `<a href="${link[0]}" class="shrink-0 rounded-lg bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25">${esc(link[1])}</a>` : ''}</div>`;
  clearTimeout(toastTm);
  toastTm = setTimeout(() => { el.innerHTML = ''; }, 3200);
}
function confirmBox(text, okLabel, onOk, danger = true) {
  $('#modal').innerHTML = `<div class="fixed inset-0 z-[90] grid place-items-center bg-ink/50 p-4" data-act="modal-close">
    <div class="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl" data-act="noop" role="dialog" aria-modal="true">
      <p class="text-lg font-semibold leading-snug">${esc(text)}</p>
      <div class="mt-6 flex gap-3"><button data-act="modal-close" class="${BTN2} flex-1">${t('cancel')}</button>
      <button id="modal-ok" class="${danger ? BTN3 : BTN1} flex-1">${esc(okLabel)}</button></div></div></div>`;
  $('#modal-ok').onclick = () => { closeModal(); onOk(); };
  $('#modal-ok').focus();
}
const closeModal = () => { $('#modal').innerHTML = ''; };

/* ---------- Umumiy komponentlar ---------- */
const emptyState = (i, title, text, action = '') => `<div class="mx-auto flex max-w-md flex-col items-center py-14 text-center">
  <span class="grid size-20 place-items-center rounded-3xl bg-mist text-brand-600">${ic(i, 'size-9')}</span>
  <h2 class="mt-5 text-2xl font-bold">${esc(title)}</h2><p class="mt-2 text-muted">${esc(text)}</p><div class="mt-6">${action}</div></div>`;

const breadcrumbs = (items, last) => `<nav aria-label="breadcrumb" class="noscroll flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-sm text-muted">
  ${items.map(([l, h]) => `<a href="${h}" class="hover:text-brand-700">${esc(l)}</a>${ic('chevron-right', 'size-3.5 shrink-0')}`).join('')}<span class="truncate text-ink2">${esc(last)}</span></nav>`;

const sectionHead = (title, href, label, accent) => `<div class="mb-4 flex items-end justify-between gap-4">
  <h2 class="text-2xl font-bold tracking-tight md:text-[28px] ${accent ? 'text-sale-700' : 'text-ink'}">${esc(title)}</h2>
  ${href ? `<a href="${href}" class="flex h-11 shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">${label || t('seeAll')}${ic('chevron-right', 'size-4')}</a>` : ''}</div>`;

const field = (id, label, control, err) => `<div><label for="${id}" class="mb-1.5 block text-sm font-semibold text-ink2">${label}</label>${control}
  ${err ? `<p class="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-sale-600">${ic('circle-alert', 'size-4 shrink-0')}${esc(err)}</p>` : ''}</div>`;

function priceHtml(p, big) {
  const cls = big ? 'text-3xl md:text-4xl' : 'text-lg';
  if (discOf(p)) return `<div class="flex flex-wrap items-baseline gap-x-2"><span class="${cls} font-bold text-sale-600 num">${money(p.sale)}</span><s class="${big ? 'text-lg' : 'text-[13px]'} text-muted num">${money(p.price)}</s></div>`;
  return `<span class="${cls} font-bold text-ink num">${money(p.price)}</span>`;
}
const stockHtml = p => p.stock <= 0
  ? `<span class="inline-flex items-center gap-1.5 font-semibold text-sale-600"><span class="size-2 rounded-full bg-sale-500"></span>${t('outOfStock')}</span>`
  : p.stock <= 5
    ? `<span class="inline-flex items-center gap-1.5 font-semibold text-warn-600"><span class="size-2 rounded-full bg-warn-600"></span>${t('lowStock', p.stock)}</span>`
    : `<span class="inline-flex items-center gap-1.5 font-semibold text-brand-700"><span class="size-2 rounded-full bg-brand-500"></span>${t('inStock')}</span>`;

/* Mahsulot kartochkasidagi tugma: savatga / miqdor / tanlash / tugagan */
function cardBtn(p) {
  if (p.stock <= 0) return `<button disabled class="h-11 w-full rounded-xl bg-paper text-sm font-semibold text-muted">${t('soldOut')}</button>`;
  if (p.sizes.length || p.colors.length > 1) return `<a href="#mahsulot-${p.slug}" class="flex h-11 w-full items-center justify-center rounded-xl border border-brand-600 text-sm font-semibold text-brand-700 hover:bg-brand-50">${t('choose')}</a>`;
  const k = ckey(p.id, '', defColor(p)), it = cart.find(i => i.k === k);
  if (it) return `<div class="flex h-11 items-center justify-between rounded-xl bg-brand-50 text-brand-800">
    <button data-act="cq" data-k="${esc(k)}" data-d="-1" class="grid size-11 place-items-center rounded-xl hover:bg-brand-100" aria-label="−">${ic('minus', 'size-4')}</button>
    <span class="text-sm font-bold num">${it.qty}</span>
    <button data-act="cq" data-k="${esc(k)}" data-d="1" ${inCartQty(p.id) >= p.stock ? 'disabled' : ''} class="grid size-11 place-items-center rounded-xl hover:bg-brand-100 disabled:opacity-30" aria-label="+">${ic('plus', 'size-4')}</button></div>`;
  return `<button data-act="add" data-id="${p.id}" class="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700">${ic('shopping-cart', 'size-4')}${t('toCart')}</button>`;
}
const refreshCards = id => $$(`[data-cardbtn="${id}"]`).forEach(el => { el.innerHTML = cardBtn(P(id)); });

function card(p) {
  const d = discOf(p), out = p.stock <= 0;
  return `<article class="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:border-brand-200 hover:shadow-[0_12px_32px_-16px_rgb(16_24_40/0.3)]">
    <a href="#mahsulot-${p.slug}" class="relative block aspect-square bg-mist" aria-label="${esc(pName(p))}">
      <img src="${esc(img0(p))}" alt="" loading="lazy" decoding="async" width="600" height="600" class="absolute inset-0 size-full object-contain p-[9%] transition duration-300 group-hover:scale-105 ${out ? 'opacity-45' : ''}">
      <span class="absolute left-2 top-2 flex flex-col items-start gap-1">
        ${d ? `<span class="rounded-lg bg-sale-500 px-2 py-0.5 text-[13px] font-bold text-white num">−${d}%</span>` : ''}
        ${NEW.has(p.id) ? `<span class="rounded-lg bg-brand-600 px-2 py-0.5 text-[13px] font-semibold text-white">${t('badgeNew')}</span>` : ''}</span>
      ${out ? `<span class="absolute inset-x-2 bottom-2 rounded-lg bg-white/90 py-1 text-center text-[13px] font-semibold text-ink2">${t('outOfStock')}</span>` : ''}
    </a>
    <div class="flex flex-1 flex-col p-3">
      <a href="#mahsulot-${p.slug}" class="clamp2 min-h-[2.6rem] text-sm leading-snug text-ink2 hover:text-brand-700">${esc(pName(p))}</a>
      <div class="mt-auto pt-2">${priceHtml(p)}</div>
      <div class="mt-3" data-cardbtn="${p.id}">${cardBtn(p)}</div>
    </div></article>`;
}

/* Gorizontal aylantiriladigan mahsulotlar qatori */
const row = (list, id) => `<div class="relative">
  <div id="row-${id}" class="snapx noscroll -mx-4 scroll-px-4 gap-3 px-4 pb-1 md:mx-0 md:scroll-px-0 md:gap-4 md:px-0" tabindex="0" aria-label="${esc(id)}">
    ${list.map(p => `<div class="w-[46%] sm:w-[31%] lg:w-[calc((100%-4rem)/5)]">${card(p)}</div>`).join('')}</div>
  <button data-act="rowscroll" data-row="row-${id}" data-d="-1" class="absolute -left-5 top-[32%] hidden size-11 place-items-center rounded-full border border-line bg-white shadow-lg hover:text-brand-700 lg:grid" aria-label="${t('prev')}">${ic('chevron-left')}</button>
  <button data-act="rowscroll" data-row="row-${id}" data-d="1" class="absolute -right-5 top-[32%] hidden size-11 place-items-center rounded-full border border-line bg-white shadow-lg hover:text-brand-700 lg:grid" aria-label="${t('next')}">${ic('chevron-right')}</button></div>`;

const updateBadges = () => {
  const n = cartCount();
  $$('[data-badge]').forEach(b => { b.textContent = n > 99 ? '99+' : n; b.classList.toggle('hidden', !n); });
};

/* ---------- Sayt qobig'i: yuqori menyu, pastki menyu, pastki qism ---------- */
function logo(light) {
  const words = db.settings.name.trim().split(/\s+/);
  const main = words.length > 1 ? words.slice(0, -1).join(' ') : words[0], tail = words.length > 1 ? words[words.length - 1] : '';
  return `<a href="#" class="flex shrink-0 items-center gap-2.5" aria-label="${esc(db.settings.name)}">
    <span class="grid size-10 place-items-center rounded-xl ${light ? 'bg-white text-brand-700' : 'bg-brand-600 text-white'}">${ic('shopping-bag', 'size-6')}</span>
    <span class="leading-none"><span class="block text-[19px] font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}">${esc(main)}</span>
    ${tail ? `<span class="mt-0.5 block text-[13px] font-bold ${light ? 'text-brand-200' : 'text-brand-600'}">${esc(tail)}</span>` : ''}</span></a>`;
}
const langSwitch = () => `<div class="flex h-11 items-center rounded-xl bg-paper p-1 text-sm font-semibold" role="group" aria-label="Til / Язык">
  ${['uz', 'ru'].map(l => `<button data-act="lang" data-l="${l}" aria-pressed="${L === l}" class="h-9 rounded-lg px-2.5 ${L === l ? 'bg-white text-brand-700 shadow-sm' : 'text-muted hover:text-ink'}">${l.toUpperCase()}</button>`).join('')}</div>`;

function megaMenu() {
  return `<div class="wrap grid grid-cols-3 gap-6 py-6 xl:grid-cols-6">${tops().map(c => `<div>
    <a href="#katalog-${c.slug}" class="group flex items-center gap-3"><span class="size-12 shrink-0 rounded-xl bg-mist p-1"><img src="${esc(catImg(c))}" alt="" class="size-full object-contain" loading="lazy"></span>
    <b class="text-sm font-semibold leading-tight group-hover:text-brand-700">${esc(cName(c))}</b></a>
    <ul class="mt-3 space-y-1 pl-1">${subs(c.id).map(s => `<li><a href="#katalog-${s.slug}" class="block py-1 text-sm text-muted hover:text-brand-700">${esc(cName(s))}</a></li>`).join('')}</ul></div>`).join('')}</div>`;
}

function header() {
  const s = db.settings;
  return `<div class="bg-brand-900 text-white"><div class="wrap flex min-h-9 flex-wrap items-center justify-center gap-x-3 py-1.5 text-center text-[13px]">
      <span>${t('demoStrip')}</span><a href="#admin" class="font-semibold text-brand-200 underline underline-offset-2 hover:text-white">${t('demoAdmin')}</a></div></div>
    <div class="hidden border-b border-line bg-paper text-sm text-ink2 md:block"><div class="wrap flex h-10 items-center gap-6">
      <span class="flex items-center gap-1.5">${ic('map-pin', 'size-4 text-brand-600')}${esc(tx(s.address))}</span>
      <span class="hidden items-center gap-1.5 lg:flex">${ic('clock', 'size-4 text-brand-600')}${esc(tx(s.hours))}</span>
      <nav class="ml-auto flex items-center gap-5"><a href="#yetkazib-berish" class="hover:text-brand-700">${t('navDelivery')}</a><a href="#biz-haqimizda" class="hover:text-brand-700">${t('navAbout')}</a>
      <a href="#aloqa" class="hover:text-brand-700">${t('contacts')}</a><span class="font-semibold text-ink num">${esc(s.phone)}</span></nav></div></div>`;
}
function stickyHeader() {
  return `<header class="relative border-b border-line bg-white/95 backdrop-blur">
    <div class="wrap flex flex-wrap items-center gap-x-2 gap-y-2.5 py-3 md:flex-nowrap md:gap-4 md:py-4">
      ${logo()}
      <button data-act="mega" aria-expanded="false" aria-controls="mega" class="hidden h-12 items-center gap-2 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 lg:inline-flex">${ic('layout-grid')}${t('catalog')}</button>
      <form data-form="search" role="search" class="relative order-last w-full md:order-none md:flex-1">
        <label for="q" class="sr-only">${t('searchPh')}</label>
        <input id="q" name="q" type="search" autocomplete="off" enterkeyhint="search" value="${esc(S.q)}" placeholder="${t('searchPh')}" data-inp="q"
          class="h-12 w-full rounded-xl border border-line bg-paper pl-11 pr-24 text-base text-ink placeholder:text-muted focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100">
        <span class="pointer-events-none absolute left-3.5 top-3.5 text-muted">${ic('search')}</span>
        <button class="absolute right-1.5 top-1.5 h-9 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">${t('find')}</button>
        <div id="sugg" class="absolute inset-x-0 top-full z-50 mt-2 hidden max-h-[70vh] overflow-auto rounded-2xl border border-line bg-white shadow-2xl"></div>
      </form>
      <div class="ml-auto flex items-center gap-1 md:ml-0">
        ${langSwitch()}
        <a href="#${me ? 'kabinet' : 'kirish'}" class="flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2 text-ink2 hover:bg-mist hover:text-brand-700" aria-label="${t('account')}">${ic('user', 'size-6')}<span class="hidden max-w-28 truncate text-sm font-medium xl:inline">${me ? esc(me.name.split(' ')[0]) : t('login')}</span></a>
        <a href="#savat" class="relative hidden size-11 place-items-center rounded-xl text-ink2 hover:bg-mist hover:text-brand-700 md:grid" aria-label="${t('cart')}">${ic('shopping-cart', 'size-6')}
          <span data-badge class="absolute -right-1 -top-1 hidden min-w-5 rounded-full bg-sale-500 px-1.5 text-center text-xs font-bold leading-5 text-white"></span></a>
      </div>
    </div>
    <div id="mega" class="absolute inset-x-0 top-full hidden max-h-[75vh] overflow-auto border-b border-line bg-white shadow-xl">${megaMenu()}</div>
  </header>`;
}
function bottomNav() {
  const items = [['', 'house', t('home')], ['katalog', 'layout-grid', t('catalog')], ['savat', 'shopping-cart', t('cart')], ['aloqa', 'phone', t('contacts')]];
  return `<div class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur md:hidden"><div class="grid h-16 grid-cols-4">
    ${items.map(([h, i, l]) => `<a href="#${h}" data-nav="${h}" class="relative flex flex-col items-center justify-center gap-0.5 text-[13px] font-medium text-muted">${ic(i, 'size-6')}<span>${l}</span>
      ${h === 'savat' ? '<span data-badge class="absolute left-1/2 top-1.5 ml-1.5 hidden min-w-5 rounded-full bg-sale-500 px-1.5 text-center text-xs font-bold leading-5 text-white"></span>' : ''}</a>`).join('')}</div></div>`;
}
function footer() {
  const s = db.settings;
  const link = (h, l) => `<li><a href="${h}" class="inline-block py-1 text-brand-100 hover:text-white">${esc(l)}</a></li>`;
  return `<footer class="mt-16 bg-brand-950 text-brand-50">
    <div class="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
      <div>${logo(true)}<p class="mt-4 max-w-xs text-sm leading-relaxed text-brand-100">${t('fAbout')}</p>
        <div class="mt-5 flex flex-wrap gap-2 text-[13px]">${[t('pCash'), t('pCard'), 'Click', 'Payme'].map(x => `<span class="rounded-lg bg-white/10 px-2.5 py-1">${esc(x)}</span>`).join('')}</div></div>
      <div><h3 class="font-semibold text-white">${t('catalog')}</h3><ul class="mt-3 space-y-1 text-sm">${tops().map(c => link('#katalog-' + c.slug, cName(c))).join('')}</ul></div>
      <div><h3 class="font-semibold text-white">${t('fCustomers')}</h3><ul class="mt-3 space-y-1 text-sm">${link('#yetkazib-berish', t('navDelivery'))}${link('#biz-haqimizda', t('navAbout'))}${link('#aloqa', t('contacts'))}${link(me ? '#kabinet' : '#kirish', t('account'))}${link('#admin', t('admin'))}</ul></div>
      <div><h3 class="font-semibold text-white">${t('contacts')}</h3><ul class="mt-3 space-y-3 text-sm text-brand-100">
        <li class="flex gap-2">${ic('phone', 'size-5 shrink-0 text-brand-300')}<span class="font-semibold text-white num">${esc(s.phone)}</span></li>
        <li class="flex gap-2">${ic('send', 'size-5 shrink-0 text-brand-300')}<span>${s.telegram ? esc(s.telegram) : t('soonTg')}</span></li>
        <li class="flex gap-2">${ic('map-pin', 'size-5 shrink-0 text-brand-300')}<span>${esc(tx(s.address))}</span></li>
        <li class="flex gap-2">${ic('clock', 'size-5 shrink-0 text-brand-300')}<span>${esc(tx(s.hours))}</span></li></ul></div>
    </div>
    <div class="border-t border-white/10"><div class="wrap flex flex-wrap justify-between gap-2 py-5 text-[13px] text-brand-200"><span>© ${new Date().getFullYear()} ${esc(s.name)}</span><span>${t('demoNote')}</span></div></div>
  </footer>`;
}
function renderShell() {
  document.documentElement.lang = L;
  $('#strip').innerHTML = header();
  $('#hdr').innerHTML = stickyHeader();
  $('#ftr').innerHTML = footer();
  $('#bnav').innerHTML = bottomNav();
  updateBadges();
}

/* Turli sahifalarda ishlatiladigan holat */
const S = { q: typeof store.q === 'string' ? store.q : '' };
