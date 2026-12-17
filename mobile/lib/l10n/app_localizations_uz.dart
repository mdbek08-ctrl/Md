// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Uzbek (`uz`).
class AppLocalizationsUz extends AppLocalizations {
  AppLocalizationsUz([String locale = 'uz']) : super(locale);

  @override
  String get appTitle => 'Shveyniy.uz';

  @override
  String get navHome => 'Bosh sahifa';

  @override
  String get navCatalog => 'Katalog';

  @override
  String get navCart => 'Savat';

  @override
  String get navFavorites => 'Sevimlilar';

  @override
  String get navProfile => 'Profil';

  @override
  String get currency => 'so‘m';

  @override
  String get currencyLabel => 'Valyuta';

  @override
  String get currencySum => 'So‘m';

  @override
  String get toPayUzs => 'To‘lanadi (so‘mda)';

  @override
  String curNote(String rate) {
    return 'To‘lov so‘mda qabul qilinadi. Dollardagi narxlar taxminiy: 1 \$ = $rate so‘m';
  }

  @override
  String curToastUsd(String rate) {
    return 'Narxlar dollarda · 1 \$ = $rate so‘m';
  }

  @override
  String get curToastUzs => 'Narxlar so‘mda';

  @override
  String get searchHint => 'Mashina, overlok, igna qidirish…';

  @override
  String get categories => 'Kategoriyalar';

  @override
  String get popular => 'Ommabop';

  @override
  String get newArrivals => 'Yangi mahsulotlar';

  @override
  String get discounts => 'Chegirmalar';

  @override
  String get brands => 'Brendlar';

  @override
  String get seeAll => 'Barchasi';

  @override
  String get allProducts => 'Barcha mahsulotlar';

  @override
  String get benefitWarranty => 'Rasmiy kafolat';

  @override
  String get benefitDelivery => 'Toshkent bo‘ylab yetkazish';

  @override
  String get benefitTest => 'Do‘konda sinab ko‘rish';

  @override
  String get addToCart => 'Savatga';

  @override
  String get inCart => 'Savatda';

  @override
  String get goToCart => 'Savatga o‘tish';

  @override
  String get addedToCart => 'Savatga qo‘shildi';

  @override
  String get outOfStock => 'Sotuvda yo‘q';

  @override
  String inStock(int count) {
    return 'Mavjud: $count dona';
  }

  @override
  String fewLeft(int count) {
    return 'Kam qoldi: $count dona';
  }

  @override
  String get specs => 'Xususiyatlari';

  @override
  String get description => 'Tavsif';

  @override
  String get similar => 'O‘xshash mahsulotlar';

