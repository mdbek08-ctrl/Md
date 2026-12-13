import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../data/models/order.dart';
import '../../../data/repositories/repository_providers.dart';
import '../../cart/providers/cart_provider.dart';
import '../../profile/providers/orders_provider.dart';

/// Buyurtma yuborish holati: idle (null) / loading / natija.
class CheckoutNotifier extends AsyncNotifier<Order?> {
  @override
  Future<Order?> build() async => null;

  Future<Order?> submit(OrderDraft draft) async {
    state = const AsyncLoading();
    final result = await AsyncValue.guard(() => ref.read(orderRepositoryProvider).placeOrder(draft));
    state = result;
    if (result case AsyncData(:final value)) {
      ref.read(cartProvider.notifier).clear();
      ref.invalidate(ordersProvider);
      return value;
    }
    return null;
  }
}

final checkoutProvider = AsyncNotifierProvider<CheckoutNotifier, Order?>(CheckoutNotifier.new);
