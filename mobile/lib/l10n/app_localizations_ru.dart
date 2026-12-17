// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Russian (`ru`).
class AppLocalizationsRu extends AppLocalizations {
  AppLocalizationsRu([String locale = 'ru']) : super(locale);

  @override
  String get appTitle => 'Shveyniy.uz';

  @override
  String get navHome => 'Главная';

  @override
  String get navCatalog => 'Каталог';

  @override
  String get navCart => 'Корзина';

  @override
  String get navFavorites => 'Избранное';

  @override
  String get navProfile => 'Профиль';

  @override
  String get currency => 'сум';

  @override
  String get currencyLabel => 'Валюта';

  @override
  String get currencySum => 'Сум';

  @override
  String get toPayUzs => 'К оплате (в сумах)';

  @override
  String curNote(String rate) {
    return 'Оплата принимается в сумах. Цены в долларах ориентировочные: 1 \$ = $rate сум';
  }

  @override
  String curToastUsd(String rate) {
    return 'Цены в долларах · 1 \$ = $rate сум';
  }

  @override
  String get curToastUzs => 'Цены в сумах';

  @override
  String get searchHint => 'Поиск машин, оверлоков, игл…';

  @override
  String get categories => 'Категории';

  @override
  String get popular => 'Популярное';

  @override
  String get newArrivals => 'Новинки';

  @override
  String get discounts => 'Скидки';

  @override
  String get brands => 'Бренды';

  @override
  String get seeAll => 'Все';

  @override
  String get allProducts => 'Все товары';

  @override
  String get benefitWarranty => 'Официальная гарантия';

  @override
  String get benefitDelivery => 'Доставка по Ташкенту';

  @override
  String get benefitTest => 'Проверка в магазине';

  @override
  String get addToCart => 'В корзину';

  @override
  String get inCart => 'В корзине';

  @override
  String get goToCart => 'Перейти в корзину';

  @override
  String get addedToCart => 'Добавлено в корзину';

  @override
  String get outOfStock => 'Нет в наличии';

  @override
  String inStock(int count) {
    return 'В наличии: $count шт';
  }

  @override
  String fewLeft(int count) {
    return 'Осталось мало: $count шт';
  }

  @override
  String get specs => 'Характеристики';

  @override
  String get description => 'Описание';

  @override
  String get similar => 'Похожие товары';

