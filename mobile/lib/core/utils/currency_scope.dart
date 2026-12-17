import 'package:flutter/widgets.dart';

/// Narxlar qaysi valyutada ko'rsatiladi. To'lov har doim so'mda olinadi.
enum AppCurrency { uzs, usd }

/// Tanlangan valyuta va dollar kursini ekranlarga yetkazadi.
/// `context.price(...)` shu yerdan o'qiydi, shuning uchun valyuta o'zgarganda
/// barcha narxlar avtomatik qayta chiziladi.
class CurrencyScope extends InheritedWidget {
  const CurrencyScope({super.key, required this.currency, required this.usdRate, required super.child});

  final AppCurrency currency;

  /// 1 $ necha so'm (admin sozlamalaridan). null — kurs berilmagan, faqat so'm.
  final int? usdRate;

  bool get showUsd => currency == AppCurrency.usd && (usdRate ?? 0) > 0;

  static CurrencyScope? maybeOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<CurrencyScope>();

  @override
  bool updateShouldNotify(CurrencyScope oldWidget) =>
      oldWidget.currency != currency || oldWidget.usdRate != usdRate;
}
