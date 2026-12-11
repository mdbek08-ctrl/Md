// Avtomatik yig'ilgan fayl — tahrirlash uchun src/js/ papkasidagi fayllarni o'zgartiring.
(() => {
'use strict';
// ===== 1-core.js =====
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

// ===== 2-shop.js =====
/* =========================================================================
   2-shop.js — mijoz sahifalari: bosh sahifa, katalog, qidiruv, mahsulot,
   savat, buyurtma, ma'lumot sahifalari, kabinet
   ========================================================================= */

/* ---------- Bosh sahifa ---------- */
const isDark = hex => {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || '');
  if (!m) return true;
  const [r, g, b] = m.slice(1).map(x => parseInt(x, 16));
  return (r * 299 + g * 587 + b * 114) / 1000 < 150;
};
function bannerArt(b, dark) {
  if (b.image) return `<img src="${esc(b.image)}" alt="" class="absolute inset-y-0 right-0 h-full w-[46%] object-cover">`;
  const im = b.imgs || [];
  return `<div class="pointer-events-none absolute inset-y-0 right-0 w-[46%] md:w-[50%]" aria-hidden="true">
    <div class="absolute -right-[12%] top-1/2 aspect-square w-[105%] -translate-y-1/2 rounded-full ${dark ? 'bg-white/10' : 'bg-brand-600/10'}"></div>
    <div class="absolute -right-[2%] top-1/2 aspect-square w-[70%] -translate-y-1/2 rounded-full ${dark ? 'bg-white/10' : 'bg-white/70'}"></div>
    ${im[2] ? `<img src="${esc(im[2])}" alt="" class="absolute right-[4%] top-[6%] w-[46%] rotate-6 drop-shadow-xl md:w-[36%]">` : ''}
    ${im[0] ? `<img src="${esc(im[0])}" alt="" class="absolute bottom-[10%] right-[30%] w-[72%] drop-shadow-2xl md:bottom-[6%] md:right-[34%] md:w-[50%]">` : ''}
    ${im[1] ? `<img src="${esc(im[1])}" alt="" class="absolute bottom-[4%] right-[0%] w-[54%] drop-shadow-2xl md:bottom-[2%] md:right-[2%] md:w-[42%]">` : ''}</div>`;
}
function slide(b) {
  const dark = isDark(b.bg), c = tx(b);
  return `<a href="#${esc(b.link)}" class="relative block w-full overflow-hidden" style="background:${esc(b.bg)}">
    <div class="relative z-10 flex min-h-[230px] flex-col justify-center gap-3 p-6 pr-[44%] sm:min-h-[300px] md:min-h-[380px] md:py-12 md:pl-20 md:pr-[50%] ${dark ? 'text-white' : 'text-brand-950'}">
      <h2 class="text-[26px] font-extrabold leading-[1.05] tracking-tight sm:text-4xl md:text-5xl">${esc(c.title)}</h2>
      <p class="max-w-md text-sm leading-snug ${dark ? 'text-white/85' : 'text-brand-900/80'} sm:text-base md:text-lg">${esc(c.text)}</p>
      ${c.cta ? `<span class="mt-2 inline-flex h-11 w-fit items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold md:h-12 md:px-5 md:text-base ${dark ? 'bg-white text-brand-800' : 'bg-brand-600 text-white'}">${esc(c.cta)}${ic('arrow-right', 'size-4')}</span>` : ''}
    </div>${bannerArt(b, dark)}</a>`;
}
function hero() {
  const bs = db.banners.filter(b => b.active);
  if (!bs.length) return '';
  return `<div class="relative overflow-hidden rounded-3xl">
    <div id="hero" class="snapx noscroll" tabindex="0" aria-roledescription="carousel" aria-label="${t('promos')}">${bs.map(slide).join('')}</div>
    ${bs.length > 1 ? `
    <button data-act="hero" data-d="-1" class="absolute left-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg hover:bg-white md:grid" aria-label="${t('prev')}">${ic('chevron-left')}</button>
    <button data-act="hero" data-d="1" class="absolute right-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg hover:bg-white md:grid" aria-label="${t('next')}">${ic('chevron-right')}</button>
    <div id="dots" class="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1">${bs.map((_, i) => `<button data-act="dot" data-i="${i}" class="grid h-6 w-6 place-items-center" aria-label="${i + 1}"><span class="block h-2 w-2 rounded-full bg-white/60 ring-1 ring-black/10 transition-all"></span></button>`).join('')}</div>` : ''}
  </div>`;
}
let heroTm;
function heroGo(d, idx) {
  const h = $('#hero');
  if (!h || !h.children.length) return;
  const n = h.children.length, cur = Math.round(h.scrollLeft / h.clientWidth);
  const i = idx ?? (cur + d + n) % n;
  h.scrollTo({ left: i * h.clientWidth, behavior: 'smooth' });
}
function heroInit() {
  const h = $('#hero');
  clearInterval(heroTm);
  if (!h) return;
  const upd = () => {
    const i = Math.round(h.scrollLeft / Math.max(1, h.clientWidth));
    $$('#dots span').forEach((d, j) => { d.classList.toggle('w-6', j === i); d.classList.toggle('bg-white', j === i); d.classList.toggle('w-2', j !== i); d.classList.toggle('bg-white/60', j !== i); });
  };
  h.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  upd();
  if (h.children.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let paused = false;
    h.addEventListener('pointerenter', () => { paused = true; });
    h.addEventListener('pointerleave', () => { paused = false; });
    h.addEventListener('touchstart', () => { paused = true; }, { passive: true });
    h.addEventListener('focusin', () => { paused = true; });
    heroTm = setInterval(() => { if (!paused && document.body.contains(h) && !document.hidden) heroGo(1); }, 6000);
  }
}
function perks() {
  const items = [['truck', t('perk1'), t('perk1s')], ['wallet', t('perk2'), t('perk2s')], ['shield-check', t('perk3'), t('perk3s')], ['clock', t('perk4'), tx(db.settings.hours)]];
  return `<div class="snapx noscroll -mx-4 scroll-px-4 gap-3 px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">${items.map(([i, a, b]) => `
    <div class="flex w-[78%] items-center gap-3 rounded-2xl bg-mist p-4 sm:w-[46%] md:w-auto"><span class="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand-600">${ic(i)}</span>
    <span><b class="block text-sm font-semibold leading-tight text-ink">${esc(a)}</b><span class="text-[13px] text-muted">${esc(b)}</span></span></div>`).join('')}</div>`;
}
const catTiles = () => `<div class="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">${tops().map(c => `
  <a href="#katalog-${c.slug}" class="group flex flex-col overflow-hidden rounded-2xl bg-mist transition hover:bg-brand-50">
    <span class="relative block aspect-[4/3]"><img src="${esc(catImg(c))}" alt="" loading="lazy" class="absolute inset-0 size-full object-contain p-3 transition duration-300 group-hover:scale-105"></span>
    <span class="min-h-12 px-2.5 pb-3 text-[13px] font-semibold leading-tight text-ink sm:text-sm">${esc(cName(c))}</span></a>`).join('')}</div>`;

/* Do'kon peshtoqi rasmi (oddiy SVG chizma) */
const storefront = () => `<svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMax slice" class="absolute inset-0 size-full" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#039855"/><stop offset="1" stop-color="#027a48"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d1fadf"/><stop offset="1" stop-color="#a6f4c5"/></linearGradient></defs>
  <rect width="420" height="300" fill="url(#sky)"/>
  <circle cx="345" cy="70" r="34" fill="#32d583" opacity=".35"/>
  <rect x="40" y="255" width="340" height="45" fill="#05603a"/>
  <ellipse cx="210" cy="262" rx="190" ry="10" fill="#054f31" opacity=".6"/>
  <rect x="62" y="70" width="296" height="190" rx="6" fill="#f8faf9"/>
  <rect x="62" y="70" width="296" height="44" rx="6" fill="#054f31"/>
  <rect x="62" y="104" width="296" height="10" fill="#054f31"/>
  <text x="210" y="99" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="19" font-weight="800" fill="#fff" letter-spacing="1">SHARA-BARA MALL</text>
  <g>${Array.from({ length: 8 }, (_, i) => `<path d="M${70 + i * 35} 114h35v18a17.5 13 0 0 1-35 0z" fill="${i % 2 ? '#fff' : '#12b76a'}"/>`).join('')}</g>
  <rect x="84" y="152" width="96" height="88" rx="4" fill="url(#glass)"/><rect x="240" y="152" width="96" height="88" rx="4" fill="url(#glass)"/>
  <rect x="84" y="196" width="96" height="4" fill="#6ce9a6"/><rect x="240" y="196" width="96" height="4" fill="#6ce9a6"/>
  <rect x="94" y="170" width="16" height="26" rx="3" fill="#f04438"/><rect x="116" y="176" width="20" height="20" rx="3" fill="#fdb022"/><rect x="142" y="166" width="14" height="30" rx="3" fill="#039855"/><rect x="160" y="178" width="14" height="18" rx="7" fill="#2e90fa"/>
  <rect x="250" y="174" width="30" height="22" rx="3" fill="#344054"/><rect x="286" y="168" width="14" height="28" rx="3" fill="#f04438"/><rect x="306" y="180" width="22" height="16" rx="3" fill="#039855"/>
  <rect x="96" y="214" width="22" height="22" rx="4" fill="#fdb022"/><rect x="124" y="208" width="18" height="28" rx="3" fill="#12b76a"/><rect x="252" y="212" width="26" height="24" rx="12" fill="#f97066"/><rect x="290" y="206" width="16" height="30" rx="3" fill="#2e90fa"/>
  <rect x="192" y="150" width="36" height="110" rx="3" fill="#05603a"/><rect x="197" y="156" width="26" height="98" rx="2" fill="#a6f4c5" opacity=".55"/>
  <circle cx="219" cy="207" r="2.5" fill="#054f31"/>
  <path d="M392 262c0-30 8-54 8-54s8 24 8 54z" fill="#12b76a"/><rect x="398" y="255" width="4" height="12" fill="#054f31"/>
  <path d="M18 262c0-24 7-44 7-44s7 20 7 44z" fill="#32d583"/><rect x="23" y="255" width="4" height="12" fill="#054f31"/>
</svg>`;

function storeInfo() {
  const s = db.settings;
  const item = (i, l, v) => `<div class="flex gap-3"><span class="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">${ic(i)}</span><span><span class="block text-[13px] text-brand-100">${l}</span><b class="font-semibold">${esc(v)}</b></span></div>`;
  return `<div class="grid overflow-hidden rounded-3xl bg-brand-600 text-white md:grid-cols-[1.15fr_1fr]">
    <div class="p-6 md:p-10"><h2 class="text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${t('visitTitle')}</h2>
      <p class="mt-3 max-w-lg text-brand-50">${t('visitText')}</p>
      <div class="mt-6 grid gap-4 sm:grid-cols-2">${item('map-pin', t('address'), tx(s.address))}${item('clock', t('hours'), tx(s.hours))}${item('phone', t('phone'), s.phone)}${item('send', t('telegram'), s.telegram || t('soonTg'))}</div>
      <a href="#aloqa" class="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 font-semibold text-brand-800 hover:bg-brand-50">${t('howToGet')}${ic('arrow-right', 'size-4')}</a></div>
    <div class="relative min-h-[240px]">${storefront()}</div></div>`;
}
function homeView() {
  const ps = active();
  const fresh = ps.slice().sort((a, b) => b.added.localeCompare(a.added)).slice(0, 10);
  const best = ps.slice().sort((a, b) => b.sold - a.sold).slice(0, 10);
  const sale = ps.filter(p => discOf(p) && p.stock > 0).sort((a, b) => discOf(b) - discOf(a)).slice(0, 10);
  return {
    html: `<section class="wrap pt-4 md:pt-6">${hero()}</section>
      <section class="wrap mt-4">${perks()}</section>
      <section class="wrap mt-10">${sectionHead(t('categories'), '#katalog', t('allCatalog'))}${catTiles()}</section>
      ${fresh.length ? `<section class="wrap mt-12">${sectionHead(t('newArrivals'), '#yangilar')}${row(fresh, 'new')}</section>` : ''}
      ${best.length ? `<section class="wrap mt-12">${sectionHead(t('bestsellers'), '#katalog')}${row(best, 'best')}</section>` : ''}
      ${sale.length ? `<section class="mt-12 bg-sale-50 py-10"><div class="wrap">${sectionHead(t('onSale'), '#aksiyalar', null, true)}${row(sale, 'sale')}</div></section>` : ''}
      <section class="wrap mt-12">${storeInfo()}</section>`,
    after: heroInit
  };
}

/* ---------- Katalog: kategoriya, filtr, saralash, sahifalash ---------- */
let F = {}, BASE = [];
const PER = 12;
function filtersHtml(base) {
  const brands = [...new Set(base.map(p => p.brand).filter(Boolean))].sort();
  const prices = base.map(priceOf), lo = prices.length ? Math.min(...prices) : 0, hi = prices.length ? Math.max(...prices) : 0;
  return `<div class="mb-4 flex items-center justify-between lg:hidden"><h2 class="text-xl font-bold">${t('filters')}</h2>
      <button data-act="filters-close" class="grid size-11 place-items-center rounded-xl hover:bg-paper" aria-label="${t('close')}">${ic('x')}</button></div>
    <div class="space-y-6">
      <fieldset><legend class="mb-3 font-semibold">${t('price')}, ${t('sum')}</legend>
        <div class="grid grid-cols-2 gap-2"><label class="block"><span class="mb-1 block text-[13px] text-muted">${t('from')}</span><input id="f-min" data-inp="fprice" inputmode="numeric" placeholder="${num(lo)}" value="${esc(F.min)}" class="${FIELD} h-11 px-3 num"></label>
        <label class="block"><span class="mb-1 block text-[13px] text-muted">${t('to')}</span><input id="f-max" data-inp="fprice" inputmode="numeric" placeholder="${num(hi)}" value="${esc(F.max)}" class="${FIELD} h-11 px-3 num"></label></div></fieldset>
      ${brands.length ? `<fieldset><legend class="mb-2 font-semibold">${t('brand')}</legend><div>${brands.map((b, i) => `
        <label class="flex min-h-11 items-center gap-3 rounded-lg px-1 hover:bg-paper"><input type="checkbox" id="f-brand-${i}" class="chk" data-inp="fbrand" value="${esc(b)}" ${F.brands.includes(b) ? 'checked' : ''}>
        <span class="text-sm">${esc(b)}</span><span class="ml-auto text-[13px] text-muted">${base.filter(p => p.brand === b).length}</span></label>`).join('')}</div></fieldset>` : ''}
      <fieldset><legend class="mb-2 font-semibold">${t('availability')}</legend>
        <label class="flex min-h-11 items-center gap-3 px-1"><input type="checkbox" id="f-stock" class="chk" data-inp="fflag" ${F.stock ? 'checked' : ''}><span class="text-sm">${t('onlyInStock')}</span></label>
        <label class="flex min-h-11 items-center gap-3 px-1"><input type="checkbox" id="f-sale" class="chk" data-inp="fflag" ${F.sale ? 'checked' : ''}><span class="text-sm">${t('onlySale')}</span></label></fieldset>
      <div class="flex gap-2"><button data-act="freset" class="${BTN2} h-11 flex-1 px-3 text-sm">${t('reset')}</button>
        <button data-act="filters-close" id="fshow" class="${BTN1} h-11 flex-1 px-3 text-sm lg:hidden">${t('showN', 0)}</button></div>
    </div>`;
}
function filtered() {
  const min = +String(F.min).replace(/\D/g, '') || 0, max = +String(F.max).replace(/\D/g, '') || Infinity;
  let list = BASE.filter(p => { const pr = priceOf(p); return pr >= min && pr <= max; });
  if (F.brands.length) list = list.filter(p => F.brands.includes(p.brand));
  if (F.stock) list = list.filter(p => p.stock > 0);
  if (F.sale) list = list.filter(p => discOf(p) > 0);
  const by = { pop: (a, b) => b.sold - a.sold, cheap: (a, b) => priceOf(a) - priceOf(b), exp: (a, b) => priceOf(b) - priceOf(a), new: (a, b) => b.added.localeCompare(a.added) };
  return list.sort(by[F.sort] || by.pop).sort((a, b) => (a.stock <= 0) - (b.stock <= 0));
}
function pager(cur, pages) {
  if (pages <= 1) return '';
  const b = (p, label, dis, on) => `<button data-act="page" data-p="${p}" ${dis ? 'disabled' : ''} ${on ? 'aria-current="page"' : ''} class="grid h-11 min-w-11 place-items-center rounded-xl px-3 text-sm font-semibold num ${on ? 'bg-brand-600 text-white' : 'border border-line text-ink2 hover:border-brand-600'} disabled:opacity-40">${label}</button>`;
  let h = b(cur - 1, ic('chevron-left', 'size-4'), cur === 1);
  for (let i = 1; i <= pages; i++) h += b(i, i, false, i === cur);
  return `<nav class="mt-8 flex flex-wrap justify-center gap-2" aria-label="${t('pages')}">${h}${b(cur + 1, ic('chevron-right', 'size-4'), cur === pages)}</nav>`;
}
function drawResults() {
  const el = $('#cat-results');
  if (!el) return;
  const list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER));
  F.page = Math.min(Math.max(1, F.page), pages);
  const n = (F.min ? 1 : 0) + (F.max ? 1 : 0) + F.brands.length + (F.stock ? 1 : 0) + (F.sale ? 1 : 0);
  $('#cat-count').textContent = t('nProducts', list.length);
  if ($('#fshow')) $('#fshow').textContent = t('showN', list.length);
  const fc = $('#fcount');
  if (fc) { fc.textContent = n; fc.classList.toggle('hidden', !n); }
  el.innerHTML = list.length
    ? `<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4">${list.slice((F.page - 1) * PER, F.page * PER).map(card).join('')}</div>${pager(F.page, pages)}`
    : emptyState('search', t('noResults'), t('noResultsText'), n ? `<button data-act="freset" class="${BTN1}">${t('reset')}</button>` : '');
}
const subChips = (top, cur) => {
  const list = subs(top.id);
  if (!list.length) return '';
  return `<div class="snapx noscroll -mx-4 mt-4 scroll-px-4 gap-2 px-4 md:mx-0 md:flex-wrap md:px-0">${[top, ...list].map(c => {
    const on = c.id === cur.id, cnt = active().filter(p => catIds(c.id).includes(p.cat)).length;
    return `<a href="#katalog-${c.slug}" class="flex h-11 items-center rounded-full border px-4 text-sm font-medium ${on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink2 hover:border-brand-600 hover:text-brand-700'}">${c === top ? t('all') : esc(cName(c))}<span class="ml-1.5 text-[13px] ${on ? 'text-brand-100' : 'text-muted'}">${cnt}</span></a>`;
  }).join('')}</div>`;
};
function catalogView(slug, mode) {
  const cat = slug ? db.categories.find(c => c.slug === slug) : null;
  if (slug && !cat) return notFoundView();
  const key = (slug || '') + '|' + (mode || '');
  if (F.key !== key) F = { key, min: '', max: '', brands: [], stock: false, sale: mode === 'sale', sort: mode === 'new' ? 'new' : 'pop', page: 1 };
  const top = cat ? (cat.parent ? C(cat.parent) : cat) : null;
  const base = cat ? active().filter(p => catIds(cat.id).includes(p.cat)) : active();
  const title = mode === 'sale' ? t('onSale') : mode === 'new' ? t('newArrivals') : cat ? cName(cat) : t('catalog');
  const crumbs = [[t('home'), '#']];
  if (cat || mode) crumbs.push([t('catalog'), '#katalog']);
  if (cat && cat.parent) crumbs.push([cName(top), '#katalog-' + top.slug]);
  const sorts = [['pop', t('sortPop')], ['cheap', t('sortCheap')], ['exp', t('sortExp')], ['new', t('sortNew')]];
  return {
    title,
    html: `<div class="wrap pt-4">${breadcrumbs(crumbs, title)}
      <div class="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><h1 class="text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${esc(title)}</h1><span id="cat-count" class="text-sm text-muted"></span></div>
      ${top ? subChips(top, cat) : !mode ? `<div class="mt-5">${catTiles()}</div>` : ''}
      <div class="mt-6 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div id="fback" data-act="filters-close" class="fixed inset-0 z-50 hidden bg-ink/40 lg:hidden"></div>
        <aside id="filters" class="filters" aria-label="${t('filters')}">${filtersHtml(base)}</aside>
        <div>
          <div class="mb-4 flex items-center gap-2">
            <button data-act="filters-open" class="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:border-brand-600 lg:hidden">${ic('sliders-horizontal', 'size-4')}${t('filters')}<span id="fcount" class="hidden min-w-5 rounded-full bg-brand-600 px-1.5 text-center text-xs leading-5 text-white"></span></button>
            <label for="sort" class="ml-auto hidden text-sm text-muted sm:block">${t('sortBy')}</label>
            <select id="sort" data-inp="sort" class="h-11 max-w-[60%] rounded-xl border border-line bg-white pl-3 pr-8 text-base font-medium text-ink focus:border-brand-600 focus:outline-none sm:max-w-none max-sm:ml-auto">${sorts.map(([v, l]) => `<option value="${v}" ${F.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </div>
          <div id="cat-results"></div>
        </div>
      </div></div>`,
    after: () => { BASE = base; drawResults(); }
  };
}
function openFilters(on) {
  $('#filters')?.classList.toggle('open', on);
  $('#fback')?.classList.toggle('hidden', !on);
  document.documentElement.style.overflow = on && innerWidth < 1024 ? 'hidden' : '';
}

/* ---------- Qidiruv (lotin va kirill yozuvida) ---------- */
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: "'", ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h' };
const norm = s => String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, ch => CYR[ch] ?? ch).replace(/[‘’ʻʼ`´]/g, "'").replace(/\s+/g, ' ').trim();
function searchAll(q) {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return { prods: [], cats: [] };
  const hay = p => norm([p.uz.name, p.ru && p.ru.name, p.brand, C(p.cat) && C(p.cat).uz, C(p.cat) && C(p.cat).ru, p.sku].join(' '));
  const prods = active().filter(p => { const h = hay(p); return words.every(w => h.includes(w)); })
    .map(p => ({ p, s: norm(pName(p)).startsWith(words[0]) ? 2 : norm(pName(p)).includes(words[0]) ? 1 : 0 }))
    .sort((a, b) => b.s - a.s || b.p.sold - a.p.sold).map(x => x.p);
  const cats = db.categories.filter(c => { const h = norm(c.uz + ' ' + c.ru); return words.every(w => h.includes(w)); });
  return { prods, cats };
}
function hl(text, q) {
  const i = text.toLowerCase().indexOf(q.trim().toLowerCase());
  if (!q.trim() || i < 0) return esc(text);
  const j = i + q.trim().length;
  return esc(text.slice(0, i)) + `<mark class="rounded bg-brand-100 text-ink">${esc(text.slice(i, j))}</mark>` + esc(text.slice(j));
}
let sugIdx = -1;
function drawSugg(v) {
  const box = $('#sugg');
  if (!box) return;
  const q = v.trim();
  sugIdx = -1;
  if (q.length < 2) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  const { prods, cats } = searchAll(q);
  box.innerHTML = (cats.length ? `<div class="border-b border-line p-2">${cats.slice(0, 3).map(c => `<a href="#katalog-${c.slug}" data-sug class="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm hover:bg-mist">${ic('layout-grid', 'size-4 text-brand-600')}<span class="text-muted">${t('inCategory')}:</span><b class="font-semibold">${hl(cName(c), q)}</b></a>`).join('')}</div>` : '')
    + (prods.length ? `<div class="p-2">${prods.slice(0, 6).map(p => `<a href="#mahsulot-${p.slug}" data-sug class="flex items-center gap-3 rounded-xl p-2 hover:bg-mist">
        <span class="size-12 shrink-0 rounded-lg bg-mist p-1"><img src="${esc(img0(p))}" alt="" class="size-full object-contain"></span>
        <span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">${hl(pName(p), q)}</span><span class="block truncate text-[13px] text-muted">${esc(cName(C(p.cat)))}</span></span>
        <span class="shrink-0 text-sm font-bold num ${discOf(p) ? 'text-sale-600' : ''}">${money(priceOf(p))}</span></a>`).join('')}</div>
      <button type="submit" class="flex h-12 w-full items-center justify-center gap-1 border-t border-line text-sm font-semibold text-brand-700 hover:bg-mist">${t('allResults', prods.length)}${ic('arrow-right', 'size-4')}</button>`
      : (cats.length ? '' : `<div class="p-5 text-sm text-muted">${t('noResults')}</div>`));
  box.classList.remove('hidden');
}
const hideSugg = () => { const b = $('#sugg'); if (b) { b.classList.add('hidden'); } sugIdx = -1; };
function searchView() {
  const q = S.q.trim();
  if (!q) return { title: t('searchTitle'), html: `<div class="wrap pt-6">${emptyState('search', t('searchEmpty'), t('noResultsText'))}</div>` };
  const { prods, cats } = searchAll(q);
  return {
    title: t('searchTitle'),
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], t('searchTitle'))}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${esc(t('searchFor', q))}</h1>
      <p class="mt-2 text-sm text-muted">${t('nProducts', prods.length)}</p>
      ${cats.length ? `<div class="mt-4 flex flex-wrap gap-2">${cats.map(c => `<a href="#katalog-${c.slug}" class="flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium hover:border-brand-600 hover:text-brand-700">${ic('layout-grid', 'size-4 text-brand-600')}${esc(cName(c))}</a>`).join('')}</div>` : ''}
      <div class="mt-6">${prods.length ? `<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">${prods.map(card).join('')}</div>`
        : emptyState('search', t('noResults'), t('noResultsText'), `<a href="#katalog" class="${BTN1}">${t('allCatalog')}</a>`)}</div></div>`
  };
}

/* ---------- Mahsulot sahifasi ---------- */
let SEL = {};
function gallery(p) {
  const ims = p.images.length ? p.images : [PH];
  return `<div class="relative overflow-hidden rounded-3xl bg-mist">
      <div id="gal" class="snapx noscroll aspect-square" tabindex="0" aria-label="${t('photos')}">${ims.map((s, i) => `
        <div class="relative w-full"><img src="${esc(s)}" alt="${esc(pName(p))} — ${i + 1}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="600" height="600" class="absolute inset-0 size-full object-contain p-[8%]"></div>`).join('')}</div>
      ${discOf(p) ? `<span class="absolute left-4 top-4 rounded-xl bg-sale-500 px-3 py-1 text-sm font-bold text-white num">−${discOf(p)}%</span>` : ''}
      ${ims.length > 1 ? `<button data-act="gal" data-d="-1" class="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow hover:bg-white" aria-label="${t('prev')}">${ic('chevron-left')}</button>
      <button data-act="gal" data-d="1" class="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow hover:bg-white" aria-label="${t('next')}">${ic('chevron-right')}</button>
      <span id="gal-n" class="absolute bottom-3 right-3 rounded-lg bg-white/90 px-2 py-0.5 text-[13px] font-semibold num">1 / ${ims.length}</span>` : ''}
    </div>
    ${ims.length > 1 ? `<div class="noscroll mt-3 flex gap-2 overflow-x-auto">${ims.map((s, i) => `<button data-act="gthumb" data-i="${i}" class="gthumb size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-mist p-1 md:size-20 ${i ? 'border-transparent' : 'border-brand-600'}" aria-label="${t('photo')} ${i + 1}"><img src="${esc(s)}" alt="" class="size-full object-contain" loading="lazy"></button>`).join('')}</div>` : ''}`;
}
function galleryInit() {
  const g = $('#gal');
  if (!g) return;
  const n = g.children.length;
  g.addEventListener('scroll', () => requestAnimationFrame(() => {
    const i = Math.round(g.scrollLeft / Math.max(1, g.clientWidth));
    if ($('#gal-n')) $('#gal-n').textContent = `${i + 1} / ${n}`;
    $$('.gthumb').forEach((b, j) => { b.classList.toggle('border-brand-600', j === i); b.classList.toggle('border-transparent', j !== i); });
  }), { passive: true });
}
const galGo = (d, idx) => { const g = $('#gal'); if (!g) return; const n = g.children.length, cur = Math.round(g.scrollLeft / g.clientWidth); const i = idx ?? Math.min(n - 1, Math.max(0, cur + d)); g.scrollTo({ left: i * g.clientWidth, behavior: 'smooth' }); };
function optsHtml(p) {
  let h = '';
  if (p.sizes.length) h += `<div class="mt-5"><div class="mb-2 font-semibold">${t('size')}${SEL.size ? `: <span class="text-brand-700">${esc(SEL.size)}</span>` : ''}</div>
    <div class="flex flex-wrap gap-2">${p.sizes.map(s => `<button data-act="pp-size" data-v="${esc(s)}" aria-pressed="${SEL.size === s}" class="h-11 min-w-12 rounded-xl border px-3 text-sm font-semibold ${SEL.size === s ? 'border-brand-600 bg-brand-50 text-brand-800 ring-2 ring-brand-600/20' : 'border-line hover:border-brand-600'}">${esc(s)}</button>`).join('')}</div></div>`;
  if (p.colors.length) h += `<div class="mt-5"><div class="mb-2 font-semibold">${t('color')}${SEL.color ? `: <span class="text-brand-700">${esc(colorName(p, SEL.color))}</span>` : ''}</div>
    <div class="flex flex-wrap gap-2">${p.colors.map(c => `<button data-act="pp-color" data-v="${esc(c.uz)}" aria-pressed="${SEL.color === c.uz}" class="flex h-11 items-center gap-2 rounded-xl border pl-2 pr-3 text-sm font-medium ${SEL.color === c.uz ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-600/20' : 'border-line hover:border-brand-600'}"><span class="size-6 rounded-full border border-black/15" style="background:${esc(c.hex)}"></span>${esc(tx(c))}</button>`).join('')}</div></div>`;
  if (SEL.err) h += `<p class="mt-3 flex items-center gap-1.5 text-sm font-semibold text-sale-600" role="alert">${ic('circle-alert', 'size-4')}${esc(SEL.err)}</p>`;
  return h;
}
const qtyBox = (act, q, big) => `<div class="flex ${big ? 'h-14' : 'h-12'} items-center rounded-xl border border-line bg-white">
  <button data-act="${act}" data-d="-1" class="grid h-full w-12 place-items-center text-ink2 hover:text-brand-700" aria-label="−">${ic('minus', 'size-4')}</button>
  <span class="w-8 text-center font-bold num">${q}</span>
  <button data-act="${act}" data-d="1" class="grid h-full w-12 place-items-center text-ink2 hover:text-brand-700" aria-label="+">${ic('plus', 'size-4')}</button></div>`;
const buyHtml = p => p.stock <= 0 ? `<button disabled class="${BTN1} h-14 flex-1">${t('soldOut')}</button>`
  : `${qtyBox('pp-qty', SEL.qty, true)}<button data-act="pp-add" class="${BTN1} h-14 flex-1 text-base">${ic('shopping-cart')}${t('addToCart')}</button>`;
const stickyBuy = p => `<div class="flex items-center gap-3"><div class="min-w-0 flex-1">${discOf(p) ? `<s class="block text-[13px] text-muted num">${money(p.price)}</s>` : ''}<b class="text-lg font-bold num ${discOf(p) ? 'text-sale-600' : ''}">${money(priceOf(p))}</b></div>
  ${p.stock > 0 ? `<button data-act="pp-add" class="${BTN1} h-12 flex-1 px-3 text-sm">${ic('shopping-cart', 'size-4')}${t('addToCart')}</button>` : `<button disabled class="${BTN1} h-12 flex-1">${t('soldOut')}</button>`}</div>`;
function productView(slug) {
  const p = db.products.find(x => x.slug === slug && x.active !== false);
  if (!p) return notFoundView();
  if (SEL.id !== p.id) SEL = { id: p.id, size: '', color: defColor(p), qty: 1, err: '' };
  const c = C(p.cat), top = c && c.parent ? C(c.parent) : c;
  const crumbs = [[t('home'), '#'], [t('catalog'), '#katalog']];
  if (top) crumbs.push([cName(top), '#katalog-' + top.slug]);
  if (c && c !== top) crumbs.push([cName(c), '#katalog-' + c.slug]);
  const similar = active().filter(x => x.id !== p.id && top && catIds(top.id).includes(x.cat))
    .sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat) || b.sold - a.sold).slice(0, 10);
  const info = [['truck', t('infoDelivery')], ['store', t('infoPickup')], ['wallet', t('infoPay')], ['rotate-ccw', t('infoReturn')]];
  return {
    title: pName(p),
    html: `<div class="wrap pt-4">${breadcrumbs(crumbs, pName(p))}
      <div class="mt-4 grid gap-6 md:grid-cols-2 md:gap-10">
        <div>${gallery(p)}</div>
        <div class="flex flex-col">
          ${p.brand ? `<span class="text-sm font-semibold text-brand-700">${esc(p.brand)}</span>` : ''}
          <h1 class="mt-1 text-2xl font-bold leading-[1.1] tracking-tight md:text-[34px]">${esc(pName(p))}</h1>
          <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">${stockHtml(p)}<span class="text-muted">${t('sku')}: ${esc(p.sku)}</span></div>
          <div class="mt-5 rounded-2xl bg-paper p-4 md:p-5">${priceHtml(p, true)}
            ${discOf(p) ? `<div class="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-sale-100 px-2.5 py-1 text-sm font-semibold text-sale-700">${ic('badge-percent', 'size-4')}${esc(t('youSave', money(p.price - p.sale)))}</div>` : ''}</div>
          <div id="pp-opts">${optsHtml(p)}</div>
          <div id="pp-buy" class="mt-5 flex gap-3">${buyHtml(p)}</div>
          <ul class="mt-6 grid gap-3 rounded-2xl border border-line p-4 text-sm sm:grid-cols-2">${info.map(([i, l]) => `<li class="flex items-center gap-2.5">${ic(i, 'size-5 shrink-0 text-brand-600')}<span>${esc(l)}</span></li>`).join('')}</ul>
        </div>
      </div>
      <div class="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section><h2 class="text-xl font-bold">${t('description')}</h2><p class="mt-3 max-w-[68ch] leading-relaxed text-ink2">${esc(pDesc(p))}</p></section>
        ${p.specs && p.specs.length ? `<section><h2 class="text-xl font-bold">${t('specs')}</h2><dl class="mt-3 overflow-hidden rounded-2xl border border-line">${p.specs.map(s => `
          <div class="grid grid-cols-2 gap-4 border-b border-line px-4 py-3 text-sm last:border-0 even:bg-paper"><dt class="text-muted">${esc(L === 'ru' ? s[1] || s[0] : s[0])}</dt><dd class="font-medium">${esc(L === 'ru' ? s[3] || s[2] : s[2])}</dd></div>`).join('')}</dl></section>` : ''}
      </div>
      ${similar.length ? `<section class="mt-12">${sectionHead(t('similar'))}${row(similar, 'sim')}</section>` : ''}
      <div class="h-20 md:hidden"></div></div>
      <div id="pp-sticky" class="fixed inset-x-0 bottom-16 z-30 border-t border-line bg-white/95 px-4 py-2.5 backdrop-blur md:hidden">${stickyBuy(p)}</div>`,
    after: galleryInit
  };
}
function ppAdd() {
  const p = P(SEL.id);
  if (!p) return;
  if (p.sizes.length && !SEL.size) SEL.err = t('chooseSize');
  else if (p.colors.length > 1 && !SEL.color) SEL.err = t('chooseColor');
  else SEL.err = '';
  if (SEL.err) {
    $('#pp-opts').innerHTML = optsHtml(p);
    $('#pp-opts').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  if (cartAdd(p.id, SEL.qty, SEL.size, SEL.color)) { toast(t('added'), 'ok', ['#savat', t('goCart')]); refreshCards(p.id); }
}

/* ---------- Savat ---------- */
function summary(tot, action, extra = '') {
  return `<aside class="rounded-3xl bg-paper p-5 md:p-6 lg:sticky lg:top-36">
    <h2 class="text-lg font-bold">${t('yourOrder')}</h2>${extra}
    <dl class="mt-4 space-y-2 text-sm">
      <div class="flex justify-between gap-4"><dt class="text-muted">${t('itemsN', tot.count)}</dt><dd class="num">${money(tot.full)}</dd></div>
      ${tot.save ? `<div class="flex justify-between gap-4 text-sale-600"><dt>${t('discount')}</dt><dd class="num">−${money(tot.save)}</dd></div>` : ''}
      <div class="flex justify-between gap-4"><dt class="text-muted">${t('delivery')}</dt><dd class="text-right">${t('deliveryByOperator')}</dd></div></dl>
    <div class="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4"><span class="font-semibold">${t('total')}</span><span class="text-2xl font-extrabold num">${money(tot.sum)}</span></div>
    <div class="mt-5">${action}</div></aside>`;
}
function lineHtml(l) {
  const p = l.p, pr = priceOf(p);
  const variant = [l.size && `${t('size')}: ${l.size}`, l.color && `${t('color')}: ${colorName(p, l.color)}`].filter(Boolean).join(' · ');
  return `<li class="flex gap-3 p-3 sm:gap-4 sm:p-4">
    <a href="#mahsulot-${p.slug}" class="size-20 shrink-0 rounded-2xl bg-mist p-1.5 sm:size-24"><img src="${esc(img0(p))}" alt="" class="size-full object-contain"></a>
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex gap-2"><a href="#mahsulot-${p.slug}" class="clamp2 flex-1 text-sm font-medium leading-snug hover:text-brand-700 sm:text-base">${esc(pName(p))}</a>
        <button data-act="cart-rm" data-k="${esc(l.k)}" class="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-sale-50 hover:text-sale-600" aria-label="${t('remove')}">${ic('trash-2')}</button></div>
      ${variant ? `<span class="text-[13px] text-muted">${esc(variant)}</span>` : ''}
      <div class="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
        <div class="flex h-11 items-center rounded-xl border border-line">
          <button data-act="cq" data-k="${esc(l.k)}" data-d="-1" class="grid h-full w-11 place-items-center hover:text-brand-700" aria-label="−">${ic('minus', 'size-4')}</button>
          <span class="w-8 text-center font-bold num">${l.qty}</span>
          <button data-act="cq" data-k="${esc(l.k)}" data-d="1" ${inCartQty(p.id) >= p.stock ? 'disabled' : ''} class="grid h-full w-11 place-items-center hover:text-brand-700 disabled:opacity-30" aria-label="+">${ic('plus', 'size-4')}</button></div>
        <div class="text-right"><div class="font-bold num">${money(pr * l.qty)}</div>${l.qty > 1 || discOf(p) ? `<div class="text-[13px] text-muted num">${l.qty} × ${money(pr)}${discOf(p) ? ` <s>${money(p.price)}</s>` : ''}</div>` : ''}</div>
      </div></div></li>`;
}
function cartView() {
  const lines = cartLines();
  if (!lines.length) return { title: t('cart'), html: `<div class="wrap pt-6">${emptyState('shopping-cart', t('cartEmpty'), t('cartEmptyText'), `<a href="#katalog" class="${BTN1}">${t('startShopping')}</a>`)}</div>` };
  const tot = cartTotals();
  return {
    title: t('cart'),
    html: `<div class="wrap pt-6"><h1 class="text-3xl font-bold tracking-tight md:text-[40px]">${t('cart')} <span class="text-2xl font-semibold text-muted num">${tot.count}</span></h1>
      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div><ul class="divide-y divide-line rounded-3xl border border-line">${lines.map(lineHtml).join('')}</ul>
        <button data-act="cart-clear" class="mt-3 inline-flex h-11 items-center gap-2 px-1 text-sm font-medium text-muted hover:text-sale-600">${ic('trash-2', 'size-4')}${t('clearCart')}</button></div>
        ${summary(tot, `<a href="#buyurtma" class="${BTN1} h-14 w-full text-base">${t('checkout')}${ic('arrow-right')}</a>`)}
      </div></div>`
  };
}

/* ---------- Buyurtma berish ---------- */
let CO = null;
const radioCard = (name, v, cur, i, title, sub, dis) => `<label class="relative flex min-h-16 items-start gap-3 rounded-2xl border p-4 ${dis ? 'cursor-not-allowed border-line bg-paper opacity-60' : cur === v ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-600/15' : 'border-line hover:border-brand-300'}">
  <input type="radio" class="rad mt-0.5" name="${name}" value="${v}" id="co-${name}-${v}" ${cur === v ? 'checked' : ''} ${dis ? 'disabled' : ''} data-inp="co-radio">
  <span class="flex-1"><span class="flex items-center gap-2 font-semibold">${ic(i, 'size-5 text-brand-700')}${esc(title)}</span><span class="mt-0.5 block text-[13px] text-muted">${esc(sub)}</span></span></label>`;
const coStep = (n, title, body) => `<section class="rounded-3xl border border-line p-5 md:p-6"><h2 class="mb-4 flex items-center gap-3 text-lg font-bold"><span class="grid size-8 place-items-center rounded-full bg-brand-600 text-sm text-white">${n}</span>${title}</h2>${body}</section>`;
const inv = e => (e ? 'aria-invalid="true"' : '');
function checkoutView() {
  const lines = cartLines();
  if (!lines.length) return cartView();
  if (!CO) CO = { name: me ? me.name : '', phone: me ? me.phone : '+998 ', delivery: 'delivery', address: me ? me.address || '' : '', landmark: '', payment: 'cash', comment: '', err: {} };
  const e = CO.err, tot = cartTotals();
  const items = `<ul class="mt-4 max-h-72 space-y-3 overflow-auto pr-1">${lines.map(l => `<li class="flex items-center gap-3"><span class="relative size-14 shrink-0 rounded-xl bg-white p-1"><img src="${esc(img0(l.p))}" alt="" class="size-full object-contain">
    <span class="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-ink px-1 text-xs font-bold leading-5 text-white">${l.qty}</span></span>
    <span class="clamp2 flex-1 text-sm">${esc(pName(l.p))}${l.size ? ` · ${esc(l.size)}` : ''}</span><span class="shrink-0 text-sm font-semibold num">${money(priceOf(l.p) * l.qty)}</span></li>`).join('')}</ul>`;
  return {
    title: t('checkoutTitle'),
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#'], [t('cart'), '#savat']], t('checkoutTitle'))}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${t('checkoutTitle')}</h1>
      ${!me ? `<div class="mt-4 flex gap-3 rounded-2xl bg-brand-50 p-4 text-sm text-brand-900">${ic('user', 'size-5 shrink-0 text-brand-700')}<div class="flex flex-1 flex-wrap items-center gap-x-4 gap-y-2"><span class="min-w-[16rem] flex-1">${t('coLoginHint')}</span>
        <span class="flex gap-4"><a href="#kirish" class="font-semibold text-brand-700 underline underline-offset-2">${t('login')}</a><a href="#royxatdan-otish" class="font-semibold text-brand-700 underline underline-offset-2">${t('register')}</a></span></div></div>` : ''}
      <form data-form="checkout" novalidate class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div class="space-y-5">
          ${coStep(1, t('coContacts'), `<div class="grid gap-4 sm:grid-cols-2">
            ${field('co-name', t('fName'), `<input id="co-name" name="name" data-inp="co" autocomplete="name" value="${esc(CO.name)}" ${inv(e.name)} class="${INPUT}" placeholder="${t('fNamePh')}">`, e.name)}
            ${field('co-phone', t('fPhone'), `<input id="co-phone" name="phone" data-inp="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(CO.phone)}" ${inv(e.phone)} class="${INPUT} num" placeholder="+998 90 123 45 67">`, e.phone)}</div>`)}
          ${coStep(2, t('coDelivery'), `<div class="grid gap-3 sm:grid-cols-2">${radioCard('delivery', 'delivery', CO.delivery, 'truck', t('dDelivery'), t('dDeliveryS'))}${radioCard('delivery', 'pickup', CO.delivery, 'store', t('dPickup'), tx(db.settings.address))}</div>
            ${CO.delivery === 'delivery' ? `<div class="mt-4 grid gap-4">
              ${field('co-address', t('fAddress'), `<textarea id="co-address" name="address" data-inp="co" rows="2" autocomplete="street-address" ${inv(e.address)} class="${AREA}" placeholder="${t('fAddressPh')}">${esc(CO.address)}</textarea>`, e.address)}
              ${field('co-landmark', t('fLandmark'), `<input id="co-landmark" name="landmark" data-inp="co" value="${esc(CO.landmark)}" class="${INPUT}" placeholder="${t('fLandmarkPh')}">`)}</div>` : ''}`)}
          ${coStep(3, t('coPayment'), `<div class="grid gap-3 sm:grid-cols-2">${radioCard('payment', 'cash', CO.payment, 'banknote', t('pCash'), t('pCashS'))}${radioCard('payment', 'card', CO.payment, 'credit-card', t('pCard'), t('pCardS'))}
            ${radioCard('payment', 'click', CO.payment, 'wallet', 'Click', t('soon'), true)}${radioCard('payment', 'payme', CO.payment, 'wallet', 'Payme', t('soon'), true)}</div>`)}
          ${coStep(4, t('coComment'), `<label for="co-comment" class="sr-only">${t('coComment')}</label><textarea id="co-comment" name="comment" data-inp="co" rows="3" class="${AREA}" placeholder="${t('fCommentPh')}">${esc(CO.comment)}</textarea>`)}
        </div>
        ${summary(tot, `<button type="submit" class="${BTN1} h-14 w-full text-base">${t('placeOrder')}</button><p class="mt-3 text-center text-[13px] leading-snug text-muted">${t('agree')} <a href="#yetkazib-berish" class="underline">${t('agreeLink')}</a></p>`, items)}
      </form></div>`
  };
}
function submitCheckout() {
  const e = {};
  if (CO.name.trim().length < 2) e.name = t('eName');
  if (!phoneOk(CO.phone)) e.phone = t('ePhone');
  if (CO.delivery === 'delivery' && CO.address.trim().length < 5) e.address = t('eAddress');
  CO.err = e;
  if (Object.keys(e).length) { render(); $('[aria-invalid="true"]')?.focus(); return; }
  const lines = cartLines();
  const o = {
    no: nextNo(), ts: Date.now(), status: 'NEW', name: CO.name.trim(), phone: fmtPhone(CO.phone), delivery: CO.delivery,
    address: CO.delivery === 'delivery' ? CO.address.trim() : '', landmark: CO.delivery === 'delivery' ? CO.landmark.trim() : '',
    payment: CO.payment, comment: CO.comment.trim(), user: me ? me.phone : null,
    items: lines.map(l => ({ id: l.p.id, name: { uz: l.p.uz.name, ru: (l.p.ru && l.p.ru.name) || l.p.uz.name }, price: priceOf(l.p), qty: l.qty, size: l.size || '', color: l.color ? (l.p.colors.find(c => c.uz === l.color) || { uz: l.color, ru: l.color }) : null }))
  };
  o.total = o.items.reduce((s, i) => s + i.price * i.qty, 0);
  orders.unshift(o);
  store.orders = orders;
  lines.forEach(l => { l.p.stock = Math.max(0, l.p.stock - l.qty); l.p.sold += l.qty; });
  store.db = db;
  if (me && !me.address && o.address) { me.address = o.address; store.users = users; }
  cart = []; store.cart = cart; CO = null;
  save(); updateBadges();
  location.hash = 'qabul-' + o.no;
}

