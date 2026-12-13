import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../data/models/product.dart';
import '../../../data/models/promo_banner.dart';
import '../../../data/repositories/repository_providers.dart';

final bannersProvider = FutureProvider<List<PromoBanner>>(
  (ref) => ref.watch(productRepositoryProvider).getBanners(),
);

final popularProductsProvider = FutureProvider<List<Product>>(
  (ref) => ref.watch(productRepositoryProvider).getPopular(),
);

final newProductsProvider = FutureProvider<List<Product>>(
  (ref) => ref.watch(productRepositoryProvider).getNewArrivals(),
);

final discountedProductsProvider = FutureProvider<List<Product>>(
  (ref) => ref.watch(productRepositoryProvider).getDiscounted(),
);

final allBrandsProvider = FutureProvider<List<String>>(
  (ref) => ref.watch(productRepositoryProvider).getBrands(),
);
