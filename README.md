# Shveyniy.uz — tikuv mashinalari va ehtiyot qismlar internet-do'koni

Uch tilli (o'zbek / rus / ingliz) to'liq ishlaydigan internet-do'kon: katalog, savat, buyurtma, foydalanuvchilar va admin panel.
Dizayn qizil-oq rangda, telefon va kompyuter uchun moslashtirilgan.

## Ishga tushirish

Kerak: **Node.js 22.13 yoki undan yangi** (o'rnatilgan SQLite ishlatiladi, alohida baza o'rnatish shart emas).

```bash
npm install
npm start
```

Sayt: http://localhost:3000 · Admin panel: http://localhost:3000/admin

### Birinchi kirish (bosh admin)

| Telefon | Parol |
|---|---|
| +998 90 123 45 67 | `admin123` |

**Kirgandan keyin parolni darhol o'zgartiring** (Profil → Sozlamalar). Bosh admin login/parolini birinchi ishga tushirishdan oldin o'zgartirish ham mumkin:

```bash
ADMIN_PHONE=+998991234567 ADMIN_PASSWORD=kuchliParol123 npm start
```

### Sozlanadigan o'zgaruvchilar

| O'zgaruvchi | Vazifasi | Standart |
|---|---|---|
| `PORT` | Server porti | `3000` |
| `ADMIN_PHONE`, `ADMIN_PASSWORD` | Bosh admin (faqat birinchi ishga tushirishda) | yuqoridagi |
| `SESSION_SECRET` | Sessiya kaliti | `data/.session-secret` da avtomatik yaratiladi |
| `DATA_DIR` | Baza saqlanadigan papka | `./data` |
| `HOST` | Qaysi manzilni tinglash (serverda nginx ortida `127.0.0.1`) | barcha manzillar |
| `SITE_URL` | Saytning asosiy manzili, masalan `https://shveyniy.uz` (canonical, sitemap, `www` → asosiy domen) | so'rovdagi manzil |
| `SITE_NAME` | Sayt nomi (faqat birinchi ishga tushirishda, keyin admin paneldan) | `Shveyniy.uz` |
| `SAMPLE_DATA` | `0` — namuna mahsulot va bannerlarsiz (faqat kategoriya va brendlar) | namuna bilan |

## Serverga joylash (shveyniy.uz)

Ubuntu serverga o'rnatish, domen, DNS va SSL — qadamma-qadam: [DEPLOY.md](DEPLOY.md).
Qisqasi: serverda `git clone`, keyin `sudo bash deploy/setup.sh`.

## Mobil ilova

Android va iOS ilovasining demo versiyasi (Flutter) — [`mobile/`](mobile/README.md) papkasida. Hozircha serversiz, namunaviy ma'lumotlar bilan ishlaydi.

## Imkoniyatlar

**Mijozlar uchun**
- Bosh sahifa: banner-slayder, kategoriyalar, ommabop / chegirmali / yangi mahsulotlar, ehtiyot qismlar, brendlar
- Katalog: narx va brend bo'yicha filtr, saralash, sahifalash, kirill va lotinda qidiruv, jonli qidiruv takliflari
- Mahsulot sahifasi: rasm galereyasi va kattalashtirish, xususiyatlar, so'm / dollar, sharhlar, o'xshash mahsulotlar
- Savat, sevimlilar, buyurtma berish (yetkazish va to'lov usullari), "1 klikda sotib olish"
- Ro'yxatdan o'tish, kirish, "Buyurtmalarim"
- 3 til: o'zbek, rus, ingliz (o'ng yuqoridagi bayroq orqali)
- Telefonda pastki menyu, kompyuterda katta katalog menyusi

**Admin panel** (`/admin`)
- Boshqaruv paneli: statistika, 14 kunlik grafik, eng ko'p sotilganlar, omborda kam qolganlar
- Mahsulotlar: qo'shish/tahrirlash (3 tilda), bir nechta rasm yuklash va tartiblash, narx/ombor tezkor tahriri, yashirish
- Buyurtmalar: holat (yangi → tasdiqlangan → yo'lda → yetkazildi / bekor), tasdiqlanganda ombordan avtomatik ayriladi
- Kategoriyalar, brendlar, bannerlar (slayder), sharhlarni tasdiqlash
- Foydalanuvchilar: **bosh admin** yangi adminlar qo'shadi, rollarni o'zgartiradi, parol o'rnatadi
- Sozlamalar (faqat bosh admin): sayt nomi, telefonlar, manzil, ijtimoiy tarmoqlar, dollar kursi, xarita

**Rollar:** `owner` (bosh admin) — hamma narsa; `admin` — mahsulot, buyurtma, kategoriya, banner, sharhlar; `user` — oddiy mijoz.

## Tuzilishi

```
server.js              — server, til, sessiya, CSRF himoyasi
src/db.js              — baza sxemasi va namuna ma'lumotlar
src/i18n.js            — barcha tarjimalar (uz/ru/en)
src/pages.js           — "Biz haqimizda", "Yetkazib berish" va boshqa sahifalar matni
src/routes/            — public.js (sayt, robots.txt, sitemap.xml), auth.js (kirish), admin.js (admin panel)
views/                 — EJS shablonlar (views/admin — admin panel)
public/css/style.css   — sayt dizayni (ranglar fayl boshidagi :root da)
public/js/app.js       — savat, sevimlilar, qidiruv, slayder
public/uploads/        — admin yuklagan rasmlar
data/shop.db           — SQLite baza
deploy/                — serverga o'rnatish: setup.sh, backup.sh, nginx va systemd shablonlari
```

## Rangni o'zgartirish

`public/css/style.css` faylining boshida:

```css
--red: #cc0000;       /* asosiy rang */
--red-dark: #a30000;  /* tugmalar */
--red-deep: #8f0000;  /* footer */
```

## Zaxira nusxa

Barcha ma'lumotlar `data/` papkasida (baza) va `public/uploads/` papkasida (rasmlar). Shu ikki papkani muntazam nusxalab turing.
Serverda `deploy/setup.sh` buni har kuni avtomatik qiladi (`deploy/backup.sh`, batafsil — DEPLOY.md).

## Keyinchalik qo'shish mumkin

- Click / Payme orqali onlayn to'lov (hozir to'lov usuli buyurtmada belgilanadi, to'lovni operator qabul qiladi)
- Yangi buyurtma haqida Telegram-botga xabar
- SMS orqali telefonni tasdiqlash
