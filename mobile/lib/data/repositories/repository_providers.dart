import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/storage/preferences.dart';
import 'auth_repository.dart';
import 'mock_auth_repository.dart';
import 'mock_order_repository.dart';
import 'mock_product_repository.dart';
import 'order_repository.dart';
import 'product_repository.dart';

// ---------------------------------------------------------------------------
// Repository'lar shu yerda ulanadi. Haqiqiy API'ga o'tish uchun faqat shu
// uchta provider'dagi Mock* klasslarni Api* klasslarga almashtirish yetarli:
//
//   final productRepositoryProvider = Provider<ProductRepository>(
//     (ref) => ApiProductRepository(ref.watch(apiClientProvider)),
//   );
// ---------------------------------------------------------------------------

final productRepositoryProvider = Provider<ProductRepository>(
  (ref) => MockProductRepository(),
);

final orderRepositoryProvider = Provider<OrderRepository>(
  (ref) => MockOrderRepository(ref.watch(sharedPreferencesProvider)),
);

final authRepositoryProvider = Provider<AuthRepository>(
  (ref) => MockAuthRepository(ref.watch(sharedPreferencesProvider)),
);
