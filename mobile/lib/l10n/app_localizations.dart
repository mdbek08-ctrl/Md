import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:material_ui/material_ui.dart' show GlobalMaterialLocalizations;
import 'package:intl/intl.dart' as intl;

import 'app_localizations_ru.dart';
import 'app_localizations_uz.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegates.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        ...GlobalMaterialLocalizations.delegates,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('ru'),
    Locale('uz'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In uz, this message translates to:
  /// **'Shveyniy.uz'**
  String get appTitle;

  /// No description provided for @navHome.
  ///
  /// In uz, this message translates to:
  /// **'Bosh sahifa'**
  String get navHome;

  /// No description provided for @navCatalog.
  ///
  /// In uz, this message translates to:
  /// **'Katalog'**
  String get navCatalog;

  /// No description provided for @navCart.
  ///
  /// In uz, this message translates to:
  /// **'Savat'**
  String get navCart;

  /// No description provided for @navFavorites.
  ///
  /// In uz, this message translates to:
  /// **'Sevimlilar'**
  String get navFavorites;

  /// No description provided for @navProfile.
  ///
  /// In uz, this message translates to:
  /// **'Profil'**
  String get navProfile;

  /// No description provided for @currency.
  ///
  /// In uz, this message translates to:
  /// **'so‘m'**
  String get currency;

  /// No description provided for @currencyLabel.
  ///
  /// In uz, this message translates to:
  /// **'Valyuta'**
  String get currencyLabel;

  /// No description provided for @currencySum.
  ///
  /// In uz, this message translates to:
  /// **'So‘m'**
  String get currencySum;

  /// No description provided for @toPayUzs.
  ///
  /// In uz, this message translates to:
  /// **'To‘lanadi (so‘mda)'**
  String get toPayUzs;

  /// No description provided for @curNote.
  ///
  /// In uz, this message translates to:
  /// **'To‘lov so‘mda qabul qilinadi. Dollardagi narxlar taxminiy: 1 \$ = {rate} so‘m'**
  String curNote(String rate);

  /// No description provided for @curToastUsd.
  ///
  /// In uz, this message translates to:
  /// **'Narxlar dollarda · 1 \$ = {rate} so‘m'**
  String curToastUsd(String rate);

  /// No description provided for @curToastUzs.
  ///
  /// In uz, this message translates to:
  /// **'Narxlar so‘mda'**
  String get curToastUzs;

  /// No description provided for @searchHint.
  ///
  /// In uz, this message translates to:
  /// **'Mashina, overlok, igna qidirish…'**
  String get searchHint;

  /// No description provided for @categories.
  ///
  /// In uz, this message translates to:
  /// **'Kategoriyalar'**
  String get categories;

  /// No description provided for @popular.
  ///
  /// In uz, this message translates to:
  /// **'Ommabop'**
  String get popular;

  /// No description provided for @newArrivals.
  ///
  /// In uz, this message translates to:
  /// **'Yangi mahsulotlar'**
  String get newArrivals;

  /// No description provided for @discounts.
  ///
  /// In uz, this message translates to:
  /// **'Chegirmalar'**
  String get discounts;

  /// No description provided for @brands.
  ///
  /// In uz, this message translates to:
  /// **'Brendlar'**
  String get brands;

  /// No description provided for @seeAll.
  ///
  /// In uz, this message translates to:
  /// **'Barchasi'**
  String get seeAll;

  /// No description provided for @allProducts.
  ///
  /// In uz, this message translates to:
  /// **'Barcha mahsulotlar'**
  String get allProducts;

  /// No description provided for @benefitWarranty.
  ///
  /// In uz, this message translates to:
  /// **'Rasmiy kafolat'**
  String get benefitWarranty;

  /// No description provided for @benefitDelivery.
  ///
  /// In uz, this message translates to:
  /// **'Toshkent bo‘ylab yetkazish'**
  String get benefitDelivery;

  /// No description provided for @benefitTest.
  ///
  /// In uz, this message translates to:
  /// **'Do‘konda sinab ko‘rish'**
  String get benefitTest;

  /// No description provided for @addToCart.
  ///
  /// In uz, this message translates to:
  /// **'Savatga'**
  String get addToCart;

  /// No description provided for @inCart.
  ///
  /// In uz, this message translates to:
  /// **'Savatda'**
  String get inCart;

  /// No description provided for @goToCart.
  ///
  /// In uz, this message translates to:
  /// **'Savatga o‘tish'**
  String get goToCart;

  /// No description provided for @addedToCart.
  ///
  /// In uz, this message translates to:
  /// **'Savatga qo‘shildi'**
  String get addedToCart;

  /// No description provided for @outOfStock.
  ///
  /// In uz, this message translates to:
  /// **'Sotuvda yo‘q'**
  String get outOfStock;

  /// No description provided for @inStock.
  ///
  /// In uz, this message translates to:
  /// **'Mavjud: {count} dona'**
  String inStock(int count);

  /// No description provided for @fewLeft.
  ///
  /// In uz, this message translates to:
  /// **'Kam qoldi: {count} dona'**
  String fewLeft(int count);

  /// No description provided for @specs.
  ///
  /// In uz, this message translates to:
  /// **'Xususiyatlari'**
  String get specs;

  /// No description provided for @description.
  ///
  /// In uz, this message translates to:
  /// **'Tavsif'**
  String get description;

  /// No description provided for @similar.
  ///
  /// In uz, this message translates to:
  /// **'O‘xshash mahsulotlar'**
  String get similar;

  /// No description provided for @reviews.
  ///
  /// In uz, this message translates to:
  /// **'{count, plural, =0{sharh yo‘q} other{{count} ta sharh}}'**
  String reviews(int count);

  /// No description provided for @sku.
  ///
  /// In uz, this message translates to:
  /// **'Artikul: {sku}'**
  String sku(String sku);

  /// No description provided for @badgeNew.
  ///
  /// In uz, this message translates to:
  /// **'Yangi'**
  String get badgeNew;

  /// No description provided for @badgeHit.
  ///
  /// In uz, this message translates to:
  /// **'Xit'**
  String get badgeHit;

  /// No description provided for @brand.
  ///
  /// In uz, this message translates to:
  /// **'Brend'**
  String get brand;

  /// No description provided for @cartEmpty.
  ///
  /// In uz, this message translates to:
  /// **'Savat bo‘sh'**
  String get cartEmpty;

  /// No description provided for @cartEmptyHint.
  ///
  /// In uz, this message translates to:
  /// **'Katalogdan kerakli mahsulotlarni tanlang'**
  String get cartEmptyHint;

  /// No description provided for @goShopping.
  ///
  /// In uz, this message translates to:
  /// **'Xaridni boshlash'**
  String get goShopping;

  /// No description provided for @subtotal.
  ///
  /// In uz, this message translates to:
  /// **'Mahsulotlar'**
  String get subtotal;

  /// No description provided for @delivery.
  ///
  /// In uz, this message translates to:
  /// **'Yetkazish'**
  String get delivery;

  /// No description provided for @total.
  ///
  /// In uz, this message translates to:
  /// **'Jami'**
  String get total;

  /// No description provided for @itemsCount.
  ///
  /// In uz, this message translates to:
  /// **'{count, plural, other{{count} ta mahsulot}}'**
  String itemsCount(int count);

  /// No description provided for @checkout.
  ///
  /// In uz, this message translates to:
  /// **'Rasmiylashtirish'**
  String get checkout;

  /// No description provided for @clearCart.
  ///
  /// In uz, this message translates to:
  /// **'Savatni tozalash'**
  String get clearCart;

  /// No description provided for @clearCartConfirm.
  ///
  /// In uz, this message translates to:
  /// **'Savatdagi barcha mahsulotlar o‘chirilsinmi?'**
  String get clearCartConfirm;

  /// No description provided for @cancel.
  ///
  /// In uz, this message translates to:
  /// **'Bekor qilish'**
  String get cancel;

  /// No description provided for @yes.
  ///
  /// In uz, this message translates to:
  /// **'Ha'**
  String get yes;

  /// No description provided for @remove.
  ///
  /// In uz, this message translates to:
  /// **'O‘chirish'**
  String get remove;

  /// No description provided for @free.
  ///
  /// In uz, this message translates to:
  /// **'Bepul'**
  String get free;

  /// No description provided for @favoritesEmpty.
  ///
  /// In uz, this message translates to:
  /// **'Sevimlilar ro‘yxati bo‘sh'**
  String get favoritesEmpty;

  /// No description provided for @favoritesEmptyHint.
  ///
  /// In uz, this message translates to:
  /// **'Mahsulotdagi ♥ belgisini bosib, shu yerga saqlang'**
  String get favoritesEmptyHint;

  /// No description provided for @sort.
  ///
  /// In uz, this message translates to:
  /// **'Saralash'**
  String get sort;

  /// No description provided for @sortPopular.
  ///
  /// In uz, this message translates to:
  /// **'Ommabop'**
  String get sortPopular;

  /// No description provided for @sortPriceAsc.
  ///
  /// In uz, this message translates to:
  /// **'Avval arzonlari'**
  String get sortPriceAsc;

  /// No description provided for @sortPriceDesc.
  ///
  /// In uz, this message translates to:
  /// **'Avval qimmatlari'**
  String get sortPriceDesc;

  /// No description provided for @sortNew.
  ///
  /// In uz, this message translates to:
  /// **'Yangilari'**
  String get sortNew;

  /// No description provided for @sortRating.
  ///
  /// In uz, this message translates to:
  /// **'Reyting bo‘yicha'**
  String get sortRating;

  /// No description provided for @filter.
  ///
  /// In uz, this message translates to:
  /// **'Filtr'**
  String get filter;

  /// No description provided for @price.
  ///
  /// In uz, this message translates to:
  /// **'Narx'**
  String get price;

  /// No description provided for @priceFrom.
  ///
  /// In uz, this message translates to:
  /// **'dan'**
  String get priceFrom;

  /// No description provided for @priceTo.
  ///
  /// In uz, this message translates to:
  /// **'gacha'**
  String get priceTo;

  /// No description provided for @onlyDiscount.
  ///
  /// In uz, this message translates to:
  /// **'Faqat chegirmadagilar'**
  String get onlyDiscount;

  /// No description provided for @onlyInStock.
  ///
  /// In uz, this message translates to:
  /// **'Faqat mavjudlari'**
  String get onlyInStock;

  /// No description provided for @apply.
  ///
  /// In uz, this message translates to:
  /// **'Qo‘llash'**
  String get apply;

  /// No description provided for @reset.
  ///
  /// In uz, this message translates to:
  /// **'Tozalash'**
  String get reset;

  /// No description provided for @nothingFound.
  ///
  /// In uz, this message translates to:
  /// **'Hech narsa topilmadi'**
  String get nothingFound;

  /// No description provided for @nothingFoundHint.
  ///
  /// In uz, this message translates to:
  /// **'So‘rovni o‘zgartirib ko‘ring'**
  String get nothingFoundHint;

  /// No description provided for @searchRecent.
  ///
  /// In uz, this message translates to:
  /// **'Ko‘p qidiriladi'**
  String get searchRecent;

  /// No description provided for @productsFound.
  ///
  /// In uz, this message translates to:
  /// **'{count, plural, =0{Topilmadi} other{{count} ta mahsulot}}'**
  String productsFound(int count);

  /// No description provided for @checkoutTitle.
  ///
  /// In uz, this message translates to:
  /// **'Buyurtmani rasmiylashtirish'**
  String get checkoutTitle;

  /// No description provided for @contactInfo.
  ///
  /// In uz, this message translates to:
  /// **'Aloqa ma’lumotlari'**
  String get contactInfo;

  /// No description provided for @name.
  ///
  /// In uz, this message translates to:
  /// **'Ismingiz'**
  String get name;

  /// No description provided for @phone.
  ///
  /// In uz, this message translates to:
  /// **'Telefon raqam'**
  String get phone;

  /// No description provided for @deliveryMethod.
  ///
  /// In uz, this message translates to:
  /// **'Yetkazish usuli'**
  String get deliveryMethod;

  /// No description provided for @deliveryCourier.
  ///
  /// In uz, this message translates to:
  /// **'Toshkent bo‘ylab kuryer'**
  String get deliveryCourier;

  /// No description provided for @deliveryCourierHint.
  ///
  /// In uz, this message translates to:
  /// **'1 000 000 so‘mdan ortiq buyurtmaga bepul'**
  String get deliveryCourierHint;

  /// No description provided for @deliveryPickup.
  ///
  /// In uz, this message translates to:
  /// **'Do‘kondan olib ketish'**
  String get deliveryPickup;

  /// No description provided for @deliveryPickupHint.
  ///
  /// In uz, this message translates to:
  /// **'Toshkent, Chilonzor tumani, Bunyodkor ko‘chasi'**
  String get deliveryPickupHint;

  /// No description provided for @deliveryRegions.
  ///
  /// In uz, this message translates to:
  /// **'Viloyatlarga jo‘natish'**
  String get deliveryRegions;

  /// No description provided for @deliveryRegionsHint.
  ///
  /// In uz, this message translates to:
  /// **'1–3 kun ichida, pochta orqali'**
  String get deliveryRegionsHint;

  /// No description provided for @address.
  ///
  /// In uz, this message translates to:
  /// **'Manzil'**
  String get address;

  /// No description provided for @addressHint.
  ///
  /// In uz, this message translates to:
  /// **'Tuman, ko‘cha, uy, xonadon'**
  String get addressHint;

  /// No description provided for @paymentMethod.
  ///
  /// In uz, this message translates to:
  /// **'To‘lov usuli'**
  String get paymentMethod;

  /// No description provided for @paymentCash.
  ///
  /// In uz, this message translates to:
  /// **'Naqd pul (qabul qilganda)'**
  String get paymentCash;

  /// No description provided for @paymentCard.
  ///
  /// In uz, this message translates to:
  /// **'Karta orqali (Uzcard / Humo, qabul qilganda)'**
  String get paymentCard;

  /// No description provided for @comment.
  ///
  /// In uz, this message translates to:
  /// **'Izoh (ixtiyoriy)'**
  String get comment;

  /// No description provided for @placeOrder.
  ///
  /// In uz, this message translates to:
  /// **'Buyurtma berish'**
  String get placeOrder;

  /// No description provided for @fieldRequired.
  ///
  /// In uz, this message translates to:
  /// **'Majburiy maydon'**
  String get fieldRequired;

  /// No description provided for @invalidPhone.
  ///
  /// In uz, this message translates to:
  /// **'Telefon raqam noto‘g‘ri'**
  String get invalidPhone;

  /// No description provided for @orderPlaced.
  ///
  /// In uz, this message translates to:
  /// **'Buyurtma qabul qilindi!'**
  String get orderPlaced;

  /// No description provided for @orderPlacedHint.
  ///
  /// In uz, this message translates to:
  /// **'Menejerimiz tez orada siz bilan bog‘lanadi va buyurtmani tasdiqlaydi.'**
  String get orderPlacedHint;

  /// No description provided for @orderNumber.
  ///
  /// In uz, this message translates to:
  /// **'Buyurtma № {number}'**
  String orderNumber(String number);

  /// No description provided for @backToHome.
  ///
  /// In uz, this message translates to:
  /// **'Bosh sahifaga'**
  String get backToHome;

  /// No description provided for @viewOrders.
  ///
  /// In uz, this message translates to:
  /// **'Buyurtmalarim'**
  String get viewOrders;

  /// No description provided for @myOrders.
  ///
  /// In uz, this message translates to:
  /// **'Buyurtmalarim'**
  String get myOrders;

  /// No description provided for @ordersEmpty.
  ///
  /// In uz, this message translates to:
  /// **'Hali buyurtmalar yo‘q'**
  String get ordersEmpty;

  /// No description provided for @statusNew.
  ///
  /// In uz, this message translates to:
  /// **'Yangi'**
  String get statusNew;

  /// No description provided for @statusConfirmed.
  ///
  /// In uz, this message translates to:
  /// **'Tasdiqlangan'**
  String get statusConfirmed;

  /// No description provided for @statusDelivering.
  ///
  /// In uz, this message translates to:
  /// **'Yo‘lda'**
  String get statusDelivering;

  /// No description provided for @statusCompleted.
  ///
  /// In uz, this message translates to:
  /// **'Yetkazildi'**
  String get statusCompleted;

  /// No description provided for @statusCancelled.
  ///
  /// In uz, this message translates to:
  /// **'Bekor qilingan'**
  String get statusCancelled;

  /// No description provided for @orderItems.
  ///
  /// In uz, this message translates to:
  /// **'Mahsulotlar'**
  String get orderItems;

  /// No description provided for @orderDate.
  ///
  /// In uz, this message translates to:
  /// **'Sana'**
  String get orderDate;

  /// No description provided for @profile.
  ///
  /// In uz, this message translates to:
  /// **'Profil'**
  String get profile;

  /// No description provided for @guest.
  ///
  /// In uz, this message translates to:
  /// **'Mehmon'**
  String get guest;

  /// No description provided for @guestHint.
  ///
  /// In uz, this message translates to:
  /// **'Buyurtmalarni kuzatish uchun tizimga kiring'**
  String get guestHint;

  /// No description provided for @login.
  ///
  /// In uz, this message translates to:
  /// **'Kirish'**
  String get login;

  /// No description provided for @logout.
  ///
  /// In uz, this message translates to:
  /// **'Chiqish'**
  String get logout;

  /// No description provided for @logoutConfirm.
  ///
  /// In uz, this message translates to:
  /// **'Hisobdan chiqilsinmi?'**
  String get logoutConfirm;

  /// No description provided for @loginTitle.
  ///
  /// In uz, this message translates to:
  /// **'Telefon raqam orqali kirish'**
  String get loginTitle;

  /// No description provided for @loginSubtitle.
  ///
  /// In uz, this message translates to:
  /// **'Raqamingizga SMS-kod yuboramiz'**
  String get loginSubtitle;

  /// No description provided for @sendCode.
  ///
  /// In uz, this message translates to:
  /// **'Kod olish'**
  String get sendCode;

  /// No description provided for @smsCode.
  ///
  /// In uz, this message translates to:
  /// **'SMS-kod'**
  String get smsCode;

  /// No description provided for @codeSentTo.
  ///
  /// In uz, this message translates to:
  /// **'Kod {phone} raqamiga yuborildi'**
  String codeSentTo(String phone);

  /// No description provided for @demoCodeHint.
  ///
  /// In uz, this message translates to:
  /// **'Demo: istalgan 4 xonali kod, masalan 1234'**
  String get demoCodeHint;

  /// No description provided for @verify.
  ///
  /// In uz, this message translates to:
  /// **'Tasdiqlash'**
  String get verify;

  /// No description provided for @changePhone.
  ///
  /// In uz, this message translates to:
  /// **'Raqamni o‘zgartirish'**
  String get changePhone;

  /// No description provided for @invalidCode.
  ///
  /// In uz, this message translates to:
  /// **'Kod noto‘g‘ri'**
  String get invalidCode;

  /// No description provided for @editName.
  ///
  /// In uz, this message translates to:
  /// **'Ismni o‘zgartirish'**
  String get editName;

  /// No description provided for @save.
  ///
  /// In uz, this message translates to:
  /// **'Saqlash'**
  String get save;

  /// No description provided for @language.
  ///
  /// In uz, this message translates to:
  /// **'Til'**
  String get language;

  /// No description provided for @theme.
  ///
  /// In uz, this message translates to:
  /// **'Mavzu'**
  String get theme;

  /// No description provided for @themeSystem.
  ///
  /// In uz, this message translates to:
  /// **'Telefon sozlamasiga ko‘ra'**
  String get themeSystem;

  /// No description provided for @aboutStore.
  ///
  /// In uz, this message translates to:
  /// **'Do‘kon haqida'**
  String get aboutStore;

  /// No description provided for @contacts.
  ///
  /// In uz, this message translates to:
  /// **'Aloqa'**
  String get contacts;

  /// No description provided for @storeAddress.
  ///
  /// In uz, this message translates to:
  /// **'Toshkent sh., Chilonzor tumani, Bunyodkor ko‘chasi, 12'**
  String get storeAddress;

  /// No description provided for @workingHours.
  ///
  /// In uz, this message translates to:
  /// **'Har kuni 9:00 – 19:00'**
  String get workingHours;

  /// No description provided for @aboutText.
  ///
  /// In uz, this message translates to:
  /// **'Shveyniy.uz (TikuvMart) — Toshkentdagi tikuv mashinalari, overloklar, kashta mashinalari va ehtiyot qismlar do‘koni. Uyda tikadiganlar, tikuv sexlari va kichik fabrikalar uchun: rasmiy kafolat, bepul sozlash va O‘zbekiston bo‘ylab yetkazib berish.'**
  String get aboutText;

  /// No description provided for @appVersion.
  ///
  /// In uz, this message translates to:
  /// **'Versiya {version} (demo)'**
  String appVersion(String version);

  /// No description provided for @error.
  ///
  /// In uz, this message translates to:
  /// **'Xatolik yuz berdi'**
  String get error;

  /// No description provided for @retry.
  ///
  /// In uz, this message translates to:
  /// **'Qayta urinish'**
  String get retry;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['ru', 'uz'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'ru':
      return AppLocalizationsRu();
    case 'uz':
      return AppLocalizationsUz();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
