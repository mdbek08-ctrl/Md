import '../models/category.dart';
import '../models/product.dart';
import '../models/product_query.dart';
import '../models/promo_banner.dart';

/// Mahsulotlar manbai. Hozir [MockProductRepository], keyin ApiProductRepository
/// (masalan, dio + REST) shu interfeysni amalga oshiradi — UI o'zgarmaydi.
abstract interface class ProductRepository {
  Future<List<Category>> getCategories();

  Future<List<PromoBanner>> getBanners();

  Future<List<String>> getBrands({String? categoryId});

  Future<List<Product>> getProducts(ProductQuery query);

  Future<Product?> getProductById(String id);

  Future<List<Product>> getProductsByIds(List<String> ids);

  Future<List<Product>> getPopular({int limit = 10});

  Future<List<Product>> getNewArrivals({int limit = 10});

  Future<List<Product>> getDiscounted({int limit = 10});

  Future<List<Product>> getSimilar(Product product, {int limit = 8});

  Future<List<String>> getPopularSearches();

  /// Dollar kursi: 1 $ necha so'm. Saytda admin sozlamalarda belgilaydi (`usd_rate`).
  /// null yoki 0 — kurs berilmagan, ilova narxlarni faqat so'mda ko'rsatadi.
  Future<int?> getUsdRate();
}
