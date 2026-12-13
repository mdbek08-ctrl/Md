const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { DatabaseSync } = require('node:sqlite');
const { generateProductImages } = require('./images');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'shop.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user', -- user | admin | owner
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_uz TEXT NOT NULL, name_ru TEXT NOT NULL, name_en TEXT NOT NULL,
  image TEXT, tint TEXT DEFAULT '#fdecea',
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS brands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  sku TEXT,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  brand_id INTEGER REFERENCES brands(id) ON DELETE SET NULL,
  name_uz TEXT NOT NULL, name_ru TEXT NOT NULL, name_en TEXT NOT NULL,
  desc_uz TEXT DEFAULT '', desc_ru TEXT DEFAULT '', desc_en TEXT DEFAULT '',
  specs_uz TEXT DEFAULT '', specs_ru TEXT DEFAULT '', specs_en TEXT DEFAULT '',
  price INTEGER NOT NULL DEFAULT 0,
  old_price INTEGER,
  stock INTEGER NOT NULL DEFAULT 0,
  images TEXT NOT NULL DEFAULT '[]',
  is_new INTEGER NOT NULL DEFAULT 0,
  is_hit INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  rating REAL NOT NULL DEFAULT 0,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL, phone TEXT NOT NULL,
  region TEXT, address TEXT,
  delivery TEXT NOT NULL DEFAULT 'courier', -- courier | pickup | region
  payment TEXT NOT NULL DEFAULT 'cash',     -- cash | card (eski buyurtmalarda click | payme ham bo'lishi mumkin)
  comment TEXT,
  total INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'new',       -- new | confirmed | shipping | done | cancelled
  one_click INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  name TEXT NOT NULL, price INTEGER NOT NULL, qty INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS banners (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_uz TEXT, title_ru TEXT, title_en TEXT,
  text_uz TEXT, text_ru TEXT, text_en TEXT,
  button_uz TEXT, button_ru TEXT, button_en TEXT,
  link TEXT, image TEXT, bg TEXT DEFAULT '#fdecea',
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL, rating INTEGER NOT NULL, text TEXT,
  approved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
`);

// ---------- helpers ----------
const all = (sql, ...p) => db.prepare(sql).all(...p);
const get = (sql, ...p) => db.prepare(sql).get(...p);
const run = (sql, ...p) => db.prepare(sql).run(...p);

function getSettings() {
  const s = {};
  for (const r of all('SELECT key, value FROM settings')) s[r.key] = r.value;
  return s;
}
function setSetting(key, value) {
  run('INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value);
}

function slugify(s) {
  const map = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
  return String(s).toLowerCase().split('').map(c => map[c] ?? c).join('')
    .replace(/['ʻʼ`’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
}
function uniqueSlug(table, base, exceptId) {
  let slug = slugify(base), i = 1;
  while (get(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`, slug, exceptId || 0)) slug = `${slugify(base)}-${++i}`;
  return slug;
}

// ---------- seed ----------
function seed() {
  const owner = get("SELECT id FROM users WHERE role = 'owner'");
  if (!owner && process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
    // Serverda standart parol (hammaga ma'lum) bilan bosh admin yaratilmaydi
    console.warn("[seed] Bosh admin yo'q va yaratilmadi: ADMIN_PHONE va ADMIN_PASSWORD berib qayta ishga tushiring");
  } else if (!owner) {
    // Telefon kirish sahifasidagi kabi +998XXXXXXXXX ko'rinishiga keltiriladi
    const raw = process.env.ADMIN_PHONE || '+998901234567';
    const d = raw.replace(/\D/g, '');
    const phone = d.length === 9 ? '+998' + d : d.length === 12 && d.startsWith('998') ? '+' + d : raw;
    const pass = process.env.ADMIN_PASSWORD || 'admin123';
    run("INSERT INTO users(name, phone, password_hash, role) VALUES(?, ?, ?, 'owner')", 'Bosh admin', phone, bcrypt.hashSync(pass, 10));
    // ADMIN_PASSWORD orqali berilgan parol jurnalga yozilmaydi
    console.log(`[seed] Bosh admin yaratildi: ${phone} / ${process.env.ADMIN_PASSWORD ? '(ADMIN_PASSWORD)' : pass}  (kirgandan keyin parolni o'zgartiring!)`);
  }

  if (get('SELECT COUNT(*) c FROM settings').c === 0) {
    const defaults = {
      site_name: process.env.SITE_NAME || 'Shveyniy.uz',
      tagline_uz: 'Tikuv mashinalari va ehtiyot qismlar',
      tagline_ru: 'Швейные машины и запчасти',
      tagline_en: 'Sewing machines and spare parts',
      phone: '+998 90 123 45 67',
      phone2: '+998 93 765 43 21',
      telegram: 'https://t.me/',
      instagram: 'https://instagram.com/',
      youtube: 'https://youtube.com/',
      facebook: 'https://facebook.com/',
      address_uz: "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi, 1-uy",
      address_ru: 'г. Ташкент, Чиланзарский р-н, ул. Бунёдкор, 1',
      address_en: 'Tashkent, Chilanzar district, Bunyodkor street, 1',
      hours_uz: 'Har kuni 9:00 – 19:00',
      hours_ru: 'Ежедневно 9:00 – 19:00',
      hours_en: 'Daily 9:00 – 19:00',
      usd_rate: '12800'
    };
    for (const [k, v] of Object.entries(defaults)) setSetting(k, v);
  }

  // Eski nom (TikuvMart) bilan yaratilgan bazalarda sayt nomi yangilanadi
  run("UPDATE settings SET value = 'Shveyniy.uz' WHERE key = 'site_name' AND value = 'TikuvMart'");

  if (get('SELECT COUNT(*) c FROM categories').c > 0) return;

  generateProductImages(path.join(__dirname, '..', 'public', 'img', 'products'));
  const img = n => `/img/products/${n}.svg`;

  const cats = [
    ['maishiy', 'Maishiy tikuv mashinalari', 'Бытовые швейные машины', 'Household sewing machines', 'machine-red', '#fdecea'],
    ['sanoat', 'Sanoat tikuv mashinalari', 'Промышленные швейные машины', 'Industrial sewing machines', 'industrial-green', '#e8f3ec'],
    ['overlok', 'Overloklar', 'Оверлоки', 'Overlockers', 'overlock-white', '#eef1f6'],
    ['kashta', 'Kashta mashinalari', 'Вышивальные машины', 'Embroidery machines', 'embroidery-white', '#f5eefa'],
    ['zapchastlar', 'Ehtiyot qismlar', 'Запчасти', 'Spare parts', 'bobbin-gold', '#fff4d6'],
    ['ignalar', 'Ignalar', 'Иглы', 'Needles', 'needle-red', '#fdecea'],
    ['lapkalar', 'Lapkalar (tagliklar)', 'Лапки', 'Presser feet', 'foot-red', '#eef1f6'],
    ['motorlar', 'Servo motorlar', 'Сервомоторы', 'Servo motors', 'motor-black', '#e8f3ec'],
    ['aksessuarlar', 'Aksessuarlar', 'Аксессуары', 'Accessories', 'thread-set', '#fff4d6']
  ];
  const catId = {};
  cats.forEach(([slug, uz, ru, en, im, tint], i) => {
    catId[slug] = Number(run('INSERT INTO categories(slug, name_uz, name_ru, name_en, image, tint, sort) VALUES(?,?,?,?,?,?,?)', slug, uz, ru, en, img(im), tint, i).lastInsertRowid);
  });

  const brands = ['Janome', 'Brother', 'Juki', 'Jack', 'Singer', 'Typical', 'Aurora', 'Organ', 'Schmetz'];
  const brandId = {};
  for (const b of brands) brandId[b] = Number(run('INSERT INTO brands(name, slug) VALUES(?, ?)', b, slugify(b)).lastInsertRowid);

  // SAMPLE_DATA=0 — haqiqiy do'kon: faqat kategoriyalar va brendlar. Mahsulot va bannerlar admin paneldan qo'shiladi.
  if (process.env.SAMPLE_DATA === '0') {
    console.log("[seed] Kategoriyalar va brendlar qo'shildi (namuna mahsulotlarsiz)");
    return;
  }

  // [cat, brand, uz, ru, en, price, old, stock, images, new, hit, rating, reviews, specs]
  // rating/reviews bazaga yozilmaydi: reyting faqat tasdiqlangan haqiqiy sharhlardan hisoblanadi
  const P = [
    ['maishiy', 'Janome', 'Janome 1225s maishiy tikuv mashinasi', 'Швейная машина Janome 1225s', 'Janome 1225s sewing machine', 2190000, 2690000, 14, ['machine-white', 'machine-red'], 0, 1, 4.8, 37,
      ['Turi|Тип|Type:Elektromexanik|Электромеханическая|Electromechanical', "Choklar soni|Количество строчек|Stitches:25", 'Petlya|Петля|Buttonhole:Yarim avtomat|Полуавтомат|Semi-automatic', "Quvvat|Мощность|Power:60 W", "Og'irligi|Вес|Weight:6.4 kg"]],
    ['maishiy', 'Brother', 'Brother Modern 37 tikuv mashinasi', 'Швейная машина Brother Modern 37', 'Brother Modern 37 sewing machine', 2490000, 3150000, 9, ['machine-blue', 'machine-white'], 1, 1, 4.7, 52,
      ['Turi|Тип|Type:Elektromexanik|Электромеханическая|Electromechanical', 'Choklar soni|Количество строчек|Stitches:37', 'Petlya|Петля|Buttonhole:Avtomat|Автомат|Automatic', 'Quvvat|Мощность|Power:75 W']],
    ['maishiy', 'Singer', 'Singer Promise 1409 tikuv mashinasi', 'Швейная машина Singer Promise 1409', 'Singer Promise 1409 sewing machine', 1650000, 1990000, 21, ['machine-gray'], 0, 0, 4.5, 18,
      ['Choklar soni|Количество строчек|Stitches:9', "Petlya|Петля|Buttonhole:4 bosqichli|4-х шаговая|4-step", 'Quvvat|Мощность|Power:70 W']],
    ['maishiy', 'Janome', 'Janome Excellent Stitch 300 kompyuterli', 'Компьютерная швейная машина Janome Excellent Stitch 300', 'Janome Excellent Stitch 300 computerized', 5890000, 7200000, 4, ['machine-pink', 'machine-white'], 1, 0, 4.9, 11,
      ['Turi|Тип|Type:Kompyuterli|Компьютерная|Computerized', 'Choklar soni|Количество строчек|Stitches:300', 'Ekran|Дисплей|Display:LCD', 'Petlya|Петля|Buttonhole:Avtomat|Автомат|Automatic']],
    ['maishiy', 'Brother', 'Brother JS-20 bolalar uchun', 'Швейная машина Brother JS-20', 'Brother JS-20 sewing machine', 1390000, null, 30, ['machine-red'], 0, 0, 4.3, 9,
      ['Choklar soni|Количество строчек|Stitches:14', 'Quvvat|Мощность|Power:65 W']],
    ['sanoat', 'Juki', 'Juki DDL-8100e sanoat to‘g‘ri chok mashinasi', 'Промышленная прямострочная машина Juki DDL-8100e', 'Juki DDL-8100e industrial lockstitch', 7400000, 8900000, 6, ['industrial-white', 'industrial-green'], 0, 1, 4.9, 64,
      ['Tezlik|Скорость|Speed:4500 chok/min|4500 ст/мин|4500 spm', 'Motor|Мотор|Motor:Servo', 'Chok uzunligi|Длина стежка|Stitch length:5 mm', 'Material|Материал|Material:Yengil va o‘rta|Лёгкие и средние|Light & medium']],
    ['sanoat', 'Jack', 'Jack A4F to‘g‘ri chok, avtomat ip kesgich', 'Jack A4F прямострочная с автообрезкой нити', 'Jack A4F lockstitch with auto trimmer', 9800000, 11500000, 8, ['industrial-black', 'industrial-white'], 1, 1, 4.8, 41,
      ['Tezlik|Скорость|Speed:5000 chok/min|5000 ст/мин|5000 spm', 'Ip kesgich|Обрезка нити|Thread trimmer:Avtomat|Автомат|Automatic', 'Motor|Мотор|Motor:Direct drive']],
    ['sanoat', 'Typical', 'Typical GC6150M sanoat mashinasi', 'Промышленная машина Typical GC6150M', 'Typical GC6150M industrial machine', 5200000, null, 12, ['industrial-green'], 0, 0, 4.4, 15,
      ['Tezlik|Скорость|Speed:4000 chok/min|4000 ст/мин|4000 spm', 'Motor|Мотор|Motor:Servo']],
    ['sanoat', 'Aurora', 'Aurora A-8600H qalin mato uchun', 'Aurora A-8600H для тяжёлых тканей', 'Aurora A-8600H heavy duty', 6350000, 6900000, 3, ['industrial-black'], 0, 0, 4.6, 7,
      ['Material|Материал|Material:Qalin (jinsi, teri)|Тяжёлые (джинс, кожа)|Heavy (denim, leather)', 'Tezlik|Скорость|Speed:3000 chok/min|3000 ст/мин|3000 spm']],
    ['overlok', 'Janome', 'Janome ML-744D overlok', 'Оверлок Janome ML-744D', 'Janome ML-744D overlocker', 3290000, 3990000, 10, ['overlock-white', 'overlock-gray'], 0, 1, 4.8, 29,
      ['Iplar soni|Количество нитей|Threads:2/3/4', 'Differensial uzatish|Дифференциальная подача|Differential feed:Bor|Есть|Yes', 'Tezlik|Скорость|Speed:1300 chok/min|1300 ст/мин|1300 spm']],
    ['overlok', 'Jack', 'Jack E4S sanoat overlok (4 ip)', 'Промышленный оверлок Jack E4S (4 нити)', 'Jack E4S industrial overlock (4 thread)', 8700000, 9600000, 5, ['overlock-gray'], 1, 0, 4.7, 13,
      ['Iplar soni|Количество нитей|Threads:4', 'Tezlik|Скорость|Speed:6500 chok/min|6500 ст/мин|6500 spm', 'Motor|Мотор|Motor:Direct drive']],
    ['kashta', 'Brother', 'Brother Innov-is M240ED kashta mashinasi', 'Вышивальная машина Brother Innov-is M240ED', 'Brother Innov-is M240ED embroidery', 9900000, 12400000, 2, ['embroidery-white'], 1, 0, 5.0, 6,
      ['Kashta maydoni|Поле вышивки|Embroidery area:100×100 mm', 'Dizaynlar|Встроенные дизайны|Built-in designs:70', 'USB:Bor|Есть|Yes']],
    ['ignalar', 'Organ', 'Organ universal ignalar 130/705H №70-90 (5 dona)', 'Иглы Organ универсальные 130/705H №70-90 (5 шт)', 'Organ universal needles 130/705H 70-90 (5 pcs)', 35000, 45000, 200, ['needle-red'], 0, 1, 4.9, 120,
      ['Turi|Тип|Type:130/705H', 'Raqam|Номер|Size:70, 80, 90', 'Soni|Количество|Quantity:5']],
    ['ignalar', 'Schmetz', 'Schmetz DBx1 sanoat ignalari №90 (10 dona)', 'Иглы Schmetz DBx1 промышленные №90 (10 шт)', 'Schmetz DBx1 industrial needles 90 (10 pcs)', 42000, null, 350, ['needle-blue'], 0, 0, 4.8, 74,
      ['Turi|Тип|Type:DBx1 (16x231)', 'Raqam|Номер|Size:90', 'Soni|Количество|Quantity:10']],
    ['ignalar', 'Schmetz', 'Schmetz jinsi ignalari 130/705H-J №100', 'Иглы Schmetz для джинсы 130/705H-J №100', 'Schmetz jeans needles 130/705H-J 100', 39000, 49000, 150, ['needle-blue', 'needle-red'], 1, 0, 4.7, 22,
      ['Turi|Тип|Type:130/705H-J', 'Raqam|Номер|Size:100']],
    ['lapkalar', 'Janome', 'Universal lapkalar to‘plami (11 dona)', 'Набор универсальных лапок (11 шт)', 'Universal presser feet set (11 pcs)', 189000, 260000, 60, ['foot-red', 'foot-gray'], 0, 1, 4.6, 48,
      ['Soni|Количество|Quantity:11', 'Mos keladi|Совместимость|Compatible:Janome, Brother, Singer']],
    ['lapkalar', 'Juki', 'Sanoat mashinasi uchun teflon lapka', 'Тефлоновая лапка для промышленной машины', 'Teflon presser foot for industrial machine', 45000, null, 120, ['foot-gray'], 0, 0, 4.5, 19,
      ['Material|Материал|Material:Teflon|Тефлон|Teflon', 'Mos keladi|Совместимость|Compatible:Juki, Jack, Typical']],
    ['zapchastlar', 'Juki', 'Shpulka va shpulka qalpoqchasi (Juki original)', 'Шпулька и шпульный колпачок (Juki оригинал)', 'Bobbin and bobbin case (Juki original)', 85000, 110000, 90, ['bobbin-silver', 'bobbin-gold'], 0, 1, 4.8, 33,
      ['Mos keladi|Совместимость|Compatible:Juki DDL-8700, DDL-8100e', 'Original:Ha|Да|Yes']],
    ['zapchastlar', 'Janome', 'Maishiy mashina uchun plastik shpulkalar (10 dona)', 'Пластиковые шпульки для бытовых машин (10 шт)', 'Plastic bobbins for household machines (10 pcs)', 29000, null, 400, ['bobbin-gold'], 0, 0, 4.4, 57,
      ['Soni|Количество|Quantity:10', 'Turi|Тип|Type:Class 15']],
    ['zapchastlar', 'Typical', 'Maishiy mashina uchun tasma (remen)', 'Ремень для бытовой швейной машины', 'Drive belt for household sewing machine', 55000, 70000, 75, ['belt-black'], 0, 0, 4.3, 12,
      ['Uzunligi|Длина|Length:180 mm']],
    ['zapchastlar', 'Jack', 'Moki (chelnok) Jack sanoat mashinasi uchun', 'Челнок для промышленной машины Jack', 'Rotary hook for Jack industrial machine', 165000, 210000, 40, ['bobbin-silver'], 1, 0, 4.7, 16,
      ['Mos keladi|Совместимость|Compatible:Jack A2, A3, A4, F4']],
    ['motorlar', 'Jack', 'Jack 550W servo motor (tejamkor)', 'Сервомотор Jack 550W (энергосберегающий)', 'Jack 550W servo motor (energy saving)', 690000, 850000, 25, ['motor-black'], 0, 1, 4.8, 44,
      ['Quvvat|Мощность|Power:550 W', 'Tezlik|Скорость|Speed:4500 ayl/min|4500 об/мин|4500 rpm', 'Kuchlanish|Напряжение|Voltage:220 V']],
    ['aksessuarlar', 'Singer', 'Tikuvchilik qaychisi 25 sm', 'Портновские ножницы 25 см', 'Tailor scissors 25 cm', 120000, 150000, 80, ['scissors-red'], 0, 0, 4.6, 28,
      ['Uzunligi|Длина|Length:25 cm', 'Material|Материал|Material:Zanglamas po‘lat|Нержавеющая сталь|Stainless steel']],
    ['aksessuarlar', 'Aurora', 'Tikuv iplari to‘plami 40/2 (24 rang)', 'Набор швейных ниток 40/2 (24 цвета)', 'Sewing thread set 40/2 (24 colors)', 98000, 130000, 140, ['thread-set'], 1, 1, 4.7, 61,
      ['Ranglar|Цвета|Colors:24', 'Raqam|Номер|Size:40/2', 'Uzunligi|Длина|Length:400 m']]
  ];

  const ins = db.prepare(`INSERT INTO products(slug, sku, category_id, brand_id, name_uz, name_ru, name_en, desc_uz, desc_ru, desc_en,
    specs_uz, specs_ru, specs_en, price, old_price, stock, images, is_new, is_hit, rating, reviews_count, views)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

  P.forEach((p, i) => {
    const [cat, brand, uz, ru, en, price, old, stock, ims, isNew, hit, rating, rc, specs] = p;
    const sp = { uz: [], ru: [], en: [] };
    for (const line of specs) {
      const idx = line.indexOf(':');
      const ks = line.slice(0, idx).split('|'), vs = line.slice(idx + 1).split('|');
      ['uz', 'ru', 'en'].forEach((l, j) => sp[l].push(`${ks[j] ?? ks[0]}: ${vs[j] ?? vs[0]}`));
    }
    const d = {
      uz: `${uz} — ishonchli va sifatli. Rasmiy kafolat, Toshkent bo'ylab tez yetkazib berish va viloyatlarga jo'natish. Sotib olishdan oldin do'konimizda sinab ko'rishingiz mumkin.`,
      ru: `${ru} — надёжная и качественная. Официальная гарантия, быстрая доставка по Ташкенту и отправка в регионы. Перед покупкой можно проверить в нашем магазине.`,
      en: `${en} — reliable and high quality. Official warranty, fast delivery across Tashkent and shipping to all regions. You can test it in our store before buying.`
    };
    ins.run(uniqueSlug('products', en), 'TM-' + String(1001 + i), catId[cat], brandId[brand], uz, ru, en, d.uz, d.ru, d.en,
      sp.uz.join('\n'), sp.ru.join('\n'), sp.en.join('\n'), price, old, stock, JSON.stringify(ims.map(img)), isNew, hit, 0, 0, Math.floor(Math.random() * 500));
  });

  const banners = [
    ['Janome tikuv mashinalari', 'Швейные машины Janome', 'Janome sewing machines', "Yangi yil chegirmasi — 25% gacha", 'Новогодняя скидка — до 25%', 'New Year sale — up to 25% off', "Barchasini ko'rish", 'Смотреть все', 'View all', '/catalog/maishiy', img('machine-white'), '#c8102e'],
    ['Sanoat mashinalari sexingiz uchun', 'Промышленные машины для вашего цеха', 'Industrial machines for your workshop', 'Juki, Jack, Typical — rasmiy kafolat va bepul sozlash', 'Juki, Jack, Typical — официальная гарантия и бесплатная настройка', 'Juki, Jack, Typical — official warranty and free setup', 'Tanlash', 'Выбрать', 'Choose', '/catalog/sanoat', img('industrial-white'), '#1d2024'],
    ['Ehtiyot qismlar doim mavjud', 'Запчасти всегда в наличии', 'Spare parts always in stock', 'Ignalar, shpulkalar, mokilar, lapkalar — hammasi bir joyda', 'Иглы, шпульки, челноки, лапки — всё в одном месте', 'Needles, bobbins, hooks, presser feet — all in one place', "Ko'rish", 'Смотреть', 'Browse', '/catalog/zapchastlar', img('bobbin-gold'), '#f3f4f6']
  ];
  banners.forEach((b, i) => run(`INSERT INTO banners(title_uz,title_ru,title_en,text_uz,text_ru,text_en,button_uz,button_ru,button_en,link,image,bg,sort) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`, ...b, i));
  console.log('[seed] Namuna ma\'lumotlar qo\'shildi');
}

seed();

module.exports = { db, all, get, run, getSettings, setSetting, slugify, uniqueSlug, DATA_DIR };