/* ---------- Buyurtma qabul qilindi ---------- */
function orderInfo(o) {
  const row2 = (l, v) => `<div class="flex justify-between gap-4 py-1.5"><dt class="text-muted">${l}</dt><dd class="text-right font-medium">${v}</dd></div>`;
  return `<ul class="divide-y divide-line">${o.items.map(it => `<li class="flex justify-between gap-4 py-2.5 text-sm"><span>${esc(tx(it.name))}${it.size ? ` · ${esc(it.size)}` : ''}${it.color ? ` · ${esc(tx(it.color))}` : ''} <span class="text-muted">× ${it.qty}</span></span><span class="shrink-0 font-semibold num">${money(it.price * it.qty)}</span></li>`).join('')}</ul>
    <dl class="mt-3 border-t border-line pt-3 text-sm">
      ${row2(t('customer'), `${esc(o.name)}<br><span class="text-muted num">${esc(o.phone)}</span>`)}
      ${row2(t('receive'), o.delivery === 'delivery' ? `${t('dDelivery')}<br><span class="text-muted">${esc(o.address)}</span>` : `${t('dPickup')}<br><span class="text-muted">${esc(tx(db.settings.address))}</span>`)}
      ${row2(t('payment'), esc(tx(PAY[o.payment])))}${o.comment ? row2(t('comment'), esc(o.comment)) : ''}
      <div class="mt-2 flex items-baseline justify-between border-t border-line pt-3"><dt class="font-semibold">${t('total')}</dt><dd class="text-xl font-extrabold num">${money(o.total)}</dd></div></dl>`;
}
function successView(no) {
  const o = allOrders().find(x => x.no === no);
  if (!o) return notFoundView();
  return {
    title: t('orderAccepted'),
    html: `<div class="wrap max-w-4xl pt-6">
      <div class="relative overflow-hidden rounded-3xl bg-brand-600 p-6 text-white md:p-10">
        <div class="absolute -right-16 -top-16 size-64 rounded-full bg-white/10"></div>
        <span class="relative grid size-14 place-items-center rounded-2xl bg-white/15">${ic('circle-check', 'size-8')}</span>
        <h1 class="relative mt-5 text-3xl font-bold leading-[1.05] tracking-tight md:text-[44px]">${t('thanks')}</h1>
        <p class="relative mt-3 max-w-xl text-brand-50">${t('orderAcceptedText')}</p>
        <div class="relative mt-6 inline-flex flex-col rounded-2xl bg-white/10 px-5 py-3"><span class="text-sm text-brand-100">${t('orderNo')}</span><span class="text-3xl font-extrabold tracking-wide num">${esc(o.no)}</span></div>
      </div>
      <div class="mt-6 grid gap-6 md:grid-cols-2 md:items-start">
        <section class="rounded-3xl border border-line p-5"><div class="flex items-center justify-between gap-3"><h2 class="text-lg font-bold">${t('orderDetails')}</h2>${statusChip(o.status)}</div><div class="mt-2">${orderInfo(o)}</div></section>
        <section><p class="mb-3 flex items-center gap-2 text-sm font-medium text-muted">${ic('info', 'size-4 shrink-0')}${t('tgDemo')}</p>${tgPreview(o)}</section>
      </div>
      <div class="mt-6 flex flex-wrap gap-3"><a href="#katalog" class="${BTN1}">${t('continueShopping')}</a>${me ? `<a href="#kabinet" class="${BTN2}">${t('myOrders')}</a>` : ''}</div></div>`
  };
}

