import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../data/models/category.dart';
import '../../../data/models/product.dart';
import '../../../data/models/product_query.dart';
import '../../../data/repositories/repository_providers.dart';

final categoriesProvider = FutureProvider<List<Category>>(
  (ref) => ref.watch(productRepositoryProvider).getCategories(),
);

final categoryByIdProvider = Provider.family<Category?, String>((ref, id) {
  final list = ref.watch(categoriesProvider).value ?? const <Category>[];
  return list.where((c) => c.id == id).firstOrNull;
});

final brandsForCategoryProvider = FutureProvider.family<List<String>, String?>(
  (ref, categoryId) => ref.watch(productRepositoryProvider).getBrands(categoryId: categoryId),
);

final productsProvider = FutureProvider.family<List<Product>, ProductQuery>(
  (ref, query) => ref.watch(productRepositoryProvider).getProducts(query),
);

final popularSearchesProvider = FutureProvider<List<String>>(
  (ref) => ref.watch(productRepositoryProvider).getPopularSearches(),
);
