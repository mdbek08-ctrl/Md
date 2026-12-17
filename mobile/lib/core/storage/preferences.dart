import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// main() da SharedPreferences.getInstance() natijasi bilan override qilinadi.
final sharedPreferencesProvider = Provider<SharedPreferences>(
  (ref) => throw UnimplementedError('sharedPreferencesProvider main() da override qilinishi kerak'),
);

/// Qurilmada saqlanadigan kalitlar.
abstract final class PrefKeys {
  static const locale = 'locale';
  static const currency = 'currency';
  static const cart = 'cart_v1';
  static const favorites = 'favorites_v1';
}
