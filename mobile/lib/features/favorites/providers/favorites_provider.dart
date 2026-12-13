import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/storage/preferences.dart';
import '../../../data/models/product.dart';
import '../../../data/repositories/repository_providers.dart';

/// Sevimli mahsulotlar ID'lari (qo'shilish tartibida), qurilmada saqlanadi.
class FavoritesNotifier extends Notifier<List<String>> {
  @override
  List<String> build() =>
      ref.watch(sharedPreferencesProvider).getStringList(PrefKeys.favorites) ?? const [];

  bool isFavorite(String id) => state.contains(id);

  void toggle(String id) {
    final next = state.contains(id) ? state.where((e) => e != id).toList() : [id, ...state];
    state = List.unmodifiable(next);
    ref.read(sharedPreferencesProvider).setStringList(PrefKeys.favorites, next);
  }
}

final favoritesProvider = NotifierProvider<FavoritesNotifier, List<String>>(FavoritesNotifier.new);

final isFavoriteProvider = Provider.family<bool, String>(
  (ref, id) => ref.watch(favoritesProvider).contains(id),
);

final favoriteProductsProvider = FutureProvider<List<Product>>((ref) async {
  final ids = ref.watch(favoritesProvider);
  if (ids.isEmpty) return const [];
  return ref.watch(productRepositoryProvider).getProductsByIds(ids);
});
