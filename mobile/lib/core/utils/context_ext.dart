import 'package:material_ui/material_ui.dart';

import '../../data/models/localized_text.dart';
import '../../l10n/app_localizations.dart';
import 'currency_scope.dart';
import 'formatters.dart';

extension BuildContextX on BuildContext {
  AppLocalizations get l10n => AppLocalizations.of(this);
  ThemeData get theme => Theme.of(this);
  ColorScheme get colors => Theme.of(this).colorScheme;
  TextTheme get text => Theme.of(this).textTheme;
  bool get isDark => Theme.of(this).brightness == Brightness.dark;
  Locale get locale => Localizations.localeOf(this);

  /// Ikki tilli matnni joriy tilda qaytaradi.
  String tr(LocalizedText text) => text.of(locale);

  /// Tanlangan valyutada (so'm yoki dollar).
  String price(int amount) => formatPrice(this, amount);

  /// Har doim so'mda: to'lanadigan summa, buyurtmalar tarixi.
  String priceUzs(int amount) => formatPriceUzs(this, amount);

  /// Narxlar hozir dollarda ko'rsatilyaptimi.
  bool get showsUsd => CurrencyScope.maybeOf(this)?.showUsd ?? false;

  /// Dollar kursi (berilgan bo'lsa).
  int? get usdRate => CurrencyScope.maybeOf(this)?.usdRate;

  void showSnack(String message, {SnackBarAction? action}) {
    ScaffoldMessenger.of(this)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message), action: action, duration: const Duration(seconds: 2)));
  }
}
