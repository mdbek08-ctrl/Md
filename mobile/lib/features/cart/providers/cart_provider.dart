import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/storage/preferences.dart';
import '../../../data/models/cart_line.dart';
import '../../../data/repositories/repository_providers.dart';

/// Savat: ID + soni, qurilmada saqlanadi.
class CartNotifier extends Notifier<List<CartLine>> {
  static const maxQuantity = 99;

  @override
  List<CartLine> build() {
    final raw = ref.watch(sharedPreferencesProvider).getString(PrefKeys.cart);
    if (raw == null) return const [];
    try {
      return (jsonDecode(raw) as List)
          .map((e) => CartLine.fromJson((e as Map).cast<String, dynamic>()))
          .toList();
    } catch (_) {
      return const [];
    }
  }

  void _save(List<CartLine> lines) {
    state = List.unmodifiable(lines);
    ref
        .read(sharedPreferencesProvider)
        .setString(PrefKeys.cart, jsonEncode(lines.map((e) => e.toJson()).toList()));
  }

  int quantityOf(String productId) =>
      state.where((l) => l.productId == productId).map((l) => l.quantity).firstOrNull ?? 0;

  void add(String productId, {int quantity = 1}) {
    final current = quantityOf(productId);
    setQuantity(productId, current + quantity);
  }

  void setQuantity(String productId, int quantity) {
    final q = quantity.clamp(0, maxQuantity);
    final lines = [...state];
    final index = lines.indexWhere((l) => l.productId == productId);
    if (q == 0) {
      if (index >= 0) lines.removeAt(index);
    } else if (index >= 0) {
      lines[index] = lines[index].copyWith(quantity: q);
    } else {
      lines.add(CartLine(productId: productId, quantity: q));
    }
    _save(lines);
  }

  void remove(String productId) => setQuantity(productId, 0);

  void clear() => _save(const []);
}

final cartProvider = NotifierProvider<CartNotifier, List<CartLine>>(CartNotifier.new);

/// Pastki menyudagi belgi uchun: savatdagi umumiy dona soni.
final cartCountProvider = Provider<int>(
  (ref) => ref.watch(cartProvider).fold(0, (sum, l) => sum + l.quantity),
);

/// Savat qatorlari mahsulot ma'lumotlari bilan (narx, nom, rasm).
final cartEntriesProvider = FutureProvider<List<CartEntry>>((ref) async {
  final lines = ref.watch(cartProvider);
  if (lines.isEmpty) return const [];
  final products = await ref
      .watch(productRepositoryProvider)
      .getProductsByIds(lines.map((l) => l.productId).toList());
  final byId = {for (final p in products) p.id: p};
  return [
    for (final l in lines)
      if (byId[l.productId] case final p?) CartEntry(p, l.quantity),
  ];
});

final cartSubtotalProvider = Provider<int?>((ref) {
  final entries = ref.watch(cartEntriesProvider).value;
  return entries?.fold<int>(0, (sum, e) => sum + e.total);
});
