import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../data/models/product.dart';
import '../../../data/repositories/repository_providers.dart';

final productByIdProvider = FutureProvider.family<Product?, String>(
  (ref, id) => ref.watch(productRepositoryProvider).getProductById(id),
);

final similarProductsProvider = FutureProvider.family<List<Product>, String>((ref, id) async {
  final product = await ref.watch(productByIdProvider(id).future);
  if (product == null) return const [];
  return ref.watch(productRepositoryProvider).getSimilar(product);
});
