# Shveyniy.uz — mobil ilova (demo 0.1.0)

Shveyniy.uz (TikuvMart) do‘koni uchun Android va iOS ilovasi. Flutter, Riverpod, go_router.
Demo **serversiz** ishlaydi: barcha ma’lumotlar ilova ichidagi namunaviy (mock) ma’lumotlardan olinadi.

## Ishga tushirish

Kerak: Flutter 3.50 yoki yangisi (Dart 3.14).

```bash
cd mobile
flutter pub get
flutter run
```

APK yig‘ish: `flutter build apk --release`. iOS uchun: `flutter build ios` (Mac va Xcode kerak).
Testlar: `flutter test`. Kodni tekshirish: `flutter analyze`.

| | |
|---|---|
| Paket nomi | `uz.shveyniy.app` (Android `applicationId`, iOS bundle ID) |
| Ilova nomi | Shveyniy.uz |
| Tillar | o‘zbek (lotin, asosiy) va rus; Profil → Til. Tanlangan til qurilmada eslab qolinadi |
| Tema | yorug‘ / qorong‘i, telefon sozlamasiga qarab |
| Demo kirish | istalgan telefon raqam va istalgan 4 xonali SMS-kod (masalan `1234`) |

## Ekranlar

- **Bosh sahifa**: banner-karusel, afzalliklar, kategoriyalar, ommabop / chegirmali / yangi mahsulotlar, brendlar.
- **Katalog**: kategoriyalar → mahsulotlar ro‘yxati, saralash (ommabop, narx ↑↓, yangi, reyting), filtr (narx oralig‘i, brend, chegirma, mavjudlik).
- **Qidiruv**: jonli, lotin va kirillda (`жуки` → Juki, `оверлок` → overlok).
- **Mahsulot**: rasm galereyasi (kattalashtirish), narx va chegirma, ombordagi soni, xususiyatlar, tavsif, o‘xshash mahsulotlar.
- **Savat**: sonini o‘zgartirish, surib o‘chirish, bepul yetkazishgacha qolgan summa; pastki menyuda soni bilan belgi.
- **Rasmiylashtirish**: ism, telefon (+998), yetkazish usuli (kuryer / olib ketish / viloyatlar), manzil, to‘lov usuli (qabul qilganda naqd yoki Uzcard / Humo karta), izoh → buyurtma raqami.
- **Sevimlilar**, **Profil** (SMS orqali kirish, ism, buyurtmalar tarixi va tafsiloti, til, do‘kon haqida).

Narxlar `2 190 000 so‘m` / `2 190 000 сум` ko‘rinishida.

**So‘m / dollar** (saytdagi kabi): bosh sahifa sarlavhasidagi tugma yoki Profil → Valyuta. Tanlov qurilmada eslab qolinadi.
Kursni saytda admin belgilaydi (Sozlamalar → `usd_rate`); kurs berilmagan bo‘lsa almashtirgich ko‘rinmaydi.
To‘lov har doim so‘mda: dollar rejimida savat va rasmiylashtirishda so‘mdagi to‘lanadigan summa va kurs ko‘rsatiladi,
buyurtmalar tarixi esa so‘mda qoladi. Dollar ko‘rinishi saytdagi qoida bilan bir xil: $10 dan kichigi sentlari bilan ($2.73), qolgani butun dollar ($171).
Savat, sevimlilar, til, buyurtmalar tarixi va kirish holati qurilmada (`shared_preferences`) saqlanadi.

## Tuzilma

```
lib/
  main.dart, app.dart
  core/        tema (ranglar, Manrope), router (go_router), utils (narx/telefon formati, translit), umumiy vidjetlar
  data/
    models/        Product, Category, Order, CartLine, AppUser, LocalizedText …
    mock/          mock_data.dart — namunaviy kategoriya, banner va 24 ta mahsulot
    repositories/  ProductRepository, OrderRepository, AuthRepository (interfeyslar)
                   Mock* — hozirgi amalga oshirish
                   repository_providers.dart — ularni ulaydigan YAGONA joy
  features/<ekran>/presentation  ekranlar
  features/<ekran>/providers     Riverpod provider/notifier'lar
  l10n/        app_uz.arb, app_ru.arb (+ avtomatik generatsiya qilingan fayllar)
```

## Haqiqiy API'ga ulash

UI faqat interfeyslarni biladi. Serverga o‘tish uchun:

1. `lib/data/repositories/` ga `ApiProductRepository implements ProductRepository` (va Order/Auth uchun) qo‘shing.
   `getUsdRate()` saytdagi `usd_rate` sozlamasini qaytaradi.
   Modellarda `fromJson`/`toJson` tayyor; ikki tilli maydonlar `{"uz": "...", "ru": "..."}` ko‘rinishida kutiladi.
2. `repository_providers.dart` da `MockProductRepository()` ni `ApiProductRepository(...)` ga almashtiring.

Ekranlar, provider'lar va navigatsiya o‘zgarmaydi. Mahsulot rasmlari URL bo‘lsa (`https://…`), `AppImage` ularni tarmoqdan yuklaydi (SVG ham, JPG/PNG ham).

## Demo cheklovlari

- Onlayn to‘lov yo‘q: xaridor mahsulotni qabul qilganda naqd yoki karta bilan to‘laydi. Yetkazish narxi ilovada hisoblanadi: kuryer 30 000 so‘m, 1 000 000 so‘mdan bepul; viloyatlarga 50 000 so‘m.
- “Do‘kon haqida” sahifasidagi telefon, Telegram va manzil — namunaviy, haqiqiysiga almashtirish kerak (`about_screen.dart`, `.arb` fayllar).
- Ilova ikonkasi va splash ekran hozircha Flutter’ning standart ikonkasi.
- Manrope shrifti birinchi ishga tushirishda internetdan yuklanadi (keyin keshda saqlanadi).
- Release imzosi (keystore) sozlanmagan: `flutter build apk --release` hozir debug kaliti bilan imzolaydi.