/* ---------- Ma'lumot sahifalari ---------- */
const PAGES = {
  uz: {
    about: { title: 'Biz haqimizda', lead: 'Shara-Bara Mall — Toshkentdagi universal do‘kon. Oziq-ovqatdan maishiy texnikagacha — kundalik hayot uchun kerakli hamma narsa bir joyda.',
      body: ['Saytda mahsulotni tanlang va buyurtma bering: operatorimiz qo‘ng‘iroq qilib buyurtmani tasdiqlaydi, so‘ng uni manzilingizga yetkazamiz yoki do‘konda tayyorlab qo‘yamiz.', 'Assortiment doimiy yangilanib boradi, aksiya va chegirmalar bosh sahifada e’lon qilinadi.'],
      values: [['layout-grid', 'Keng tanlov', 'Olti yo‘nalish: oziq-ovqatdan elektronikagacha'], ['tag', 'Ochiq narxlar', 'Narx va chegirmalar saytda aniq ko‘rsatiladi'], ['shield-check', 'Ishonchli xizmat', 'Almashtirish, qaytarish va kafolat']],
      stats: ['ta yo‘nalish', 'ta mahsulot (demo)', 'har kuni'] },
    delivery: [
      ['truck', 'Yetkazib berish', ['Toshkent shahri bo‘ylab yetkazib beramiz.', 'Buyurtma tasdiqlangach, kuryer siz bilan kelishilgan vaqtda keladi.', 'Yetkazib berish narxi manzilga qarab belgilanadi — operator buyurtmani tasdiqlashda aytadi.']],
      ['store', 'Do‘kondan olib ketish', ['Buyurtmani do‘kondan bepul olib ketishingiz mumkin.', 'Buyurtma tayyor bo‘lgach, sizga qo‘ng‘iroq qilamiz.']],
      ['wallet', 'To‘lov', ['Naqd pul — mahsulotni qabul qilganda.', 'Bank kartasi — kuryer yoki kassadagi terminal orqali.', 'Click va Payme orqali onlayn to‘lov tez orada qo‘shiladi.']],
      ['rotate-ccw', 'Almashtirish va qaytarish', ['Mahsulotni almashtirish va qaytarish O‘zbekiston Respublikasining «Iste’molchilarning huquqlarini himoya qilish to‘g‘risida»gi qonuniga muvofiq amalga oshiriladi.', 'Mahsulotning tovar ko‘rinishi, qadog‘i va xarid cheki saqlangan bo‘lishi kerak.', 'Qaytarib bo‘lmaydigan mahsulotlar ro‘yxati qonunchilik bilan belgilanadi.']]
    ]
  },
  ru: {
    about: { title: 'О нас', lead: 'Shara-Bara Mall — универсальный магазин в Ташкенте. От продуктов до бытовой техники — всё нужное для повседневной жизни в одном месте.',
      body: ['Выберите товар на сайте и оформите заказ: оператор позвонит и подтвердит его, а затем мы доставим заказ по адресу или подготовим его в магазине.', 'Ассортимент постоянно обновляется, акции и скидки публикуются на главной странице.'],
      values: [['layout-grid', 'Большой выбор', 'Шесть направлений: от продуктов до электроники'], ['tag', 'Честные цены', 'Цены и скидки указаны на сайте'], ['shield-check', 'Надёжный сервис', 'Обмен, возврат и гарантия']],
      stats: ['направлений', 'товаров (демо)', 'ежедневно'] },
    delivery: [
      ['truck', 'Доставка', ['Доставляем по Ташкенту.', 'После подтверждения заказа курьер приедет в согласованное с вами время.', 'Стоимость доставки зависит от адреса — оператор сообщит её при подтверждении заказа.']],
      ['store', 'Самовывоз', ['Заказ можно бесплатно забрать в магазине.', 'Когда заказ будет готов, мы вам позвоним.']],
      ['wallet', 'Оплата', ['Наличными — при получении.', 'Банковской картой — через терминал у курьера или на кассе.', 'Онлайн-оплата через Click и Payme скоро появится.']],
      ['rotate-ccw', 'Обмен и возврат', ['Обмен и возврат товара осуществляются в соответствии с Законом Республики Узбекистан «О защите прав потребителей».', 'Должны быть сохранены товарный вид, упаковка и чек.', 'Перечень товаров, не подлежащих возврату, установлен законодательством.']]
    ]
  }
};
function aboutView() {
  const a = PAGES[L].about, s = db.settings;
  const stats = [[tops().length, a.stats[0]], [active().length, a.stats[1]], [(tx(s.hours).match(/\d{1,2}:\d{2}.\d{1,2}:\d{2}/) || [''])[0], a.stats[2]]];
  return {
    title: a.title,
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], a.title)}
      <div class="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
        <div><h1 class="text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">${esc(a.title)}</h1><p class="mt-4 text-lg leading-relaxed text-ink2">${esc(a.lead)}</p>
          ${a.body.map(x => `<p class="mt-3 max-w-[68ch] leading-relaxed text-muted">${esc(x)}</p>`).join('')}</div>
        <div class="relative min-h-[260px] overflow-hidden rounded-3xl">${storefront()}</div></div>
      <div class="mt-10 grid grid-cols-3 gap-3">${stats.map(([n, l]) => `<div class="rounded-3xl bg-mist p-4 md:p-6"><div class="text-2xl font-extrabold text-brand-700 md:text-4xl num">${esc(n)}</div><div class="mt-1 text-[13px] text-muted md:text-sm">${esc(l)}</div></div>`).join('')}</div>
      <div class="mt-4 grid gap-3 md:grid-cols-3">${a.values.map(([i, h, x]) => `<div class="rounded-3xl border border-line p-6"><span class="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic(i, 'size-6')}</span><h2 class="mt-4 text-lg font-bold">${esc(h)}</h2><p class="mt-1 text-muted">${esc(x)}</p></div>`).join('')}</div>
      <p class="mt-6 text-[13px] text-muted">${t('sampleText')}</p></div>`
  };
}
function contactsView() {
  const s = db.settings;
  const mapUrl = 'https://yandex.uz/maps/?text=' + encodeURIComponent(s.address.uz);
  const cardC = (i, l, v, extra = '') => `<div class="flex gap-4 rounded-3xl border border-line p-5"><span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic(i, 'size-6')}</span><div class="min-w-0"><div class="text-sm text-muted">${l}</div><div class="mt-0.5 text-lg font-semibold">${v}</div>${extra}</div></div>`;
  return {
    title: t('contacts'),
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], t('contacts'))}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">${t('contacts')}</h1>
      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div class="grid content-start gap-3">
          ${cardC('phone', t('phone'), `<span class="num">${esc(s.phone)}</span>`, `<a href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}" class="mt-1 inline-block text-sm font-semibold text-brand-700 underline underline-offset-2">${L === 'ru' ? 'Позвонить' : 'Qo‘ng‘iroq qilish'}</a>`)}
          ${cardC('send', t('telegram'), s.telegram ? esc(s.telegram) : `<span class="text-muted">${t('soonTg')}</span>`)}
          ${cardC('map-pin', t('address'), esc(tx(s.address)))}
          ${cardC('clock', t('hours'), esc(tx(s.hours)))}
        </div>
        <div class="relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl bg-brand-50 p-6">
          <div class="absolute inset-0 opacity-60" style="background-image:radial-gradient(circle at 1px 1px,#a6f4c5 1.5px,transparent 0);background-size:22px 22px"></div>
          <div class="absolute left-1/2 top-[38%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"><span class="grid size-16 place-items-center rounded-full bg-brand-600 text-white shadow-xl ring-8 ring-brand-600/15">${ic('map-pin', 'size-8')}</span><span class="mt-3 rounded-xl bg-white px-3 py-1.5 text-sm font-semibold shadow">${esc(tx(s.address))}</span></div>
          <div class="relative flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/90 p-4 backdrop-blur"><span class="text-sm text-muted">${t('mapNote')}</span>
            <a href="${esc(mapUrl)}" target="_blank" rel="noopener" class="${BTN1} h-11 text-sm">${ic('external-link', 'size-4')}${t('openMap')}</a></div>
        </div>
      </div></div>`
  };
}
function deliveryView() {
  const secs = PAGES[L].delivery, title = t('navDelivery');
  return {
    title,
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], title)}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">${title}</h1>
      <div class="mt-6 grid gap-4 md:grid-cols-2">${secs.map(([i, h, list]) => `<section class="rounded-3xl border border-line p-6"><div class="flex items-center gap-3"><span class="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic(i, 'size-6')}</span><h2 class="text-xl font-bold">${esc(h)}</h2></div>
        <ul class="mt-4 space-y-2.5">${list.map(x => `<li class="flex gap-2.5 leading-relaxed text-ink2">${ic('check', 'size-5 mt-0.5 shrink-0 text-brand-600')}<span>${esc(x)}</span></li>`).join('')}</ul>
        ${i === 'store' ? `<p class="mt-4 rounded-2xl bg-mist p-3 text-sm"><b>${esc(tx(db.settings.address))}</b><br><span class="text-muted">${esc(tx(db.settings.hours))}</span></p>` : ''}</section>`).join('')}</div>
      <p class="mt-6 text-[13px] text-muted">${t('sampleText')}</p></div>`
  };
}

