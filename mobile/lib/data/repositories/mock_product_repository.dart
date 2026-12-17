import '../../core/utils/translit.dart';
import '../mock/mock_data.dart';
import '../models/category.dart';
import '../models/product.dart';
import '../models/product_query.dart';
import '../models/promo_banner.dart';
import 'product_repository.dart';

/// Serversiz demo: ma'lumotlar xotiradan, tarmoq kechikishi taqlid qilinadi.
class MockProductRepository implements ProductRepository {
  MockProductRepository({this.latency = const Duration(milliseconds: 350)});

  final Duration latency;

  Future<T> _delay<T>(T Function() compute) => Future.delayed(latency, compute);

  @override
  Future<List<Category>> getCategories() => _delay(() => mockCategories);

  @override
  Future<List<PromoBanner>> getBanners() => _delay(() => mockBanners);

  @override
  Future<List<String>> getBrands({String? categoryId}) => _delay(() {
        final brands = mockProducts
            .where((p) => categoryId == null || p.categoryId == categoryId)
            .map((p) => p.brand)
            .toSet()
            .toList()
          ..sort();
        return brands;
      });

  @override
  Future<List<Product>> getProducts(ProductQuery query) => _delay(() {
        final search = normalizeForSearch(query.search ?? '');
        final words = search.isEmpty ? const <String>[] : search.split(' ');

        final result = mockProducts.where((p) {
          if (query.categoryId != null && p.categoryId != query.categoryId) return false;
          if (query.brands.isNotEmpty && !query.brands.contains(p.brand)) return false;
          if (query.minPrice != null && p.price < query.minPrice!) return false;
          if (query.maxPrice != null && p.price > query.maxPrice!) return false;
          if (query.onlyDiscount && !p.hasDiscount) return false;
          if (query.onlyInStock && !p.inStock) return false;
          if (query.onlyNew && !p.isNew) return false;
          if (words.isNotEmpty) {
            final haystack = normalizeForSearch('${p.name.all} ${p.brand} ${p.sku} ${_categoryName(p.categoryId)}');
            if (!words.every(haystack.contains)) return false;
          }
          return true;
        }).toList();

        switch (query.sort) {
          case ProductSort.popular:
            result.sort((a, b) => b.popularity.compareTo(a.popularity));
          case ProductSort.priceAsc:
            result.sort((a, b) => a.price.compareTo(b.price));
          case ProductSort.priceDesc:
            result.sort((a, b) => b.price.compareTo(a.price));
          case ProductSort.newest:
            result.sort((a, b) => (b.isNew ? 1 : 0).compareTo(a.isNew ? 1 : 0));
          case ProductSort.rating:
            result.sort((a, b) => b.rating.compareTo(a.rating));
        }
        return result;
      });

  String _categoryName(String id) =>
      mockCategories.where((c) => c.id == id).map((c) => c.name.all).firstOrNull ?? '';

  @override
  Future<Product?> getProductById(String id) =>
      _delay(() => mockProducts.where((p) => p.id == id).firstOrNull);

  @override
  Future<List<Product>> getProductsByIds(List<String> ids) => _delay(() {
        final byId = {for (final p in mockProducts) p.id: p};
        return [for (final id in ids) ?byId[id]];
      });

  @override
  Future<List<Product>> getPopular({int limit = 10}) => _delay(() {
        final list = [...mockProducts]..sort((a, b) => b.popularity.compareTo(a.popularity));
        return list.take(limit).toList();
      });

  @override
  Future<List<Product>> getNewArrivals({int limit = 10}) =>
      _delay(() => mockProducts.where((p) => p.isNew).take(limit).toList());

  @override
  Future<List<Product>> getDiscounted({int limit = 10}) => _delay(() {
        final list = mockProducts.where((p) => p.hasDiscount).toList()
          ..sort((a, b) => b.discountPercent.compareTo(a.discountPercent));
        return list.take(limit).toList();
      });

  @override
  Future<List<Product>> getSimilar(Product product, {int limit = 8}) => _delay(() {
        final sameCategory = mockProducts.where((p) => p.id != product.id && p.categoryId == product.categoryId);
        final sameBrand = mockProducts.where(
            (p) => p.id != product.id && p.categoryId != product.categoryId && p.brand == product.brand);
        return [...sameCategory, ...sameBrand].take(limit).toList();
      });

  @override
  Future<List<String>> getPopularSearches() => _delay(() => mockPopularSearches);

  @override
  Future<int?> getUsdRate() => _delay(() => mockUsdRate);
}