  @override
  String reviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count отзывов',
      few: '$count отзыва',
      one: '$count отзыв',
      zero: 'нет отзывов',
    );
    return '$_temp0';
  }

  @override
  String sku(String sku) {
    return 'Артикул: $sku';
  }

  @override
  String get badgeNew => 'Новинка';

  @override
  String get badgeHit => 'Хит';

  @override
  String get brand => 'Бренд';

  @override
  String get cartEmpty => 'Корзина пуста';

  @override
  String get cartEmptyHint => 'Выберите нужные товары в каталоге';

  @override
  String get goShopping => 'Начать покупки';

  @override
  String get subtotal => 'Товары';

  @override
  String get delivery => 'Доставка';

  @override
  String get total => 'Итого';

  @override
  String itemsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товаров',
      few: '$count товара',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String get checkout => 'Оформить';

  @override
  String get clearCart => 'Очистить корзину';

  @override
  String get clearCartConfirm => 'Удалить все товары из корзины?';

  @override
  String get cancel => 'Отмена';

  @override
  String get yes => 'Да';

  @override
  String get remove => 'Удалить';

  @override
  String get free => 'Бесплатно';

  @override
  String get favoritesEmpty => 'В избранном пока пусто';

  @override
  String get favoritesEmptyHint =>
      'Нажмите ♥ на товаре, чтобы сохранить его здесь';

  @override
  String get sort => 'Сортировка';

  @override
  String get sortPopular => 'Популярные';

  @override
  String get sortPriceAsc => 'Сначала дешёвые';

  @override
  String get sortPriceDesc => 'Сначала дорогие';

  @override
  String get sortNew => 'Новинки';

  @override
  String get sortRating => 'По рейтингу';

  @override
  String get filter => 'Фильтр';

  @override
  String get price => 'Цена';

  @override
  String get priceFrom => 'от';

  @override
  String get priceTo => 'до';

  @override
  String get onlyDiscount => 'Только со скидкой';

  @override
  String get onlyInStock => 'Только в наличии';

  @override
  String get apply => 'Применить';

  @override
  String get reset => 'Сбросить';

  @override
  String get nothingFound => 'Ничего не найдено';

  @override
  String get nothingFoundHint => 'Попробуйте изменить запрос';

  @override
  String get searchRecent => 'Часто ищут';

  @override
  String productsFound(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товаров',
      few: '$count товара',
      one: '$count товар',
      zero: 'Не найдено',
    );
    return '$_temp0';
  }

  @override
  String get checkoutTitle => 'Оформление заказа';

  @override
  String get contactInfo => 'Контактные данные';

  @override
  String get name => 'Ваше имя';

  @override
  String get phone => 'Номер телефона';

  @override
  String get deliveryMethod => 'Способ доставки';

  @override
  String get deliveryCourier => 'Курьером по Ташкенту';

  @override
  String get deliveryCourierHint => 'Бесплатно при заказе от 1 000 000 сум';

  @override
  String get deliveryPickup => 'Самовывоз из магазина';

  @override
  String get deliveryPickupHint => 'Ташкент, Чиланзарский район, ул. Бунёдкор';

  @override
  String get deliveryRegions => 'Отправка в регионы';

  @override
  String get deliveryRegionsHint => '1–3 дня, почтой';

  @override
  String get address => 'Адрес';

  @override
  String get addressHint => 'Район, улица, дом, квартира';

  @override
  String get paymentMethod => 'Способ оплаты';

  @override
  String get paymentCash => 'Наличными при получении';

  @override
  String get paymentCard => 'Картой Uzcard / Humo при получении';

  @override
  String get comment => 'Комментарий (необязательно)';

  @override
  String get placeOrder => 'Оформить заказ';

  @override
  String get fieldRequired => 'Обязательное поле';

  @override
  String get invalidPhone => 'Неверный номер телефона';

  @override
  String get orderPlaced => 'Заказ принят!';

  @override
  String get orderPlacedHint =>
      'Наш менеджер скоро свяжется с вами для подтверждения заказа.';

  @override
  String orderNumber(String number) {
    return 'Заказ № $number';
  }

  @override
  String get backToHome => 'На главную';

  @override
  String get viewOrders => 'Мои заказы';

  @override
  String get myOrders => 'Мои заказы';

  @override
  String get ordersEmpty => 'Заказов пока нет';

  @override
  String get statusNew => 'Новый';

  @override
  String get statusConfirmed => 'Подтверждён';

  @override
  String get statusDelivering => 'В пути';

  @override
  String get statusCompleted => 'Доставлен';

  @override
  String get statusCancelled => 'Отменён';

  @override
  String get orderItems => 'Товары';

  @override
  String get orderDate => 'Дата';

  @override
  String get profile => 'Профиль';

  @override
  String get guest => 'Гость';

  @override
  String get guestHint => 'Войдите, чтобы отслеживать заказы';

  @override
  String get login => 'Войти';

  @override
  String get logout => 'Выйти';

  @override
  String get logoutConfirm => 'Выйти из аккаунта?';

  @override
  String get loginTitle => 'Вход по номеру телефона';

  @override
  String get loginSubtitle => 'Мы отправим SMS-код на ваш номер';

  @override
  String get sendCode => 'Получить код';

  @override
  String get smsCode => 'SMS-код';

  @override
  String codeSentTo(String phone) {
    return 'Код отправлен на номер $phone';
  }

  @override
  String get demoCodeHint => 'Демо: любой 4-значный код, например 1234';

  @override
  String get verify => 'Подтвердить';

  @override
  String get changePhone => 'Изменить номер';

  @override
  String get invalidCode => 'Неверный код';

  @override
  String get editName => 'Изменить имя';

  @override
  String get save => 'Сохранить';

  @override
  String get language => 'Язык';

  @override
  String get theme => 'Тема';

  @override
  String get themeSystem => 'Как в настройках телефона';

  @override
  String get aboutStore => 'О магазине';

  @override
  String get contacts => 'Контакты';

  @override
  String get storeAddress => 'г. Ташкент, Чиланзарский район, ул. Бунёдкор, 12';

  @override
  String get workingHours => 'Ежедневно 9:00 – 19:00';

  @override
  String get aboutText =>
      'Shveyniy.uz (TikuvMart) — магазин швейных машин, оверлоков, вышивальных машин и запчастей в Ташкенте. Для домашних швей, швейных цехов и небольших фабрик: официальная гарантия, бесплатная настройка и доставка по всему Узбекистану.';

  @override
  String appVersion(String version) {
    return 'Версия $version (демо)';
  }

  @override
  String get error => 'Произошла ошибка';

  @override
  String get retry => 'Повторить';
}
