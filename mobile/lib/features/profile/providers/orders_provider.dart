import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../data/models/order.dart';
import '../../../data/repositories/repository_providers.dart';

final ordersProvider = FutureProvider<List<Order>>(
  (ref) => ref.watch(orderRepositoryProvider).getOrders(),
);

final orderByIdProvider = FutureProvider.family<Order?, String>(
  (ref, id) => ref.watch(orderRepositoryProvider).getOrderById(id),
);