/* ---------- Kabinet: kirish, ro'yxatdan o'tish, buyurtmalarim ---------- */
let AUTH = { err: {}, v: {} };
const authShell = (title, text, body) => `<div class="wrap max-w-lg pt-8"><div class="rounded-3xl border border-line p-6 md:p-8">
  <span class="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic('user', 'size-6')}</span>
  <h1 class="mt-4 text-3xl font-bold tracking-tight">${title}</h1><p class="mt-2 text-muted">${text}</p>${body}</div>
  <p class="mt-4 flex items-center gap-2 text-[13px] text-muted">${ic('info', 'size-4 shrink-0')}${t('demoAuth')}</p></div>`;
function loginView() {
  if (me) { location.replace('#kabinet'); return { html: '' }; }
  const e = AUTH.err, v = AUTH.v;
  return {
    title: t('loginTitle'),
    html: authShell(t('loginTitle'), t('loginText'), `<form data-form="login" novalidate class="mt-6 space-y-4">
      ${e.form ? `<p class="rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700" role="alert">${esc(e.form)}</p>` : ''}
      ${field('lg-phone', t('fPhone'), `<input id="lg-phone" name="phone" data-inp="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(v.phone || '+998 ')}" class="${INPUT} num">`)}
      ${field('lg-pass', t('password'), `<input id="lg-pass" name="pass" type="password" autocomplete="current-password" class="${INPUT}">`)}
      <button class="${BTN1} w-full">${ic('log-in')}${t('login')}</button>
      <p class="text-center text-sm text-muted">${t('noAccount')} <a href="#royxatdan-otish" class="font-semibold text-brand-700 underline underline-offset-2">${t('register')}</a></p></form>`)
  };
}
function registerView() {
  if (me) { location.replace('#kabinet'); return { html: '' }; }
  const e = AUTH.err, v = AUTH.v;
  return {
    title: t('registerTitle'),
    html: authShell(t('registerTitle'), t('registerText'), `<form data-form="register" novalidate class="mt-6 space-y-4">
      ${field('rg-name', t('fName'), `<input id="rg-name" name="name" autocomplete="name" value="${esc(v.name || '')}" ${inv(e.name)} class="${INPUT}" placeholder="${t('fNamePh')}">`, e.name)}
      ${field('rg-phone', t('fPhone'), `<input id="rg-phone" name="phone" data-inp="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(v.phone || '+998 ')}" ${inv(e.phone)} class="${INPUT} num">`, e.phone)}
      ${field('rg-pass', t('password'), `<input id="rg-pass" name="pass" type="password" autocomplete="new-password" ${inv(e.pass)} class="${INPUT}">`, e.pass)}
      ${field('rg-pass2', t('password2'), `<input id="rg-pass2" name="pass2" type="password" autocomplete="new-password" ${inv(e.pass2)} class="${INPUT}">`, e.pass2)}
      <button class="${BTN1} w-full">${ic('user-plus')}${t('register')}</button>
      <p class="text-center text-sm text-muted">${t('haveAccount')} <a href="#kirish" class="font-semibold text-brand-700 underline underline-offset-2">${t('login')}</a></p></form>`)
  };
}
async function submitLogin(f) {
  const phone = fmtPhone(f.phone.value), u = users.find(x => x.phone === phone);
  AUTH.v = { phone };
  if (!u || u.pass !== await hashPass(f.pass.value)) { AUTH.err = { form: t('eLogin') }; render(); return; }
  loginAs(u);
}
async function submitRegister(f) {
  const v = { name: f.name.value.trim(), phone: fmtPhone(f.phone.value) }, e = {};
  if (v.name.length < 2) e.name = t('eName');
  if (!phoneOk(v.phone)) e.phone = t('ePhone');
  else if (users.some(u => u.phone === v.phone)) e.phone = t('eExists');
  if (f.pass.value.length < 6) e.pass = t('ePass');
  else if (f.pass.value !== f.pass2.value) e.pass2 = t('ePass2');
  AUTH = { err: e, v };
  if (Object.keys(e).length) { render(); $('[aria-invalid="true"]')?.focus(); return; }
  const u = { name: v.name, phone: v.phone, pass: await hashPass(f.pass.value), address: '', created: Date.now() };
  users.push(u); saveUsers();
  loginAs(u);
}
function loginAs(u) {
  me = u; store.session = u.phone; save();
  AUTH = { err: {}, v: {} };
  CO = null;
  renderShell();
  toast(t('welcome', u.name.split(' ')[0]));
  location.hash = cartLines().length ? 'buyurtma' : 'kabinet';
}
function accountView() {
  if (!me) { location.replace('#kirish'); return { html: '' }; }
  const mine = allOrders().filter(o => o.user === me.phone);
  return {
    title: t('account'),
    html: `<div class="wrap pt-6">
      <div class="flex flex-wrap items-center gap-4 rounded-3xl bg-brand-600 p-6 text-white md:p-8">
        <span class="grid size-16 place-items-center rounded-2xl bg-white/15 text-2xl font-bold">${esc(me.name.trim().charAt(0).toUpperCase())}</span>
        <div class="min-w-0 flex-1"><h1 class="text-2xl font-bold md:text-3xl">${esc(t('hello', me.name.split(' ')[0]))}</h1><p class="text-brand-100 num">${esc(me.phone)} · ${t('ordersN', mine.length)}</p></div>
        <button data-act="logout" class="inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold hover:bg-white/25">${ic('log-out', 'size-4')}${t('logout')}</button>
      </div>
      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section><h2 class="text-xl font-bold">${t('myOrders')}</h2>
          ${mine.length ? `<div class="mt-4 space-y-3">${mine.map(o => `<details class="group rounded-3xl border border-line p-4 open:bg-paper md:p-5">
            <summary class="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2"><b class="num">${esc(o.no)}</b><span class="text-sm text-muted num">${fmtDate(o.ts)}</span>${statusChip(o.status)}
              <span class="ml-auto font-bold num">${money(o.total)}</span>${ic('chevron-down', 'size-5 text-muted transition group-open:rotate-180')}</summary>
            <div class="mt-3">${orderInfo(o)}</div></details>`).join('')}</div>`
          : emptyState('package', t('noOrders'), t('noOrdersText'), `<a href="#katalog" class="${BTN1}">${t('startShopping')}</a>`)}</section>
        <section class="rounded-3xl border border-line p-5"><h2 class="text-lg font-bold">${t('profile')}</h2>
          <form data-form="profile" class="mt-4 space-y-4">
            ${field('pf-name', t('fName'), `<input id="pf-name" name="name" value="${esc(me.name)}" class="${INPUT}">`)}
            ${field('pf-address', t('fAddress'), `<textarea id="pf-address" name="address" rows="3" class="${AREA}" placeholder="${t('fAddressPh')}">${esc(me.address || '')}</textarea>`)}
            <button class="${BTN1} w-full">${t('saveBtn')}</button></form></section>
      </div></div>`
  };
}

function notFoundView() {
  return { title: t('notFound'), html: `<div class="wrap pt-6">${emptyState('circle-alert', t('notFound'), t('notFoundText'), `<a href="#" class="${BTN1}">${t('toHome')}</a>`)}</div>` };
}

// ===== 3-admin.js =====
/* =========================================================================
   3-admin.js — admin panel (demo): statistika, buyurtmalar, mahsulotlar,
   kategoriyalar, bannerlar, Excel/CSV import, sozlamalar
   To'liq saytda parol .env faylida (ADMIN_PASSWORD) saqlanadi.
   ========================================================================= */

const ADMIN_PASS = 'admin';
let adminOk = (() => { try { return sessionStorage.getItem('sbm-admin') === '1'; } catch { return false; } })();
const ANAV = [['', 'layout-dashboard', 'Statistika'], ['buyurtmalar', 'clipboard-list', 'Buyurtmalar'], ['mahsulotlar', 'package', 'Mahsulotlar'],
  ['kategoriyalar', 'folder-tree', 'Kategoriyalar'], ['bannerlar', 'image', 'Bannerlar'], ['import', 'file-spreadsheet', 'Excel / CSV import'], ['sozlamalar', 'settings', 'Sozlamalar']];
const uz = o => (o && o.uz) || '';
const catLabel = c => (c ? (c.parent ? uz(C(c.parent)) + ' › ' : '') + c.uz : '—');
const sumOf = a => a.reduce((s, o) => s + o.total, 0);
const somU = n => num(n) + ' so‘m';
const ACARD = 'rounded-3xl border border-line bg-white';
const ALBL = 'mb-1.5 block text-sm font-semibold text-ink2';