  @override
  String reviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ta sharh',
      zero: 'sharh yo‘q',
    );
    return '$_temp0';
  }

  @override
  String sku(String sku) {
    return 'Artikul: $sku';
  }

  @override
  String get badgeNew => 'Yangi';

  @override
  String get badgeHit => 'Xit';

  @override
  String get brand => 'Brend';

  @override
  String get cartEmpty => 'Savat bo‘sh';

  @override
  String get cartEmptyHint => 'Katalogdan kerakli mahsulotlarni tanlang';

  @override
  String get goShopping => 'Xaridni boshlash';

  @override
  String get subtotal => 'Mahsulotlar';

  @override
  String get delivery => 'Yetkazish';

  @override
  String get total => 'Jami';

  @override
  String itemsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ta mahsulot',
    );
    return '$_temp0';
  }

  @override
  String get checkout => 'Rasmiylashtirish';

  @override
  String get clearCart => 'Savatni tozalash';

  @override
  String get clearCartConfirm => 'Savatdagi barcha mahsulotlar o‘chirilsinmi?';

  @override
  String get cancel => 'Bekor qilish';

  @override
  String get yes => 'Ha';

  @override
  String get remove => 'O‘chirish';

  @override
  String get free => 'Bepul';

  @override
  String get favoritesEmpty => 'Sevimlilar ro‘yxati bo‘sh';

  @override
  String get favoritesEmptyHint =>
      'Mahsulotdagi ♥ belgisini bosib, shu yerga saqlang';

  @override
  String get sort => 'Saralash';

  @override
  String get sortPopular => 'Ommabop';

  @override
  String get sortPriceAsc => 'Avval arzonlari';

  @override
  String get sortPriceDesc => 'Avval qimmatlari';

  @override
  String get sortNew => 'Yangilari';

  @override
  String get sortRating => 'Reyting bo‘yicha';

  @override
  String get filter => 'Filtr';

  @override
  String get price => 'Narx';

  @override
  String get priceFrom => 'dan';

  @override
  String get priceTo => 'gacha';

  @override
  String get onlyDiscount => 'Faqat chegirmadagilar';

  @override
  String get onlyInStock => 'Faqat mavjudlari';

  @override
  String get apply => 'Qo‘llash';

  @override
  String get reset => 'Tozalash';

  @override
  String get nothingFound => 'Hech narsa topilmadi';

  @override
  String get nothingFoundHint => 'So‘rovni o‘zgartirib ko‘ring';

  @override
  String get searchRecent => 'Ko‘p qidiriladi';

  @override
  String productsFound(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ta mahsulot',
      zero: 'Topilmadi',
    );
    return '$_temp0';
  }

  @override
  String get checkoutTitle => 'Buyurtmani rasmiylashtirish';

  @override
  String get contactInfo => 'Aloqa ma’lumotlari';

  @override
  String get name => 'Ismingiz';

  @override
  String get phone => 'Telefon raqam';

  @override
  String get deliveryMethod => 'Yetkazish usuli';

  @override
  String get deliveryCourier => 'Toshkent bo‘ylab kuryer';

  @override
  String get deliveryCourierHint => '1 000 000 so‘mdan ortiq buyurtmaga bepul';

  @override
  String get deliveryPickup => 'Do‘kondan olib ketish';

  @override
  String get deliveryPickupHint =>
      'Toshkent, Chilonzor tumani, Bunyodkor ko‘chasi';

  @override
  String get deliveryRegions => 'Viloyatlarga jo‘natish';

  @override
  String get deliveryRegionsHint => '1–3 kun ichida, pochta orqali';

  @override
  String get address => 'Manzil';

  @override
  String get addressHint => 'Tuman, ko‘cha, uy, xonadon';

  @override
  String get paymentMethod => 'To‘lov usuli';

  @override
  String get paymentCash => 'Naqd pul (qabul qilganda)';

  @override
  String get paymentCard => 'Karta orqali (Uzcard / Humo, qabul qilganda)';

  @override
  String get comment => 'Izoh (ixtiyoriy)';

  @override
  String get placeOrder => 'Buyurtma berish';

  @override
  String get fieldRequired => 'Majburiy maydon';

  @override
  String get invalidPhone => 'Telefon raqam noto‘g‘ri';

  @override
  String get orderPlaced => 'Buyurtma qabul qilindi!';

  @override
  String get orderPlacedHint =>
      'Menejerimiz tez orada siz bilan bog‘lanadi va buyurtmani tasdiqlaydi.';

  @override
  String orderNumber(String number) {
    return 'Buyurtma № $number';
  }

  @override
  String get backToHome => 'Bosh sahifaga';

  @override
  String get viewOrders => 'Buyurtmalarim';

  @override
  String get myOrders => 'Buyurtmalarim';

  @override
  String get ordersEmpty => 'Hali buyurtmalar yo‘q';

  @override
  String get statusNew => 'Yangi';

  @override
  String get statusConfirmed => 'Tasdiqlangan';

  @override
  String get statusDelivering => 'Yo‘lda';

  @override
  String get statusCompleted => 'Yetkazildi';

  @override
  String get statusCancelled => 'Bekor qilingan';

  @override
  String get orderItems => 'Mahsulotlar';

  @override
  String get orderDate => 'Sana';

  @override
  String get profile => 'Profil';

  @override
  String get guest => 'Mehmon';

  @override
  String get guestHint => 'Buyurtmalarni kuzatish uchun tizimga kiring';

  @override
  String get login => 'Kirish';

  @override
  String get logout => 'Chiqish';

  @override
  String get logoutConfirm => 'Hisobdan chiqilsinmi?';

  @override
  String get loginTitle => 'Telefon raqam orqali kirish';

  @override
  String get loginSubtitle => 'Raqamingizga SMS-kod yuboramiz';

  @override
  String get sendCode => 'Kod olish';

  @override
  String get smsCode => 'SMS-kod';

  @override
  String codeSentTo(String phone) {
    return 'Kod $phone raqamiga yuborildi';
  }

  @override
  String get demoCodeHint => 'Demo: istalgan 4 xonali kod, masalan 1234';

  @override
  String get verify => 'Tasdiqlash';

  @override
  String get changePhone => 'Raqamni o‘zgartirish';

  @override
  String get invalidCode => 'Kod noto‘g‘ri';

  @override
  String get editName => 'Ismni o‘zgartirish';

  @override
  String get save => 'Saqlash';

  @override
  String get language => 'Til';

  @override
  String get theme => 'Mavzu';

  @override
  String get themeSystem => 'Telefon sozlamasiga ko‘ra';

  @override
  String get aboutStore => 'Do‘kon haqida';

  @override
  String get contacts => 'Aloqa';

  @override
  String get storeAddress =>
      'Toshkent sh., Chilonzor tumani, Bunyodkor ko‘chasi, 12';

  @override
  String get workingHours => 'Har kuni 9:00 – 19:00';

  @override
  String get aboutText =>
      'Shveyniy.uz (TikuvMart) — Toshkentdagi tikuv mashinalari, overloklar, kashta mashinalari va ehtiyot qismlar do‘koni. Uyda tikadiganlar, tikuv sexlari va kichik fabrikalar uchun: rasmiy kafolat, bepul sozlash va O‘zbekiston bo‘ylab yetkazib berish.';

  @override
  String appVersion(String version) {
    return 'Versiya $version (demo)';
  }

  @override
  String get error => 'Xatolik yuz berdi';

  @override
  String get retry => 'Qayta urinish';
}
