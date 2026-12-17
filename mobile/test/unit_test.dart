import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:shveyniy_app/core/storage/preferences.dart';
import 'package:shveyniy_app/core/utils/formatters.dart';
import 'package:shveyniy_app/core/utils/translit.dart';
import 'package:shveyniy_app/data/models/order.dart';
import 'package:shveyniy_app/data/models/product_query.dart';
import 'package:shveyniy_app/data/repositories/mock_product_repository.dart';
import 'package:shveyniy_app/features/cart/providers/cart_provider.dart';
import 'package:shveyniy_app/features/favorites/providers/favorites_provider.dart';

Future<ProviderContainer> _container([Map<String, Object> initial = const {}]) async {
  SharedPreferences.setMockInitialValues(initial);
  final prefs = await SharedPreferences.getInstance();
  final container = ProviderContainer(overrides: [sharedPreferencesProvider.overrideWithValue(prefs)]);
  addTearDown(container.dispose);
  return container;
}

void main() {
  group('formatters', () {
    test('narx uch xonadan guruhlanadi', () {
      expect(groupDigits(2190000), '2 190 000');
      expect(groupDigits(990), '990');
      expect(groupDigits(1000), '1 000');
    });

    test('dollar ko‘rinishi saytdagi qoida bilan bir xil', () {
      expect(formatUsd(2190000, 12800), '\$171');
      expect(formatUsd(35000, 12800), '\$2.73');
      expect(formatUsd(98000000, 12800), '\$7\u00A0656');
    });

    test('telefon', () {
      expect(formatPhone('998901234567'), '+998 90 123 45 67');
      expect(isValidUzPhone('+998 90 123 45 67'), isTrue);
      expect(isValidUzPhone('90 123 45 67'), isTrue);
      expect(isValidUzPhone('12345'), isFalse);
    });
  });

  group('qidiruv', () {
    test('kirill va lotin bir xil normallashadi', () {
      expect(normalizeForSearch('Жуки'), normalizeForSearch('Juki'));
      expect(normalizeForSearch('оверлок'), normalizeForSearch('overlok'));
      expect(normalizeForSearch('шпулька'), contains(normalizeForSearch('shpulka')));
      expect(normalizeForSearch('to‘g‘ri'), 'togri');
    });

    test('repository kirillcha so‘rov bilan topadi', () async {
      final repo = MockProductRepository(latency: Duration.zero);
      final results = await repo.getProducts(const ProductQuery(search: 'жуки'));
      expect(results, isNotEmpty);
      expect(results.every((p) => p.brand == 'Juki' || p.name.all.contains('Juki')), isTrue);
    });

    test('filtr va saralash', () async {
      final repo = MockProductRepository(latency: Duration.zero);
      final list = await repo.getProducts(
        const ProductQuery(categoryId: 'maishiy', onlyDiscount: true, sort: ProductSort.priceAsc),
      );
      expect(list, isNotEmpty);
      expect(list.every((p) => p.categoryId == 'maishiy' && p.hasDiscount), isTrue);
      for (var i = 1; i < list.length; i++) {
        expect(list[i - 1].price <= list[i].price, isTrue);
      }
    });
  });

  group('savat', () {
    test('qo‘shish, soni, o‘chirish va saqlanish', () async {
      final c = await _container();
      final cart = c.read(cartProvider.notifier);
      cart.add('p1');
      cart.add('p1');
      cart.add('p2', quantity: 3);
      expect(c.read(cartCountProvider), 5);

      cart.setQuantity('p1', 0);
      expect(c.read(cartProvider).map((l) => l.productId), ['p2']);

      final prefs = c.read(sharedPreferencesProvider);
      expect(prefs.getString(PrefKeys.cart), contains('p2'));
    });

    test('qurilmadan tiklanadi', () async {
      final c = await _container({PrefKeys.cart: '[{"productId":"p3","quantity":2}]'});
      expect(c.read(cartCountProvider), 2);
    });
  });

  test('sevimlilar toggle', () async {
    final c = await _container();
    c.read(favoritesProvider.notifier).toggle('p5');
    expect(c.read(isFavoriteProvider('p5')), isTrue);
    c.read(favoritesProvider.notifier).toggle('p5');
    expect(c.read(isFavoriteProvider('p5')), isFalse);
  });

  test('yetkazish narxi', () {
    expect(DeliveryPricing.feeFor(DeliveryMethod.courier, 500000), DeliveryPricing.courierFee);
    expect(DeliveryPricing.feeFor(DeliveryMethod.courier, 1500000), 0);
    expect(DeliveryPricing.feeFor(DeliveryMethod.pickup, 100), 0);
  });
}