/* Rasmni brauzerda kichraytirib, data URL ko'rinishida saqlash (demo uchun) */
function readImage(file, max = 900) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        let url = cv.toDataURL('image/webp', 0.82);
        if (!url.startsWith('data:image/webp')) {
          const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height;
          const x = c2.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c2.width, c2.height); x.drawImage(cv, 0, 0);
          url = c2.toDataURL('image/jpeg', 0.85);
        }
        res(url);
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
const slugify = s => norm(s).replace(/['‘’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mahsulot';
function uniqueSlug(base, list, selfId) {
  let s = base, i = 2;
  while (list.some(x => x.slug === s && x.id !== selfId)) s = `${base}-${i++}`;
  return s;
}

/* ---------- Kirish va umumiy ko'rinish ---------- */
function adminLogin() {
  return {
    title: 'Admin panel',
    html: `<div class="grid min-h-screen place-items-center bg-brand-950 p-4">
      <form data-form="alogin" novalidate class="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl md:p-8">
        ${logo()}<h1 class="mt-6 text-2xl font-bold">Admin panel</h1><p class="mt-1 text-muted">Davom etish uchun parolni kiriting.</p>
        ${AERR.login ? `<p class="mt-4 rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700" role="alert">${esc(AERR.login)}</p>` : ''}
        <div class="mt-5">${field('a-pass', 'Parol', `<input id="a-pass" name="pass" type="password" autocomplete="current-password" class="${INPUT}" autofocus>`)}</div>
        <button class="${BTN1} mt-4 w-full">${ic('lock', 'size-4')}Kirish</button>
        <p class="mt-4 rounded-xl bg-mist p-3 text-sm text-ink2">Demo parol: <b class="font-mono">admin</b>. To‘liq saytda parol serverdagi <code>.env</code> faylida saqlanadi.</p>
        <a href="#" class="mt-4 flex h-11 items-center justify-center gap-1 text-sm font-semibold text-brand-700">${ic('arrow-left', 'size-4')}Saytga qaytish</a>
      </form></div>`
  };
}
let AERR = {};
function adminShell(sub, title, body, actions = '') {
  const sec = sub.startsWith('mahsulot-') ? 'mahsulotlar' : sub;
  const newCnt = allOrders().filter(o => o.status === 'NEW').length;
  return `<div class="min-h-screen bg-paper lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
    <aside class="bg-brand-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div class="flex items-center justify-between gap-3 p-4 lg:p-5">${logo(true)}<span class="rounded-lg bg-white/10 px-2 py-1 text-[13px] font-semibold">Admin</span></div>
      <nav class="noscroll flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">${ANAV.map(([k, i, l]) => `
        <a href="#admin${k ? '-' + k : ''}" class="flex h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-medium ${sec === k ? 'bg-white text-brand-900' : 'text-brand-100 hover:bg-white/10 hover:text-white'}">${ic(i, 'size-5 shrink-0')}<span>${l}</span>
        ${k === 'buyurtmalar' && newCnt ? `<span class="ml-auto rounded-full bg-sale-500 px-2 text-xs font-bold leading-5 text-white">${newCnt}</span>` : ''}</a>`).join('')}</nav>
      <div class="mt-auto hidden border-t border-white/10 p-3 lg:block">
        <a href="#" class="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-brand-100 hover:bg-white/10 hover:text-white">${ic('store', 'size-5')}Saytga qaytish</a>
        <button data-act="alogout" class="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-brand-100 hover:bg-white/10 hover:text-white">${ic('log-out', 'size-5')}Chiqish</button></div>
    </aside>
    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-3 border-b border-line bg-white px-4 py-3 md:px-8 md:py-4">
        <h1 class="text-xl font-bold tracking-tight md:text-2xl">${esc(title)}</h1>
        <div class="ml-auto flex items-center gap-2">${actions}
          <a href="#" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600 lg:hidden" aria-label="Saytga qaytish">${ic('store')}</a>
          <button data-act="alogout" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600 lg:hidden" aria-label="Chiqish">${ic('log-out')}</button></div>
      </div>
      <div class="p-4 md:p-8">${body}</div>
    </div></div>`;
}
function adminView(sub = '') {
  if (!adminOk) return adminLogin();
  let v;
  if (!sub) v = aDash();
  else if (sub === 'buyurtmalar') v = aOrders();
  else if (sub === 'mahsulotlar') v = aProducts();
  else if (sub.startsWith('mahsulot-')) v = aProductForm(sub.slice(9));
  else if (sub === 'kategoriyalar') v = aCats();
  else if (sub === 'bannerlar') v = aBanners();
  else if (sub === 'import') v = aImport();
  else if (sub === 'sozlamalar') v = aSettings();
  else return notFoundView();
  const after = () => {
    if (v.after) v.after();
    const cur = $('aside nav a.bg-white');
    if (cur && innerWidth < 1024) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
  };
  return { title: 'Admin · ' + v.title, html: adminShell(sub, v.title, v.html, v.actions), after };
}

/* ---------- Statistika ---------- */
function aDash() {
  const os = allOrders(), now = new Date(), today = dayKey(now), month = today.slice(0, 7);
  const valid = os.filter(o => o.status !== 'CANCELLED');
  const tOrd = valid.filter(o => dayKey(new Date(o.ts)) === today), mOrd = valid.filter(o => dayKey(new Date(o.ts)).startsWith(month));
  const newCnt = os.filter(o => o.status === 'NEW').length;
  const low = db.products.filter(p => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now); d.setDate(d.getDate() - 13 + i);
    const k = dayKey(d), list = valid.filter(o => dayKey(new Date(o.ts)) === k);
    return { k, d, n: list.length, s: sumOf(list) };
  });
  const maxS = Math.max(1, ...days.map(d => d.s)), sum14 = days.reduce((s, d) => s + d.s, 0);
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const kpi = (label, big, sub, accent) => `<div class="${ACARD} p-5"><div class="text-sm text-muted">${label}</div><div class="mt-1 text-3xl font-extrabold tracking-tight num ${accent ? 'text-brand-700' : ''}">${big}</div><div class="mt-1 text-sm text-ink2 num">${sub}</div></div>`;
  return {
    title: 'Statistika',
    html: `<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        ${kpi('Bugungi buyurtmalar', tOrd.length + ' ta', somU(sumOf(tOrd)), true)}
        ${kpi(`Shu oy (${months[now.getMonth()]})`, mOrd.length + ' ta', somU(sumOf(mOrd)))}
        ${kpi('Yangi, tasdiq kutmoqda', newCnt + ' ta', `<a href="#admin-buyurtmalar" class="font-semibold text-brand-700 underline underline-offset-2">Buyurtmalarga o‘tish</a>`)}
        ${kpi('Mahsulotlar', db.products.length + ' ta', `${db.products.filter(p => p.stock <= 0).length} tasi tugagan, ${low.filter(p => p.stock > 0).length} tasi kam qoldi`)}
      </div>
      <div class="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section class="${ACARD} p-5 md:p-6"><div class="flex flex-wrap items-baseline justify-between gap-2"><h2 class="text-lg font-bold">So‘nggi 14 kun tushumi</h2><span class="text-sm text-muted num">jami ${somU(sum14)}</span></div>
          <div class="mt-6 flex h-48 items-end gap-1.5 sm:gap-2">${days.map(d => `<div class="group relative flex h-full flex-1 flex-col justify-end" title="${d.k}: ${d.n} ta · ${somU(d.s)}">
            <span class="mb-1 hidden text-center text-[13px] font-semibold text-ink2 group-hover:block num">${d.n}</span>
            <span class="block rounded-t-lg ${d.k === today ? 'bg-brand-600' : 'bg-brand-200 group-hover:bg-brand-400'}" style="height:${Math.max(2, Math.round(d.s / maxS * 100))}%"></span></div>`).join('')}</div>
          <div class="mt-2 flex gap-1.5 sm:gap-2">${days.map(d => `<span class="flex-1 text-center text-[13px] num ${d.k === today ? 'font-bold text-brand-700' : 'text-muted'}">${d.d.getDate()}</span>`).join('')}</div>
          <p class="mt-3 text-[13px] text-muted">Ustun ustiga olib boring — kunlik buyurtmalar soni va summasi ko‘rinadi. Bekor qilingan buyurtmalar hisobga olinmaydi.</p></section>
        <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Omborda kam qolganlar</h2>
          ${low.length ? `<ul class="mt-3 divide-y divide-line">${low.slice(0, 7).map(p => `<li class="flex items-center gap-3 py-2.5"><span class="size-10 shrink-0 rounded-lg bg-mist p-1"><img src="${esc(img0(p))}" alt="" class="size-full object-contain"></span>
            <a href="#admin-mahsulot-${p.id}" class="clamp2 flex-1 text-sm hover:text-brand-700">${esc(p.uz.name)}</a><span class="shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-bold ${p.stock <= 0 ? 'bg-sale-50 text-sale-700' : 'bg-warn-50 text-warn-600'}">${p.stock <= 0 ? 'tugagan' : p.stock + ' dona'}</span></li>`).join('')}</ul>`
          : '<p class="mt-3 text-sm text-muted">Hammasi yetarli.</p>'}</section>
      </div>
      <section class="${ACARD} mt-4 p-5 md:p-6"><div class="flex items-center justify-between gap-3"><h2 class="text-lg font-bold">So‘nggi buyurtmalar</h2><a href="#admin-buyurtmalar" class="flex h-11 items-center gap-1 text-sm font-semibold text-brand-700">Barchasi${ic('chevron-right', 'size-4')}</a></div>
        <div class="mt-2 divide-y divide-line">${os.slice(0, 6).map(o => `<div class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[110px_1fr_150px_140px]">
          <b class="num">${esc(o.no)}</b><span class="text-sm sm:order-none">${esc(o.name)} <span class="block text-[13px] text-muted num sm:inline">${fmtDate(o.ts)}</span></span>
          <span class="font-semibold num">${somU(o.total)}</span><span class="justify-self-end sm:justify-self-start">${statusChip(o.status)}</span></div>`).join('')}</div>
        <p class="mt-3 text-[13px] text-muted">SB-10001…SB-10016 — namunaviy buyurtmalar. Saytda bergan buyurtmalaringiz ham shu yerda chiqadi.</p></section>`
  };
}

