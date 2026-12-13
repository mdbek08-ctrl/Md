/// Barcha yo'llar bir joyda — ekranlar matnli yo'l yozmaydi.
abstract final class Routes {
  static const home = '/home';
  static const catalog = '/catalog';
  static const cart = '/cart';
  static const favorites = '/favorites';
  static const profile = '/profile';

  static const search = '/search';
  static const checkout = '/checkout';
  static const login = '/login';
  static const orders = '/orders';
  static const about = '/about';

  static String product(String id) => '/product/$id';
  static String order(String id) => '/orders/$id';
  static String orderSuccess(String id) => '/order-success/$id';

  /// Mahsulotlar ro'yxati. [categoryId] = 'all' — barcha mahsulotlar.
  /// [preset]: popular | new | discount — bosh sahifadagi "Barchasi" tugmalari uchun.
  static String products(String categoryId, {String? preset, String? brand}) {
    final params = <String, String>{'preset': ?preset, 'brand': ?brand};
    final query = params.isEmpty ? '' : '?${Uri(queryParameters: params).query}';
    return '$catalog/$categoryId$query';
  }
}
