import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/storage/preferences.dart';
import '../../../core/utils/currency_scope.dart';
import '../../../data/repositories/repository_providers.dart';

export '../../../core/utils/currency_scope.dart' show AppCurrency;

/// Foydalanuvchi tanlagan valyuta, qurilmada eslab qolinadi (saytdagi kabi standart — so'm).
class CurrencyNotifier extends Notifier<AppCurrency> {
  @override
  AppCurrency build() {
    final saved = ref.watch(sharedPreferencesProvider).getString(PrefKeys.currency);
    return saved == AppCurrency.usd.name ? AppCurrency.usd : AppCurrency.uzs;
  }

  Future<void> setCurrency(AppCurrency currency) async {
    state = currency;
    await ref.read(sharedPreferencesProvider).setString(PrefKeys.currency, currency.name);
  }
}

final currencyProvider = NotifierProvider<CurrencyNotifier, AppCurrency>(CurrencyNotifier.new);

/// Dollar kursi (1 $ = N so'm). Admin kursni bermagan bo'lsa null — almashtirgich yashiriladi.
final usdRateProvider = FutureProvider<int?>((ref) async {
  final rate = await ref.watch(productRepositoryProvider).getUsdRate();
  return (rate != null && rate > 0) ? rate : null;
});
