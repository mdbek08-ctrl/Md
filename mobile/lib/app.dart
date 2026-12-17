import 'package:material_ui/material_ui.dart';
import 'package:cupertino_ui/cupertino_ui.dart' show GlobalCupertinoLocalizations;
import 'package:flutter_localizations/flutter_localizations.dart' show GlobalWidgetsLocalizations;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/router/app_router.dart';
import 'core/theme/app_theme.dart';
import 'core/utils/currency_scope.dart';
import 'features/settings/providers/currency_provider.dart';
import 'features/settings/providers/locale_provider.dart';
import 'l10n/app_localizations.dart';

class ShveyniyApp extends ConsumerWidget {
  const ShveyniyApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: 'Shveyniy.uz',
      debugShowCheckedModeBanner: false,
      routerConfig: ref.watch(routerProvider),
      theme: AppTheme.light(),
      darkTheme: AppTheme.dark(),
      themeMode: ThemeMode.system,
      locale: ref.watch(localeProvider),
      // Valyuta va kurs barcha ekranlarga shu yerdan tarqaladi.
      builder: (context, child) => CurrencyScope(
        currency: ref.watch(currencyProvider),
        usdRate: ref.watch(usdRateProvider).value,
        child: child ?? const SizedBox.shrink(),
      ),
      supportedLocales: AppLocalizations.supportedLocales,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
    );
  }
}
