import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/storage/preferences.dart';

const supportedAppLocales = [Locale('uz'), Locale('ru')];

/// Ilova tili. Standart — o'zbek; tanlov qurilmada eslab qolinadi.
class LocaleNotifier extends Notifier<Locale> {
  @override
  Locale build() {
    final code = ref.watch(sharedPreferencesProvider).getString(PrefKeys.locale);
    return supportedAppLocales.firstWhere(
      (l) => l.languageCode == code,
      orElse: () => supportedAppLocales.first,
    );
  }

  Future<void> setLocale(Locale locale) async {
    state = locale;
    await ref.read(sharedPreferencesProvider).setString(PrefKeys.locale, locale.languageCode);
  }
}

final localeProvider = NotifierProvider<LocaleNotifier, Locale>(LocaleNotifier.new);