/* ---------- Buyurtmalar ---------- */
let AO = { st: 'ALL', q: '', open: '' };
const NEXT = { NEW: ['CONFIRMED', 'Tasdiqlash'], CONFIRMED: ['SHIPPING', 'Yetkazishga berish'], SHIPPING: ['DONE', 'Bajarildi'] };
function aOrders() {
  const os = allOrders();
  const list = os.filter(o => AO.st === 'ALL' || o.status === AO.st).filter(o => !AO.q || norm(`${o.no} ${o.name} ${o.phone}`).includes(norm(AO.q)));
  const chip = (k, l, n) => `<button data-act="ao-st" data-v="${k}" class="flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium ${AO.st === k ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white hover:border-brand-600'}">${l}<span class="text-[13px] ${AO.st === k ? 'text-brand-100' : 'text-muted'}">${n}</span></button>`;
  return {
    title: 'Buyurtmalar',
    html: `<div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="noscroll -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">${chip('ALL', 'Hammasi', os.length)}${Object.entries(STATUS).map(([k, s]) => chip(k, s.uz, os.filter(o => o.status === k).length)).join('')}</div>
        <div class="relative lg:ml-auto lg:w-72"><label for="ao-q" class="sr-only">Qidirish</label><input id="ao-q" data-inp="ao-q" value="${esc(AO.q)}" placeholder="Raqam, ism yoki telefon" class="${INPUT} pl-11"><span class="pointer-events-none absolute left-3.5 top-3.5 text-muted">${ic('search')}</span></div></div>
      <div class="mt-4 space-y-3">${list.length ? list.map(o => `<div class="${ACARD} overflow-hidden">
        <div class="grid grid-cols-[1fr_auto] items-center gap-3 p-4 md:grid-cols-[120px_minmax(0,1fr)_150px_200px_auto] md:p-5">
          <div><b class="num">${esc(o.no)}</b><div class="text-[13px] text-muted num">${fmtDate(o.ts)}</div></div>
          <div class="order-3 col-span-2 md:order-none md:col-span-1"><div class="font-medium">${esc(o.name)}</div><div class="text-[13px] text-muted"><span class="num">${esc(o.phone)}</span> · ${o.delivery === 'delivery' ? 'Yetkazib berish' : 'Olib ketadi'} · ${esc(PAY[o.payment]?.uz || '')}</div></div>
          <div class="text-right font-bold num md:text-left">${somU(o.total)}</div>
          <div class="order-4 col-span-2 flex gap-2 md:order-none md:col-span-1">
            <label class="sr-only" for="st-${o.no}">Holat</label>
            <select id="st-${o.no}" data-inp="ao-status" data-no="${esc(o.no)}" class="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-base font-medium focus:border-brand-600 focus:outline-none">${Object.entries(STATUS).map(([k, s]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${s.uz}</option>`).join('')}</select></div>
          <button data-act="ao-open" data-no="${esc(o.no)}" class="order-5 col-span-2 flex h-11 items-center justify-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold hover:border-brand-600 md:order-none md:col-span-1" aria-expanded="${AO.open === o.no}">Batafsil${ic('chevron-down', `size-4 transition ${AO.open === o.no ? 'rotate-180' : ''}`)}</button>
        </div>
        ${NEXT[o.status] ? `<div class="flex flex-wrap items-center gap-2 border-t border-line bg-paper px-4 py-3 md:px-5"><span class="text-sm text-muted">Holat: ${statusChip(o.status)}</span>
          <button data-act="ao-next" data-no="${esc(o.no)}" class="ml-auto inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">${ic('check', 'size-4')}${NEXT[o.status][1]}</button>
          ${o.status === 'NEW' ? `<button data-act="ao-cancel" data-no="${esc(o.no)}" class="inline-flex h-10 items-center rounded-xl px-3 text-sm font-semibold text-sale-600 hover:bg-sale-50">Bekor qilish</button>` : ''}</div>` : ''}
        ${AO.open === o.no ? `<div class="grid gap-4 border-t border-line p-4 md:grid-cols-2 md:p-5"><div>${orderInfoUz(o)}</div><div><p class="mb-2 text-sm font-medium text-muted">Telegram botga yuborilgan xabar:</p>${tgPreview(o)}</div></div>` : ''}
      </div>`).join('') : emptyState('clipboard-list', 'Buyurtma topilmadi', 'Boshqa holat yoki qidiruv so‘zini tanlang.')}</div>`
  };
}
function orderInfoUz(o) {
  const keep = L; L = 'uz';
  const h = orderInfo(o);
  L = keep;
  return h;
}

/* ---------- Mahsulotlar ro'yxati ---------- */
let AP = { q: '', cat: '' };
const catOptions = (sel, withTops = true, empty = '') => `${empty ? `<option value="">${empty}</option>` : ''}${tops().map(c => `<optgroup label="${esc(c.uz)}">
  ${withTops ? `<option value="${c.id}" ${+sel === c.id ? 'selected' : ''}>${esc(c.uz)} (umumiy)</option>` : ''}${subs(c.id).map(s => `<option value="${s.id}" ${+sel === s.id ? 'selected' : ''}>${esc(s.uz)}</option>`).join('')}</optgroup>`).join('')}`;
function aProducts() {
  const q = norm(AP.q);
  const list = db.products.filter(p => (!AP.cat || catIds(+AP.cat).includes(p.cat)) && (!q || norm(`${p.uz.name} ${p.ru ? p.ru.name : ''} ${p.sku} ${p.brand || ''}`).includes(q)));
  return {
    title: 'Mahsulotlar',
    actions: `<a href="#admin-mahsulot-yangi" class="${BTN1} h-11 px-4 text-sm">${ic('plus', 'size-4')}<span class="hidden sm:inline">Yangi mahsulot</span></a>`,
    html: `<div class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px]">
        <div class="relative"><label for="ap-q" class="sr-only">Qidirish</label><input id="ap-q" data-inp="ap-q" value="${esc(AP.q)}" placeholder="Nomi, artikul yoki brend" class="${INPUT} pl-11"><span class="pointer-events-none absolute left-3.5 top-3.5 text-muted">${ic('search')}</span></div>
        <label for="ap-cat" class="sr-only">Kategoriya</label><select id="ap-cat" data-inp="ap-cat" class="${INPUT} px-3">${catOptions(AP.cat, true, 'Barcha kategoriyalar')}</select></div>
      <p class="mt-3 text-sm text-muted">${list.length} ta mahsulot · qoldiqni shu yerning o‘zida o‘zgartirish mumkin</p>
      <div class="mt-3 ${ACARD} divide-y divide-line">
        <div class="hidden grid-cols-[56px_minmax(0,1fr)_170px_120px_92px_120px] gap-4 px-5 py-3 text-[13px] font-semibold text-muted lg:grid"><span></span><span>Nomi</span><span>Narx</span><span>Qoldiq</span><span>Saytda</span><span class="text-right">Amallar</span></div>
        ${list.map(p => `<div class="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 lg:grid-cols-[56px_minmax(0,1fr)_170px_120px_92px_120px] lg:px-5">
          <span class="size-14 rounded-xl bg-mist p-1"><img src="${esc(img0(p))}" alt="" class="size-full object-contain" loading="lazy"></span>
          <div class="min-w-0"><a href="#admin-mahsulot-${p.id}" class="clamp2 font-medium hover:text-brand-700">${esc(p.uz.name)}</a><div class="truncate text-[13px] text-muted">${esc(catLabel(C(p.cat)))} · ${esc(p.sku)}</div></div>
          <div class="col-span-2 flex flex-wrap items-center gap-x-6 gap-y-3 lg:contents">
            <div class="num"><b>${somU(priceOf(p))}</b>${discOf(p) ? `<div class="text-[13px] text-muted"><s>${somU(p.price)}</s> <span class="font-semibold text-sale-600">−${discOf(p)}%</span></div>` : ''}</div>
            <label class="flex items-center gap-2"><span class="text-[13px] text-muted lg:sr-only">Qoldiq</span><input type="number" min="0" inputmode="numeric" data-inp="ap-stock" data-id="${p.id}" value="${p.stock}" aria-label="Qoldiq: ${esc(p.uz.name)}" class="h-11 w-24 rounded-xl border px-3 text-base num focus:border-brand-600 focus:outline-none ${p.stock <= 0 ? 'border-sale-500 text-sale-700' : p.stock <= 5 ? 'border-amber-300' : 'border-line'}"></label>
            <label class="flex items-center gap-2"><span class="text-[13px] text-muted lg:sr-only">Saytda</span><input type="checkbox" class="chk" data-inp="ap-active" data-id="${p.id}" ${p.active !== false ? 'checked' : ''} aria-label="Saytda ko‘rsatish"></label>
            <div class="ml-auto flex gap-1 lg:justify-end"><a href="#admin-mahsulot-${p.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600 hover:text-brand-700" aria-label="Tahrirlash">${ic('pencil', 'size-4')}</a>
              <button data-act="ap-del" data-id="${p.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-sale-500 hover:text-sale-600" aria-label="O‘chirish">${ic('trash-2', 'size-4')}</button></div>
          </div></div>`).join('') || `<div class="p-6">${emptyState('package', 'Mahsulot topilmadi', 'Qidiruv so‘zini yoki kategoriyani o‘zgartiring.')}</div>`}
      </div>`
  };
}

/* ---------- Mahsulot qo'shish / tahrirlash ---------- */
let PF = null;
function draftFrom(p) {
  return p ? {
    uzName: p.uz.name, ruName: p.ru ? p.ru.name : '', uzDesc: p.uz.desc || '', ruDesc: p.ru ? p.ru.desc || '' : '', price: String(p.price), sale: p.sale ? String(p.sale) : '',
    cat: String(p.cat), brand: p.brand || '', stock: String(p.stock), sizes: p.sizes.join(', '), colors: p.colors.map(c => ({ ...c })), images: p.images.slice(),
    specs: (p.specs || []).map(s => s.slice()), active: p.active !== false, err: {}
  } : { uzName: '', ruName: '', uzDesc: '', ruDesc: '', price: '', sale: '', cat: '', brand: '', stock: '10', sizes: '', colors: [], images: [], specs: [], active: true, err: {} };
}
function pfPreview() {
  const d = PF, price = +d.price || 0, sale = +d.sale || null;
  return card({ id: -1, slug: 'preview', uz: { name: d.uzName || 'Mahsulot nomi' }, ru: { name: d.ruName || d.uzName || 'Mahsulot nomi' }, price, sale: sale && sale < price ? sale : null,
    stock: +d.stock || 0, images: d.images, sizes: d.sizes.trim() ? ['x'] : [], colors: d.colors, brand: d.brand });
}
function aProductForm(arg) {
  const isNew = arg === 'yangi', p = isNew ? null : P(+arg);
  if (!isNew && !p) return { title: 'Mahsulot topilmadi', html: emptyState('package', 'Mahsulot topilmadi', 'U o‘chirilgan bo‘lishi mumkin.', `<a href="#admin-mahsulotlar" class="${BTN1}">Ro‘yxatga qaytish</a>`) };
  if (!PF || PF.key !== arg) PF = { key: arg, ...draftFrom(p) };
  const d = PF, e = d.err;
  const inp = (name, label, extra = '', cls = INPUT) => field('pf-' + name, label, `<input id="pf-${name}" name="${name}" data-inp="pf" value="${esc(d[name])}" ${inv(e[name])} class="${cls}" ${extra}>`, e[name]);
  const area = (name, label) => field('pf-' + name, label, `<textarea id="pf-${name}" name="${name}" data-inp="pf" rows="3" class="${AREA}">${esc(d[name])}</textarea>`);
  const box = (title, body, hint = '') => `<section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">${title}</h2>${hint ? `<p class="mt-1 text-sm text-muted">${hint}</p>` : ''}<div class="mt-4">${body}</div></section>`;
  return {
    title: isNew ? 'Yangi mahsulot' : 'Mahsulotni tahrirlash',
    actions: `<a href="#admin-mahsulotlar" class="${BTN2} h-11 px-4 text-sm">${ic('arrow-left', 'size-4')}<span class="hidden sm:inline">Ro‘yxat</span></a>`,
    html: `<form data-form="pf" novalidate class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      <div class="space-y-4">
        ${box('Nomi va tavsifi', `<div class="grid gap-4 md:grid-cols-2">${inp('uzName', 'Nomi (o‘zbekcha) *', 'placeholder="Masalan, Guruch «Lazer», 1 kg"')}${inp('ruName', 'Nomi (ruscha)', 'placeholder="Например, Рис «Лазер», 1 кг"')}${area('uzDesc', 'Tavsif (o‘zbekcha)')}${area('ruDesc', 'Tavsif (ruscha)')}</div>`)}
        ${box('Narx va ombor', `<div class="grid gap-4 sm:grid-cols-3">${inp('price', 'Narx, so‘m *', 'inputmode="numeric" placeholder="125000"', INPUT + ' num')}${inp('sale', 'Chegirma narxi, so‘m', 'inputmode="numeric" placeholder="bo‘sh — chegirmasiz"', INPUT + ' num')}${inp('stock', 'Qoldiq, dona', 'inputmode="numeric"', INPUT + ' num')}</div>`, 'Chegirma narxi kiritilsa, saytda eski narx ustidan chizilib ko‘rsatiladi.')}
        ${box('Kategoriya va brend', `<div class="grid gap-4 sm:grid-cols-2">${field('pf-cat', 'Kategoriya *', `<select id="pf-cat" name="cat" data-inp="pf" ${inv(e.cat)} class="${INPUT} px-3">${catOptions(d.cat, true, 'Tanlang…')}</select>`, e.cat)}${inp('brand', 'Brend', 'placeholder="ixtiyoriy"')}</div>`)}
        ${box('O‘lcham va ranglar', `${inp('sizes', 'O‘lchamlar (vergul bilan)', 'placeholder="S, M, L, XL yoki 39, 40, 41"')}
          <div class="mt-4"><span class="${ALBL}">Ranglar</span><div class="space-y-2">${d.colors.map((c, i) => `<div class="grid grid-cols-[48px_minmax(0,1fr)_minmax(0,1fr)_44px] items-center gap-2">
            <input type="color" data-inp="pf-color" data-i="${i}" data-k="hex" value="${esc(c.hex)}" class="h-11 w-12 cursor-pointer rounded-xl border border-line bg-white p-1" aria-label="Rang">
            <input data-inp="pf-color" data-i="${i}" data-k="uz" value="${esc(c.uz)}" placeholder="Nomi (uz)" class="${INPUT} h-11 px-3" aria-label="Rang nomi (uz)">
            <input data-inp="pf-color" data-i="${i}" data-k="ru" value="${esc(c.ru)}" placeholder="Название (ru)" class="${INPUT} h-11 px-3" aria-label="Rang nomi (ru)">
            <button type="button" data-act="pf-color-rm" data-i="${i}" class="grid size-11 place-items-center rounded-xl text-muted hover:bg-sale-50 hover:text-sale-600" aria-label="O‘chirish">${ic('x', 'size-4')}</button></div>`).join('')}</div>
          <button type="button" data-act="pf-color-add" class="mt-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">${ic('plus', 'size-4')}Rang qo‘shish</button></div>`, 'Kiyim va poyabzal uchun: mijoz savatga qo‘shishdan oldin tanlaydi.')}
        ${box('Rasmlar', `<div class="grid grid-cols-3 gap-3 sm:grid-cols-5">${d.images.map((s, i) => `<div class="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-mist">
            <img src="${esc(s)}" alt="" class="size-full object-contain p-1.5">${i === 0 ? '<span class="absolute left-1.5 top-1.5 rounded-md bg-brand-600 px-1.5 text-[13px] font-semibold text-white">Asosiy</span>' : ''}
            <div class="absolute inset-x-1 bottom-1 flex justify-between">${i ? `<button type="button" data-act="pf-img-left" data-i="${i}" class="grid size-9 place-items-center rounded-lg bg-white/95 shadow" aria-label="Oldinga">${ic('arrow-left', 'size-4')}</button>` : '<span></span>'}
            <button type="button" data-act="pf-img-rm" data-i="${i}" class="grid size-9 place-items-center rounded-lg bg-white/95 text-sale-600 shadow" aria-label="O‘chirish">${ic('trash-2', 'size-4')}</button></div></div>`).join('')}
          <label for="pf-files" class="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/50 p-2 text-center text-[13px] font-semibold text-brand-700 hover:bg-brand-50">${ic('upload', 'size-6')}Rasm yuklash</label></div>
          <input id="pf-files" type="file" accept="image/*" multiple data-chg="pf-files" class="sr-only">`, 'Bir nechta rasm tanlash mumkin. Birinchisi kartochkada ko‘rinadi. Demo-versiyada rasmlar faqat shu brauzerda saqlanadi.')}
        ${box('Xususiyatlar jadvali', `<div class="space-y-2">${d.specs.map((s, i) => `<div class="grid grid-cols-2 gap-2 rounded-2xl bg-paper p-2 md:grid-cols-[1fr_1fr_1fr_1fr_44px]">
            ${['Nomi (uz)', 'Название (ru)', 'Qiymati (uz)', 'Значение (ru)'].map((ph, j) => `<input data-inp="pf-spec" data-i="${i}" data-j="${j}" value="${esc(s[j] || '')}" placeholder="${ph}" aria-label="${ph}" class="${INPUT} h-11 px-3">`).join('')}
            <button type="button" data-act="pf-spec-rm" data-i="${i}" class="col-span-2 grid h-11 place-items-center rounded-xl text-muted hover:bg-sale-50 hover:text-sale-600 md:col-span-1" aria-label="O‘chirish">${ic('x', 'size-4')}</button></div>`).join('')}</div>
          <button type="button" data-act="pf-spec-add" class="mt-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">${ic('plus', 'size-4')}Qator qo‘shish</button>`)}
      </div>
      <aside class="space-y-4 xl:sticky xl:top-6">
        <section class="${ACARD} p-5"><h2 class="font-bold">Kartochka ko‘rinishi</h2><div id="pf-prev" class="pointer-events-none mx-auto mt-3 max-w-[220px]" aria-hidden="true">${pfPreview()}</div></section>
        <section class="${ACARD} p-5"><label class="flex min-h-11 items-center gap-3"><input type="checkbox" name="active" data-inp="pf-active" class="chk" ${d.active ? 'checked' : ''}><span class="font-medium">Saytda ko‘rsatish</span></label>
          ${Object.keys(e).length ? `<p class="mt-3 rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700" role="alert">Belgilangan maydonlarni to‘g‘rilang.</p>` : ''}
          <button class="${BTN1} mt-4 w-full">${ic('check', 'size-4')}Saqlash</button>
          ${!isNew ? `<button type="button" data-act="ap-del" data-id="${p.id}" class="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-sale-600 hover:bg-sale-50">${ic('trash-2', 'size-4')}Mahsulotni o‘chirish</button>` : ''}
          ${!isNew ? `<a href="#mahsulot-${p.slug}" class="mt-1 flex h-11 items-center justify-center gap-2 text-sm font-semibold text-brand-700">${ic('eye', 'size-4')}Saytda ko‘rish</a>` : ''}</section>
      </aside></form>`
  };
}
const pfPrevUpd = debounce(() => { const el = $('#pf-prev'); if (el && PF) el.innerHTML = pfPreview(); }, 250);
function submitPF() {
  const d = PF, e = {};
  const price = +String(d.price).replace(/\D/g, ''), sale = +String(d.sale).replace(/\D/g, '') || null, stock = +String(d.stock).replace(/\D/g, '') || 0;
  if (d.uzName.trim().length < 2) e.uzName = 'Nomini kiriting';
  if (!price) e.price = 'Narxni kiriting';
  if (sale && sale >= price) e.sale = 'Chegirma narxi asosiy narxdan kichik bo‘lsin';
  if (!d.cat) e.cat = 'Kategoriyani tanlang';
  d.err = e;
  if (Object.keys(e).length) { render(); $('[aria-invalid="true"]')?.focus(); return; }
  const isNew = d.key === 'yangi';
  const p = isNew ? { id: Math.max(0, ...db.products.map(x => x.id)) + 1, sold: 0, added: dayKey(new Date()) } : P(+d.key);
  Object.assign(p, {
    uz: { name: d.uzName.trim(), desc: d.uzDesc.trim() }, ru: { name: d.ruName.trim() || d.uzName.trim(), desc: d.ruDesc.trim() || d.uzDesc.trim() },
    price, sale, stock, cat: +d.cat, brand: d.brand.trim() || null, active: d.active,
    sizes: d.sizes.split(',').map(s => s.trim()).filter(Boolean),
    colors: d.colors.filter(c => c.uz.trim()).map(c => ({ uz: c.uz.trim(), ru: c.ru.trim() || c.uz.trim(), hex: c.hex })),
    images: d.images.slice(), specs: d.specs.filter(s => s[0] && s[2]).map(s => [s[0], s[1] || s[0], s[2], s[3] || s[2]])
  });
  p.slug = uniqueSlug(slugify(p.uz.name), db.products, p.id);
  if (isNew) { p.sku = 'SB-' + String(p.id).padStart(5, '0'); db.products.unshift(p); }
  saveDb();
  PF = null;
  toast(isNew ? 'Mahsulot qo‘shildi' : 'O‘zgarishlar saqlandi');
  location.hash = 'admin-mahsulotlar';
}
function delProduct(id) {
  const p = P(id);
  if (!p) return;
  confirmBox(`«${p.uz.name}» o‘chirilsinmi?`, 'O‘chirish', () => {
    db.products = db.products.filter(x => x.id !== id);
    cart = cart.filter(i => i.id !== id); persistCart();
    saveDb(); PF = null;
    toast('Mahsulot o‘chirildi');
    if (location.hash === '#admin-mahsulotlar') render(); else location.hash = 'admin-mahsulotlar';
  });
}

/* ---------- Kategoriyalar ---------- */
let ACx = { edit: null, add: null, err: '' };
function catForm(c, parent) {
  return `<form data-form="cat" novalidate class="grid gap-3 rounded-2xl bg-brand-50/60 p-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
    <input type="hidden" name="id" value="${c ? c.id : ''}"><input type="hidden" name="parent" value="${c ? c.parent || '' : parent || ''}">
    ${field('cf-uz', 'Nomi (o‘zbekcha)', `<input id="cf-uz" name="uz" value="${esc(c ? c.uz : '')}" class="${INPUT}" autofocus>`)}
    ${field('cf-ru', 'Nomi (ruscha)', `<input id="cf-ru" name="ru" value="${esc(c ? c.ru : '')}" class="${INPUT}">`)}
    <div class="flex gap-2"><button type="button" data-act="cat-cancel" class="${BTN2} px-4">Bekor</button><button class="${BTN1} px-4">${ic('check', 'size-4')}Saqlash</button></div>
    ${ACx.err ? `<p class="text-sm font-medium text-sale-600 md:col-span-3">${esc(ACx.err)}</p>` : ''}</form>`;
}
function aCats() {
  const cnt = id => db.products.filter(p => catIds(id).includes(p.cat)).length;
  const btn = (act, id, i, label, danger) => `<button data-act="${act}" data-id="${id}" class="grid size-10 place-items-center rounded-xl text-muted ${danger ? 'hover:bg-sale-50 hover:text-sale-600' : 'hover:bg-brand-50 hover:text-brand-700'}" aria-label="${label}" title="${label}">${ic(i, 'size-4')}</button>`;
  const ts = tops();
  return {
    title: 'Kategoriyalar',
    actions: `<button data-act="cat-add" data-id="0" class="${BTN1} h-11 px-4 text-sm">${ic('plus', 'size-4')}<span class="hidden sm:inline">Yangi kategoriya</span></button>`,
    html: `<p class="text-sm text-muted">Kategoriya va subkategoriyalarni qo‘shing, nomini o‘zgartiring yoki tartibini almashtiring. Bo‘sh kategoriyani o‘chirish mumkin.</p>
      ${ACx.add === 0 ? `<div class="mt-4">${catForm(null, null)}</div>` : ''}
      <div class="mt-4 grid gap-4 xl:grid-cols-2">${ts.map((c, i) => `<section class="${ACARD} p-4 md:p-5">
        ${ACx.edit === c.id ? catForm(c) : `<div class="flex items-center gap-3"><span class="size-12 shrink-0 rounded-xl bg-mist p-1"><img src="${esc(catImg(c) || PH)}" alt="" class="size-full object-contain"></span>
          <div class="min-w-0 flex-1"><b class="block truncate">${esc(c.uz)}</b><span class="block truncate text-[13px] text-muted">${esc(c.ru)} · /katalog/${esc(c.slug)} · ${cnt(c.id)} ta</span></div>
          <div class="flex shrink-0">${i > 0 ? btn('cat-up', c.id, 'arrow-up', 'Yuqoriga') : ''}${i < ts.length - 1 ? btn('cat-down', c.id, 'arrow-down', 'Pastga') : ''}${btn('cat-edit', c.id, 'pencil', 'Tahrirlash')}${btn('cat-del', c.id, 'trash-2', 'O‘chirish', true)}</div></div>`}
        <ul class="mt-3 divide-y divide-line border-t border-line">${subs(c.id).map(s => `<li class="py-2">${ACx.edit === s.id ? catForm(s) : `<div class="flex items-center gap-3 pl-2">${ic('chevron-right', 'size-4 text-muted')}
          <div class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">${esc(s.uz)}</span><span class="block truncate text-[13px] text-muted">${esc(s.ru)} · ${cnt(s.id)} ta</span></div>
          <div class="flex shrink-0">${btn('cat-edit', s.id, 'pencil', 'Tahrirlash')}${btn('cat-del', s.id, 'trash-2', 'O‘chirish', true)}</div></div>`}</li>`).join('')}</ul>
        ${ACx.add === c.id ? `<div class="mt-3">${catForm(null, c.id)}</div>` : `<button data-act="cat-add" data-id="${c.id}" class="mt-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">${ic('plus', 'size-4')}Subkategoriya qo‘shish</button>`}
      </section>`).join('')}</div>`
  };
}
function submitCat(f) {
  const uzN = f.uz.value.trim(), ruN = f.ru.value.trim() || uzN, id = +f.id.value, parent = +f.parent.value || null;
  if (uzN.length < 2) { ACx.err = 'Nomini kiriting'; render(); return; }
  if (id) { const c = C(id); c.uz = uzN; c.ru = ruN; }
  else {
    const nid = Math.max(0, ...db.categories.map(c => c.id)) + 1;
    const c = { id: nid, slug: uniqueSlug(slugify(uzN), db.categories, nid), parent, uz: uzN, ru: ruN };
    if (parent) { const lastIdx = db.categories.map(x => x.id === parent || x.parent === parent).lastIndexOf(true); db.categories.splice(lastIdx + 1, 0, c); }
    else db.categories.push(c);
  }
  ACx = { edit: null, add: null, err: '' };
  saveDb(); renderShell(); render();
  toast('Kategoriya saqlandi');
}
function moveCat(id, d) {
  const ts = tops(), i = ts.findIndex(c => c.id === id), j = i + d;
  if (j < 0 || j >= ts.length) return;
  const order = ts.map(c => c.id);
  [order[i], order[j]] = [order[j], order[i]];
  db.categories = order.flatMap(tid => [C(tid), ...subs(tid)]);
  saveDb(); renderShell(); render();
}
function delCat(id) {
  const c = C(id), n = db.products.filter(p => catIds(id).includes(p.cat)).length;
  if (n) { toast(`Bu kategoriyada ${n} ta mahsulot bor. Avval ularni boshqa kategoriyaga o‘tkazing.`, 'warn'); return; }
  confirmBox(`«${c.uz}» o‘chirilsinmi?`, 'O‘chirish', () => {
    db.categories = db.categories.filter(x => x.id !== id && x.parent !== id);
    saveDb(); renderShell(); render(); toast('Kategoriya o‘chirildi');
  });
}

/* ---------- Bannerlar ---------- */
let BF = null;
const linkOptions = sel => [['aksiyalar', 'Chegirmadagi mahsulotlar'], ['yangilar', 'Yangi mahsulotlar'], ['katalog', 'Butun katalog'],
  ...db.categories.map(c => ['katalog-' + c.slug, 'Kategoriya: ' + catLabel(c)])].map(([v, l]) => `<option value="${esc(v)}" ${sel === v ? 'selected' : ''}>${esc(l)}</option>`).join('');
function bannerDraft(b) {
  return b ? { id: b.id, bg: b.bg, link: b.link, image: b.image || '', imgs: (b.imgs || []).slice(), active: b.active, uzT: b.uz.title, uzX: b.uz.text, uzC: b.uz.cta, ruT: b.ru.title, ruX: b.ru.text, ruC: b.ru.cta }
    : { id: 0, bg: '#039855', link: 'aksiyalar', image: '', imgs: [], active: true, uzT: '', uzX: '', uzC: 'Batafsil', ruT: '', ruX: '', ruC: 'Подробнее' };
}
const bfToBanner = d => ({ id: d.id, bg: d.bg, link: d.link, image: d.image, imgs: d.imgs, active: d.active, uz: { title: d.uzT || 'Sarlavha', text: d.uzX, cta: d.uzC }, ru: { title: d.ruT || d.uzT || 'Заголовок', text: d.ruX || d.uzX, cta: d.ruC || d.uzC } });
function slidePreview(b) {
  const keep = L; L = 'uz';
  const h = `<div class="pointer-events-none overflow-hidden rounded-2xl">${slide(b)}</div>`;
  L = keep;
  return h;
}
function aBanners() {
  const prodOpts = sel => `<option value="">— yo‘q —</option>` + active().map(p => `<option value="${esc(p.images[0] || '')}" ${sel && sel === p.images[0] ? 'selected' : ''}>${esc(p.uz.name)}</option>`).join('');
  if (BF) {
    const d = BF, inp = (k, l, ph = '') => field('bf-' + k, l, `<input id="bf-${k}" name="${k}" data-inp="bf" value="${esc(d[k])}" placeholder="${ph}" class="${INPUT}">`);
    return {
      title: d.id ? 'Bannerni tahrirlash' : 'Yangi banner',
      actions: `<button data-act="bf-cancel" class="${BTN2} h-11 px-4 text-sm">${ic('arrow-left', 'size-4')}Ro‘yxat</button>`,
      html: `<div class="${ACARD} p-3 md:p-4"><p class="mb-2 px-1 text-sm font-semibold text-muted">Oldindan ko‘rish</p><div id="bf-prev">${slidePreview(bfToBanner(d))}</div></div>
        <form data-form="banner" novalidate class="mt-4 grid gap-4 lg:grid-cols-2">
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">O‘zbekcha matn</h2>${inp('uzT', 'Sarlavha *', 'Masalan, Yangi yil savdosi')}${inp('uzX', 'Qisqa matn')}${inp('uzC', 'Tugma matni')}</section>
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">Ruscha matn</h2>${inp('ruT', 'Заголовок')}${inp('ruX', 'Короткий текст')}${inp('ruC', 'Текст кнопки')}</section>
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">Ko‘rinishi</h2>
            <div class="grid grid-cols-[72px_minmax(0,1fr)] items-end gap-3">${field('bf-bg', 'Fon rangi', `<input id="bf-bg" type="color" name="bg" data-inp="bf" value="${esc(d.bg)}" class="h-12 w-[72px] cursor-pointer rounded-xl border border-line bg-white p-1">`)}
              ${field('bf-link', 'Bosilganda ochiladi', `<select id="bf-link" name="link" data-inp="bf" class="${INPUT} px-3">${linkOptions(d.link)}</select>`)}</div>
            <div class="flex flex-wrap gap-2">${['#05603a', '#039855', '#12b76a', '#e3f4e9', '#054f31', '#d92d20', '#101828'].map(c => `<button type="button" data-act="bf-color" data-v="${c}" class="size-11 rounded-xl border-2 ${d.bg === c ? 'border-ink' : 'border-white'} shadow ring-1 ring-line" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>
            <label class="flex min-h-11 items-center gap-3"><input type="checkbox" class="chk" data-inp="bf-active" ${d.active ? 'checked' : ''}><span class="font-medium">Bosh sahifada ko‘rsatish</span></label></section>
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">Rasm</h2>
            <div class="flex flex-wrap items-center gap-3"><label for="bf-file" class="${BTN2} cursor-pointer text-sm">${ic('upload', 'size-4')}Rasm yuklash</label>
              ${d.image ? `<button type="button" data-act="bf-img-rm" class="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-sale-600 hover:bg-sale-50">${ic('trash-2', 'size-4')}Yuklangan rasmni olib tashlash</button>` : ''}
              <input id="bf-file" type="file" accept="image/*" data-chg="bf-file" class="sr-only"></div>
            <p class="text-sm text-muted">Yoki rasm yuklamasdan, mahsulot rasmlaridan kompozitsiya tanlang:</p>
            ${[0, 1, 2].map(i => field('bf-img' + i, `${i + 1}-rasm`, `<select id="bf-img${i}" data-inp="bf-img" data-i="${i}" class="${INPUT} px-3" ${d.image ? 'disabled' : ''}>${prodOpts(d.imgs[i])}</select>`)).join('')}</section>
          <div class="flex gap-3 lg:col-span-2"><button type="button" data-act="bf-cancel" class="${BTN2}">Bekor qilish</button><button class="${BTN1} flex-1 sm:flex-none">${ic('check', 'size-4')}Saqlash</button></div>
        </form>`
    };
  }
  return {
    title: 'Bannerlar',
    actions: `<button data-act="bf-new" class="${BTN1} h-11 px-4 text-sm">${ic('plus', 'size-4')}<span class="hidden sm:inline">Yangi banner</span></button>`,
    html: `<p class="text-sm text-muted">Bosh sahifadagi slayder. Tartibni o‘zgartirish, yashirish yoki yangi aksiya qo‘shish mumkin.</p>
      <div class="mt-4 grid gap-4 xl:grid-cols-2">${db.banners.map((b, i) => `<section class="${ACARD} p-3 ${b.active ? '' : 'opacity-60'}">${slidePreview(b)}
        <div class="flex flex-wrap items-center gap-2 px-1 pt-3"><b class="mr-auto truncate">${esc(b.uz.title)}</b>
          <label class="flex h-11 items-center gap-2 px-1 text-sm"><input type="checkbox" class="chk" data-inp="bn-active" data-id="${b.id}" ${b.active ? 'checked' : ''}>Faol</label>
          ${i > 0 ? `<button data-act="bn-move" data-id="${b.id}" data-d="-1" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600" aria-label="Oldinga">${ic('arrow-up', 'size-4')}</button>` : ''}
          ${i < db.banners.length - 1 ? `<button data-act="bn-move" data-id="${b.id}" data-d="1" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600" aria-label="Orqaga">${ic('arrow-down', 'size-4')}</button>` : ''}
          <button data-act="bn-edit" data-id="${b.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600" aria-label="Tahrirlash">${ic('pencil', 'size-4')}</button>
          <button data-act="bn-del" data-id="${b.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-sale-500 hover:text-sale-600" aria-label="O‘chirish">${ic('trash-2', 'size-4')}</button></div></section>`).join('')}</div>`
  };
}
const bfPrevUpd = debounce(() => { const el = $('#bf-prev'); if (el && BF) el.innerHTML = slidePreview(bfToBanner(BF)); }, 200);
function submitBanner() {
  if (!BF.uzT.trim()) { toast('Sarlavhani kiriting', 'warn'); $('#bf-uzT')?.focus(); return; }
  const b = bfToBanner(BF);
  if (b.id) db.banners = db.banners.map(x => (x.id === b.id ? b : x));
  else { b.id = Math.max(0, ...db.banners.map(x => x.id)) + 1; db.banners.push(b); }
  BF = null; saveDb(); render(); toast('Banner saqlandi');
}

/* ---------- Excel / CSV import ---------- */
let IMP = { text: '', rows: null, update: true, note: '' };
const TEMPLATE = 'nomi_uz;nomi_ru;kategoriya;narx;chegirma_narx;qoldiq;brend;olchamlar;ranglar;tavsif_uz;tavsif_ru\n'
  + 'Guruch «Lazer», 5 kg;Рис «Лазер», 5 кг;bakaleya;115000;99000;40;;;;Saralangan oq guruch;Отборный белый рис\n'
  + 'Bolalar kurtkasi;Детская куртка;Kiyim-kechak;329000;;12;Bahor;104|110|116|122;Ko‘k|Qizil;Issiq qishki kurtka;Тёплая зимняя куртка\n'
  + 'Elektr choynak 1,7 l;Электрочайник 1,7 л;oshxona-texnikasi;289000;;15;HomeLine;;;Tez qaynatadi, 2200 W;Быстро кипятит, 2200 Вт\n'
  + 'Tish pastasi, 100 ml;Зубная паста, 100 мл;gigiyena;0;;30;;;;;';
function parseCSV(text) {
  const first = text.split(/\r?\n/)[0] || '';
  const delim = [';', '\t', ','].map(c => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim()));
}
function findCat(v) {
  const n = norm(v);
  if (!n) return null;
  return db.categories.find(c => c.slug === n || norm(c.uz) === n || norm(c.ru) === n) || null;
}
function buildRows(table) {
  if (!table || table.length < 2) { IMP.rows = []; IMP.note = 'Faylda sarlavha va kamida bitta qator bo‘lishi kerak.'; return; }
  const head = table[0].map(h => norm(h).replace(/\s+/g, '_'));
  const col = (r, ...names) => { for (const nm of names) { const i = head.indexOf(nm); if (i >= 0) return String(r[i] ?? '').trim(); } return ''; };
  IMP.note = '';
  IMP.rows = table.slice(1).map((r, idx) => {
    const x = {
      line: idx + 2, uzName: col(r, 'nomi_uz', 'nomi', 'name_uz', 'name'), ruName: col(r, 'nomi_ru', 'name_ru', 'nazvanie'), catRaw: col(r, 'kategoriya', 'category'),
      price: +col(r, 'narx', 'price').replace(/[^\d]/g, ''), sale: +col(r, 'chegirma_narx', 'chegirma', 'sale_price').replace(/[^\d]/g, '') || null,
      stock: +col(r, 'qoldiq', 'stock').replace(/[^\d]/g, '') || 0, brand: col(r, 'brend', 'brand'), sizes: col(r, 'olchamlar', "o'lchamlar", 'sizes'),
      colors: col(r, 'ranglar', 'colors'), uzDesc: col(r, 'tavsif_uz', 'tavsif', 'description'), ruDesc: col(r, 'tavsif_ru')
    };
    x.cat = findCat(x.catRaw);
    x.exists = db.products.find(p => norm(p.uz.name) === norm(x.uzName)) || null;
    x.err = !x.uzName ? 'Nomi yo‘q' : !x.price ? 'Narx noto‘g‘ri' : !x.cat ? `Kategoriya topilmadi: «${x.catRaw}»` : x.sale && x.sale >= x.price ? 'Chegirma narxi katta' : '';
    return x;
  });
}
function loadXlsx(file) {
  const go = () => {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const wb = window.XLSX.read(new Uint8Array(fr.result), { type: 'array' });
        buildRows(window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' }));
      } catch { IMP.rows = []; IMP.note = 'Excel faylni o‘qib bo‘lmadi. CSV ko‘rinishida saqlab ko‘ring.'; }
      render();
    };
    fr.readAsArrayBuffer(file);
  };
  if (window.XLSX) return go();
  toast('Excel o‘quvchi yuklanmoqda…');
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  s.onload = go;
  s.onerror = () => { IMP.note = 'Excel o‘quvchini yuklab bo‘lmadi (internet). Faylni CSV ko‘rinishida saqlab yuklang.'; render(); };
  document.head.append(s);
}
function aImport() {
  const rows = IMP.rows, ok = rows ? rows.filter(r => !r.err) : [];
  return {
    title: 'Excel / CSV import',
    html: `<div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
      <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">1. Faylni tanlang yoki matnni joylang</h2>
        <p class="mt-1 text-sm text-muted">Excel (.xlsx) yoki CSV (.csv) fayl. Birinchi qator — ustun nomlari, keyingi har qator — bitta mahsulot.</p>
        <div class="mt-4 flex flex-wrap gap-3"><label for="imp-file" class="${BTN1} cursor-pointer">${ic('upload', 'size-4')}Fayl tanlash</label>
          <button data-act="imp-sample" class="${BTN2}">${ic('file-spreadsheet', 'size-4')}Namunani sinab ko‘rish</button>
          <input id="imp-file" type="file" accept=".csv,.txt,.xlsx,.xls,text/csv" data-chg="imp-file" class="sr-only"></div>
        <label for="imp-text" class="${ALBL} mt-5">Yoki jadvalni shu yerga joylang (Excel’dan nusxa olib)</label>
        <textarea id="imp-text" data-inp="imp-text" rows="6" class="${AREA} font-mono text-sm" placeholder="nomi_uz;nomi_ru;kategoriya;narx;…">${esc(IMP.text)}</textarea>
        <button data-act="imp-parse" class="${BTN2} mt-3">${ic('eye', 'size-4')}Tekshirish</button>
        ${IMP.note ? `<p class="mt-3 rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700">${esc(IMP.note)}</p>` : ''}
      </section>
      <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Ustunlar</h2>
        <ul class="mt-3 space-y-1.5 text-sm">${[['nomi_uz', 'nomi o‘zbekcha (majburiy)'], ['nomi_ru', 'nomi ruscha'], ['kategoriya', 'nomi yoki manzili, masalan: bakaleya'], ['narx', 'so‘mda (majburiy)'], ['chegirma_narx', 'bo‘sh bo‘lishi mumkin'], ['qoldiq', 'dona'], ['brend', ''], ['olchamlar', 'S|M|L'], ['ranglar', 'Qora|Oq'], ['tavsif_uz, tavsif_ru', '']].map(([a, b]) => `<li><code class="rounded bg-mist px-1.5 py-0.5 text-[13px] font-semibold text-brand-800">${a}</code> <span class="text-muted">${b}</span></li>`).join('')}</ul>
        <p class="mt-4 text-sm font-semibold">Namuna fayl matni</p>
        <pre class="mt-2 max-h-40 overflow-auto rounded-xl bg-ink p-3 text-[13px] leading-relaxed text-brand-100">${esc(TEMPLATE)}</pre>
        <button data-act="imp-copy" class="${BTN2} mt-3 h-11 text-sm">${ic('copy', 'size-4')}Nusxa olish</button>
        <p class="mt-2 text-[13px] text-muted">Nusxani Excel’ga joylab, o‘z mahsulotlaringiz bilan to‘ldiring va .xlsx yoki .csv qilib saqlang.</p></section>
      </div>
      ${rows ? `<section class="${ACARD} mt-4 p-5 md:p-6"><div class="flex flex-wrap items-center gap-3"><h2 class="text-lg font-bold">2. Tekshiruv natijasi</h2>
          <span class="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">${ok.length} ta tayyor</span>${rows.length - ok.length ? `<span class="rounded-full bg-sale-50 px-3 py-1 text-sm font-semibold text-sale-700">${rows.length - ok.length} ta xato</span>` : ''}</div>
        <div class="mt-4 overflow-x-auto"><table class="w-full min-w-[720px] text-left text-sm"><thead class="text-[13px] text-muted"><tr class="border-b border-line"><th class="py-2 pr-3 font-semibold">Qator</th><th class="py-2 pr-3 font-semibold">Nomi</th><th class="py-2 pr-3 font-semibold">Kategoriya</th><th class="py-2 pr-3 font-semibold">Narx</th><th class="py-2 pr-3 font-semibold">Qoldiq</th><th class="py-2 font-semibold">Holat</th></tr></thead>
          <tbody>${rows.slice(0, 200).map(r => `<tr class="border-b border-line last:border-0 ${r.err ? 'bg-sale-50/60' : ''}"><td class="py-2.5 pr-3 text-muted num">${r.line}</td><td class="py-2.5 pr-3 font-medium">${esc(r.uzName || '—')}</td>
            <td class="py-2.5 pr-3">${r.cat ? esc(catLabel(r.cat)) : `<span class="text-sale-600">${esc(r.catRaw || '—')}</span>`}</td><td class="py-2.5 pr-3 num">${r.price ? somU(r.price) : '—'}${r.sale ? `<div class="text-[13px] text-sale-600">${somU(r.sale)}</div>` : ''}</td>
            <td class="py-2.5 pr-3 num">${r.stock}</td><td class="py-2.5">${r.err ? `<span class="font-semibold text-sale-600">${esc(r.err)}</span>` : r.exists ? '<span class="font-semibold text-warn-600">Mavjud — yangilanadi</span>' : '<span class="font-semibold text-brand-700">Yangi</span>'}</td></tr>`).join('')}</tbody></table></div>
        <label class="mt-4 flex min-h-11 items-center gap-3"><input type="checkbox" class="chk" data-inp="imp-update" ${IMP.update ? 'checked' : ''}><span class="text-sm">Nomi bir xil mahsulot bo‘lsa, narx va qoldig‘ini yangilash (yangi mahsulot qo‘shmaslik)</span></label>
        <div class="mt-4 flex flex-wrap gap-3"><button data-act="imp-run" ${ok.length ? '' : 'disabled'} class="${BTN1}">${ic('check', 'size-4')}${ok.length} ta qatorni import qilish</button><button data-act="imp-clear" class="${BTN2}">Tozalash</button></div></section>` : ''}`
  };
}
function runImport() {
  const ok = (IMP.rows || []).filter(r => !r.err);
  let added = 0, updated = 0;
  let nextId = Math.max(0, ...db.products.map(x => x.id)) + 1;
  for (const r of ok) {
    if (r.exists && IMP.update) { Object.assign(r.exists, { price: r.price, sale: r.sale, stock: r.stock }); updated++; continue; }
    const p = {
      id: nextId++, uz: { name: r.uzName, desc: r.uzDesc }, ru: { name: r.ruName || r.uzName, desc: r.ruDesc || r.uzDesc }, price: r.price, sale: r.sale, stock: r.stock,
      cat: r.cat.id, brand: r.brand || null, sold: 0, added: dayKey(new Date()), active: true, images: [], specs: [],
      sizes: r.sizes.split('|').map(s => s.trim()).filter(Boolean), colors: r.colors.split('|').map(s => s.trim()).filter(Boolean).map(c => ({ uz: c, ru: c, hex: '#98a2b3' }))
    };
    p.slug = uniqueSlug(slugify(p.uz.name), db.products, p.id);
    p.sku = 'SB-' + String(p.id).padStart(5, '0');
    db.products.unshift(p); added++;
  }
  saveDb();
  IMP = { text: '', rows: null, update: IMP.update, note: '' };
  toast(`Import tugadi: ${added} ta qo‘shildi, ${updated} ta yangilandi`);
  location.hash = 'admin-mahsulotlar';
}

/* ---------- Sozlamalar ---------- */
function aSettings() {
  const s = db.settings;
  const inp = (id, label, v, ph = '') => field(id, label, `<input id="${id}" name="${id}" value="${esc(v)}" placeholder="${esc(ph)}" class="${INPUT}">`);
  return {
    title: 'Sozlamalar',
    html: `<div class="grid gap-4 xl:grid-cols-2 xl:items-start">
      <form data-form="settings" class="${ACARD} space-y-4 p-5 md:p-6"><h2 class="text-lg font-bold">Do‘kon ma’lumotlari</h2>
        ${inp('st-name', 'Do‘kon nomi', s.name)}${inp('st-phone', 'Telefon', s.phone, '+998 77 133-02-22')}${inp('st-tg', 'Telegram', s.telegram, '@username')}
        <div class="grid gap-4 sm:grid-cols-2">${inp('st-addr-uz', 'Manzil (o‘zbekcha)', s.address.uz)}${inp('st-addr-ru', 'Адрес (ruscha)', s.address.ru)}${inp('st-hours-uz', 'Ish vaqti (o‘zbekcha)', s.hours.uz)}${inp('st-hours-ru', 'Время работы (ruscha)', s.hours.ru)}</div>
        <button class="${BTN1}">${ic('check', 'size-4')}Saqlash</button></form>
      <div class="space-y-4">
        <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Telegram bot</h2>
          <p class="mt-2 text-sm leading-relaxed text-ink2">To‘liq saytda har bir yangi buyurtma darhol Telegram’ingizga keladi. Bot tokeni va chat ID xavfsizlik uchun saytda emas, serverdagi <code class="rounded bg-mist px-1">.env</code> faylida saqlanadi. Botni yaratish yo‘riqnomasi README faylida bo‘ladi.</p>
          <div class="mt-4">${tgPreview(allOrders()[0] || SAMPLE[0])}</div></section>
        <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Demo ma’lumotlari</h2>
          <p class="mt-2 text-sm text-ink2">Barcha o‘zgarishlar (mahsulotlar, buyurtmalar, savat, hisoblar) faqat shu brauzerda saqlanadi. Boshlang‘ich holatga qaytarish mumkin.</p>
          <button data-act="demo-reset" class="${BTN2} mt-4 text-sale-600 hover:border-sale-500 hover:text-sale-700">${ic('rotate-ccw', 'size-4')}Demo ma’lumotlarni tiklash</button></section>
      </div></div>`
  };
}
function submitSettings(f) {
  const v = id => f.elements[id].value.trim();
  Object.assign(db.settings, { name: v('st-name') || 'Shara-Bara Mall', phone: v('st-phone'), telegram: v('st-tg'),
    address: { uz: v('st-addr-uz'), ru: v('st-addr-ru') || v('st-addr-uz') }, hours: { uz: v('st-hours-uz'), ru: v('st-hours-ru') || v('st-hours-uz') } });
  saveDb(); renderShell(); render(); toast('Sozlamalar saqlandi');
}
function demoReset() {
  confirmBox('Barcha demo o‘zgarishlar o‘chirilib, boshlang‘ich holat tiklansinmi?', 'Tiklash', () => {
    Object.keys(store).forEach(k => { if (k !== 'lang') delete store[k]; });
    Object.keys(statusOv).forEach(k => delete statusOv[k]);
    db = seedDb(); cart = []; orders = []; users = []; me = null; CO = null; PF = null; BF = null;
    save(); renderShell(); render(); toast('Demo ma’lumotlari tiklandi');
  });
}

// ===== 4-boot.js =====
/* =========================================================================
   4-boot.js — sahifalar xaritasi (#manzil), tugma va forma hodisalari, ishga tushirish
   ========================================================================= */

const ROUTES = [
  [/^(?:bosh)?$/, () => homeView()],
  [/^katalog$/, () => catalogView(null)],
  [/^katalog-([a-z0-9-]+)$/, m => catalogView(m[1])],
  [/^aksiyalar$/, () => catalogView(null, 'sale')],
  [/^yangilar$/, () => catalogView(null, 'new')],
  [/^mahsulot-([a-z0-9-]+)$/, m => productView(m[1])],
  [/^qidiruv$/, () => searchView()],
  [/^savat$/, () => cartView()],
  [/^buyurtma$/, () => checkoutView()],
  [/^qabul-([A-Za-z0-9-]+)$/, m => successView(m[1])],
  [/^biz-haqimizda$/, () => aboutView()],
  [/^aloqa$/, () => contactsView()],
  [/^yetkazib-berish$/, () => deliveryView()],
  [/^kirish$/, () => loginView()],
  [/^royxatdan-otish$/, () => registerView()],
  [/^kabinet$/, () => accountView()],
  [/^admin(?:-(.+))?$/, m => adminView(m[1] || '')]
];

let curRoute = null, mode = '';
function setMode(m) {
  if (mode === m) return;
  mode = m;
  ['#strip', '#hdr', '#ftr', '#bnav'].forEach(s => { $(s).hidden = m === 'admin'; });
  document.body.classList.toggle('pb-16', m === 'shop');
  document.body.classList.toggle('md:pb-0', m === 'shop');
}
function toggleMega(on) {
  const m = $('#mega'), b = $('[data-act="mega"]');
  if (!m) return;
  on = on ?? m.classList.contains('hidden');
  m.classList.toggle('hidden', !on);
  if (b) b.setAttribute('aria-expanded', String(on));
}
function closeOverlays() { hideSugg(); toggleMega(false); openFilters(false); closeModal(); }
function markNav(h) {
  const sec = /^(katalog|mahsulot|aksiyalar|yangilar|qidiruv)/.test(h) ? 'katalog' : /^(savat|buyurtma)$/.test(h) ? 'savat' : h === 'aloqa' ? 'aloqa' : /^(bosh)?$/.test(h) ? '' : null;
  $$('[data-nav]').forEach(a => {
    const on = a.dataset.nav === sec;
    a.classList.toggle('text-brand-700', on);
    a.classList.toggle('text-muted', !on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function render() {
  const h = decodeURIComponent(location.hash.replace(/^#/, ''));
  closeOverlays();
  refreshNew();
  let out = null;
  for (const [re, fn] of ROUTES) { const m = h.match(re); if (m) { out = fn(m); break; } }
  if (!out) out = notFoundView();
  setMode(/^admin/.test(h) ? 'admin' : 'shop');
  $('#main').innerHTML = out.html;
  document.title = (out.title ? out.title + ' — ' : '') + db.settings.name;
  if (h !== curRoute) { scrollTo(0, 0); curRoute = h; }
  if (out.after) out.after();
  markNav(h);
}
/* Qidiruv maydoniga yozayotganda fokus yo'qolmasligi uchun */
function renderKeepFocus() {
  const a = document.activeElement, id = a && a.id, pos = a && a.selectionStart;
  render();
  const el = id && document.getElementById(id);
  if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch { /* raqam maydonlari */ } }
}
const renderKeepFocusD = debounce(renderKeepFocus, 250);
const drawResultsD = debounce(drawResults, 350);
const saveDbD = debounce(saveDb, 400);
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); toast('Nusxa olindi'); }
  catch {
    const ta = $('#imp-text');
    if (ta) { ta.value = s; IMP.text = s; ta.focus(); ta.select(); }
    toast('Avtomatik nusxa olib bo‘lmadi: matn maydonga joylandi, uni o‘zingiz nusxalang', 'warn');
  }
}

/* ---------- Tugmalar (data-act) ---------- */
const ACT = {
  noop() {},
  'modal-close': closeModal,
  lang(el) { L = el.dataset.l; store.lang = L; save(); renderShell(); render(); },
  mega() { toggleMega(); },
  add(el) {
    const p = P(+el.dataset.id);
    if (p && cartAdd(p.id, 1, '', defColor(p))) { toast(t('added'), 'ok', ['#savat', t('goCart')]); refreshCards(p.id); }
  },
  cq(el) {
    const it = cart.find(i => i.k === el.dataset.k);
    if (!it) return;
    cartSet(it.k, it.qty + +el.dataset.d);
    refreshCards(it.id);
    if (/^#(savat|buyurtma)$/.test(location.hash)) render();
  },
  'cart-rm'(el) { cartSet(el.dataset.k, 0); toast(t('removed')); render(); },
  'cart-clear'() { confirmBox(t('clearCartQ'), t('clearCart'), () => { cart = []; persistCart(); render(); }); },
  rowscroll(el) { const r = document.getElementById(el.dataset.row); if (r) r.scrollBy({ left: +el.dataset.d * r.clientWidth * 0.8, behavior: 'smooth' }); },
  hero(el) { heroGo(+el.dataset.d); },
  dot(el) { heroGo(0, +el.dataset.i); },
  'filters-open'() { openFilters(true); },
  'filters-close'() { openFilters(false); },
  freset() {
    Object.assign(F, { min: '', max: '', brands: [], stock: false, sale: false, page: 1 });
    $('#filters').innerHTML = filtersHtml(BASE);
    drawResults();
  },
  page(el) { F.page = +el.dataset.p; drawResults(); $('#cat-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  gal(el) { galGo(+el.dataset.d); },
  gthumb(el) { galGo(0, +el.dataset.i); },
  'pp-size'(el) { SEL.size = el.dataset.v; SEL.err = ''; $('#pp-opts').innerHTML = optsHtml(P(SEL.id)); },
  'pp-color'(el) { SEL.color = el.dataset.v; SEL.err = ''; $('#pp-opts').innerHTML = optsHtml(P(SEL.id)); },
  'pp-qty'(el) {
    const p = P(SEL.id);
    SEL.qty = Math.max(1, Math.min(Math.max(1, p.stock - inCartQty(p.id)), SEL.qty + +el.dataset.d));
    $('#pp-buy').innerHTML = buyHtml(p);
  },
  'pp-add': ppAdd,
  logout() { me = null; delete store.session; save(); CO = null; renderShell(); toast(t('loggedOut')); location.hash = ''; },

  /* admin */
  alogout() { adminOk = false; try { sessionStorage.removeItem('sbm-admin'); } catch { /* yo'q */ } location.hash = ''; },
  'ao-st'(el) { AO.st = el.dataset.v; render(); },
  'ao-open'(el) { AO.open = AO.open === el.dataset.no ? '' : el.dataset.no; render(); },
  'ao-next'(el) {
    const o = allOrders().find(x => x.no === el.dataset.no);
    if (!o || !NEXT[o.status]) return;
    setStatus(o.no, NEXT[o.status][0]);
    toast(`${o.no}: ${STATUS[NEXT[o.status][0]].uz}`);
    render();
  },
  'ao-cancel'(el) { confirmBox(`${el.dataset.no} buyurtmasi bekor qilinsinmi?`, 'Bekor qilish', () => { setStatus(el.dataset.no, 'CANCELLED'); render(); }); },
  'ap-del'(el) { delProduct(+el.dataset.id); },
  'pf-color-add'() { PF.colors.push({ uz: '', ru: '', hex: '#039855' }); render(); },
  'pf-color-rm'(el) { PF.colors.splice(+el.dataset.i, 1); render(); },
  'pf-spec-add'() { PF.specs.push(['', '', '', '']); render(); },
  'pf-spec-rm'(el) { PF.specs.splice(+el.dataset.i, 1); render(); },
  'pf-img-rm'(el) { PF.images.splice(+el.dataset.i, 1); render(); },
  'pf-img-left'(el) { const i = +el.dataset.i; [PF.images[i - 1], PF.images[i]] = [PF.images[i], PF.images[i - 1]]; render(); },
  'cat-add'(el) { ACx = { edit: null, add: +el.dataset.id, err: '' }; render(); },
  'cat-edit'(el) { ACx = { edit: +el.dataset.id, add: null, err: '' }; render(); },
  'cat-cancel'() { ACx = { edit: null, add: null, err: '' }; render(); },
  'cat-up'(el) { moveCat(+el.dataset.id, -1); },
  'cat-down'(el) { moveCat(+el.dataset.id, 1); },
  'cat-del'(el) { delCat(+el.dataset.id); },
  'bf-new'() { BF = bannerDraft(null); render(); },
  'bn-edit'(el) { BF = bannerDraft(db.banners.find(b => b.id === +el.dataset.id)); render(); },
  'bf-cancel'() { BF = null; render(); },
  'bf-color'(el) { BF.bg = el.dataset.v; render(); },
  'bf-img-rm'() { BF.image = ''; render(); },
  'bn-move'(el) {
    const i = db.banners.findIndex(b => b.id === +el.dataset.id), j = i + +el.dataset.d;
    if (i < 0 || j < 0 || j >= db.banners.length) return;
    [db.banners[i], db.banners[j]] = [db.banners[j], db.banners[i]];
    saveDb(); render();
  },
  'bn-del'(el) {
    const b = db.banners.find(x => x.id === +el.dataset.id);
    confirmBox(`«${b.uz.title}» banneri o‘chirilsinmi?`, 'O‘chirish', () => { db.banners = db.banners.filter(x => x !== b); saveDb(); render(); toast('Banner o‘chirildi'); });
  },
  'imp-sample'() { IMP.text = TEMPLATE; buildRows(parseCSV(TEMPLATE)); render(); },
  'imp-parse'() { buildRows(parseCSV(IMP.text)); render(); },
  'imp-copy'() { copyText(TEMPLATE); },
  'imp-run': runImport,
  'imp-clear'() { IMP = { text: '', rows: null, update: IMP.update, note: '' }; render(); },
  'demo-reset': demoReset
};

/* ---------- Maydonlar (data-inp) ---------- */
const INP = {
  q(el) { S.q = el.value; drawSugg(el.value); },
  fprice(el) { const v = el.value.replace(/\D/g, ''); if (el.value !== v) el.value = v; F[el.id === 'f-min' ? 'min' : 'max'] = v; F.page = 1; drawResultsD(); },
  fbrand() { F.brands = $$('[data-inp="fbrand"]:checked').map(x => x.value); F.page = 1; drawResults(); },
  fflag(el) { F[el.id === 'f-stock' ? 'stock' : 'sale'] = el.checked; F.page = 1; drawResults(); },
  sort(el) { F.sort = el.value; F.page = 1; drawResults(); },
  co(el) { CO[el.name] = el.value; },
  phone(el) {
    const v = fmtPhone(el.value);
    if (el.value !== v) el.value = v;
    if (el.id === 'co-phone' && CO) CO.phone = v;
  },
  'co-radio'(el) { CO[el.name] = el.value; render(); },
  'ao-q'(el) { AO.q = el.value; renderKeepFocusD(); },
  'ao-status'(el) { setStatus(el.dataset.no, el.value); toast(`${el.dataset.no}: ${STATUS[el.value].uz}`); render(); },
  'ap-q'(el) { AP.q = el.value; renderKeepFocusD(); },
  'ap-cat'(el) { AP.cat = el.value; render(); },
  'ap-stock'(el) { const p = P(+el.dataset.id); if (p) { p.stock = Math.max(0, parseInt(el.value, 10) || 0); saveDbD(); } },
  'ap-active'(el) { const p = P(+el.dataset.id); if (p) { p.active = el.checked; saveDb(); toast(el.checked ? 'Saytda ko‘rsatiladi' : 'Saytdan yashirildi'); } },
  pf(el) { PF[el.name] = el.value; if (PF.err[el.name]) { delete PF.err[el.name]; el.removeAttribute('aria-invalid'); } pfPrevUpd(); },
  'pf-active'(el) { PF.active = el.checked; },
  'pf-color'(el) { PF.colors[+el.dataset.i][el.dataset.k] = el.value; pfPrevUpd(); },
  'pf-spec'(el) { PF.specs[+el.dataset.i][+el.dataset.j] = el.value; },
  bf(el) { BF[el.name] = el.value; bfPrevUpd(); },
  'bf-active'(el) { BF.active = el.checked; },
  'bf-img'(el) { BF.imgs[+el.dataset.i] = el.value; for (let i = 0; i < 3; i++) BF.imgs[i] = BF.imgs[i] || ''; bfPrevUpd(); },
  'bn-active'(el) { const b = db.banners.find(x => x.id === +el.dataset.id); if (b) { b.active = el.checked; saveDb(); render(); } },
  'imp-text'(el) { IMP.text = el.value; },
  'imp-update'(el) { IMP.update = el.checked; }
};

/* ---------- Fayl tanlash (data-chg) ---------- */
const CHG = {
  async 'pf-files'(el) {
    for (const f of [...el.files].slice(0, 10)) {
      try { PF.images.push(await readImage(f)); } catch { toast('Rasmni o‘qib bo‘lmadi', 'warn'); }
    }
    render();
  },
  async 'bf-file'(el) {
    const f = el.files[0];
    if (!f) return;
    try { BF.image = await readImage(f, 1400); render(); } catch { toast('Rasmni o‘qib bo‘lmadi', 'warn'); }
  },
  'imp-file'(el) {
    const f = el.files[0];
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name)) { loadXlsx(f); return; }
    const read = enc => { const fr = new FileReader(); fr.onload = () => {
      const txt = String(fr.result);
      if (!enc && txt.includes('�')) { read('windows-1251'); return; } // Excel'ning eski CSV kodirovkasi
      IMP.text = txt; buildRows(parseCSV(txt)); render();
    }; fr.readAsText(f, enc || 'utf-8'); };
    read('');
  }
};

/* ---------- Formalar (data-form) ---------- */
const FORMS = {
  search(f) {
    const v = f.q.value.trim();
    S.q = v; store.q = v; save();
    hideSugg(); f.q.blur();
    if (location.hash === '#qidiruv') render(); else location.hash = 'qidiruv';
  },
  checkout: submitCheckout,
  login: submitLogin,
  register: submitRegister,
  profile(f) { me.name = f.name.value.trim() || me.name; me.address = f.address.value.trim(); saveUsers(); renderShell(); render(); toast(t('saved')); },
  alogin(f) {
    if (f.pass.value === ADMIN_PASS) { adminOk = true; AERR = {}; try { sessionStorage.setItem('sbm-admin', '1'); } catch { /* yo'q */ } render(); }
    else { AERR = { login: 'Parol noto‘g‘ri' }; render(); }
  },
  pf: submitPF,
  cat: submitCat,
  banner: submitBanner,
  settings: submitSettings
};

/* ---------- Hodisalarni ulash ---------- */
document.addEventListener('click', e => {
  if (!e.target.closest('form[data-form="search"]') || e.target.closest('#sugg a')) hideSugg();
  if (!e.target.closest('#mega') && !e.target.closest('[data-act="mega"]')) toggleMega(false);
  else if (e.target.closest('#mega a')) toggleMega(false);
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act] && !el.disabled) ACT[el.dataset.act](el, e);
});
document.addEventListener('input', e => { const fn = INP[e.target.dataset.inp]; if (fn) fn(e.target, e); });
document.addEventListener('change', e => { const fn = CHG[e.target.dataset.chg]; if (fn) fn(e.target, e); });
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const fn = FORMS[f.dataset.form];
  if (fn) fn(f);
});
document.addEventListener('focusin', e => { if (e.target.id === 'q' && e.target.value.trim().length >= 2) drawSugg(e.target.value); });
document.addEventListener('focusout', e => {
  if (e.target.id === 'q') setTimeout(() => { if (!document.activeElement?.closest?.('form[data-form="search"]')) hideSugg(); }, 150);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeOverlays(); return; }
  if (e.target.id !== 'q' || !['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
  const box = $('#sugg'), items = $$('#sugg [data-sug]');
  if (!items.length || box.classList.contains('hidden')) return;
  if (e.key === 'Enter') { if (sugIdx >= 0) { e.preventDefault(); items[sugIdx].click(); } return; }
  e.preventDefault();
  sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  items.forEach((a, i) => a.classList.toggle('bg-mist', i === sugIdx));
  items[sugIdx].scrollIntoView({ block: 'nearest' });
});
window.addEventListener('hashchange', render);

/* ---------- Ishga tushirish ---------- */
renderShell();
render();

})();
