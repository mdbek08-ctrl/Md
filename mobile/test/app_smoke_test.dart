import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:shveyniy_app/app.dart';
import 'package:shveyniy_app/core/storage/preferences.dart';

Future<void> _pumpApp(WidgetTester tester, {Map<String, Object> prefs = const {}}) async {
  // Uzun ekran: bosh sahifaning barcha bo'limlari bir vaqtda quriladi.
  tester.view.physicalSize = const Size(430 * 3, 2400 * 3);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);
  SharedPreferences.setMockInitialValues(prefs);
  final instance = await SharedPreferences.getInstance();
  await tester.pumpWidget(
    ProviderScope(
      overrides: [sharedPreferencesProvider.overrideWithValue(instance)],
      child: const ShveyniyApp(),
    ),
  );
  // Mock repository kechikishi (350 ms) tugashini kutamiz.
  await tester.pump(const Duration(seconds: 1));
  await tester.pump(const Duration(seconds: 1));
}

/// Mock kechikishlari va sahifa animatsiyalari tugashi uchun bir necha kadr.
Future<void> _settle(WidgetTester tester) async {
  for (var i = 0; i < 12; i++) {
    await tester.pump(const Duration(milliseconds: 250));
  }
}

void main() {
  // Testda shrift tarmoqdan yuklanmaydi.
  setUpAll(() => GoogleFonts.config.allowRuntimeFetching = false);

  testWidgets('bosh sahifa o‘zbek tilida ochiladi, pastki menyu 5 ta', (tester) async {
    await _pumpApp(tester);
    expect(find.text('Bosh sahifa'), findsOneWidget);
    expect(find.text('Katalog'), findsOneWidget);
    expect(find.text('Savat'), findsOneWidget);
    expect(find.text('Sevimlilar'), findsOneWidget);
    expect(find.text('Profil'), findsOneWidget);
    expect(find.text('Ommabop'), findsOneWidget);
    expect(find.textContaining('so‘m'), findsWidgets);
  });

  testWidgets('saqlangan rus tili tiklanadi', (tester) async {
    await _pumpApp(tester, prefs: {PrefKeys.locale: 'ru'});
    expect(find.text('Главная'), findsOneWidget);
    expect(find.textContaining('сум'), findsWidgets);
  });

  testWidgets('savat belgisi soni ko‘rsatadi', (tester) async {
    await _pumpApp(tester, prefs: {PrefKeys.cart: '[{"productId":"p1","quantity":3}]'});
    expect(find.descendant(of: find.byType(NavigationBar), matching: find.text('3')), findsOneWidget);
  });

  testWidgets('to‘liq oqim: savat -> rasmiylashtirish -> buyurtma tarixi', (tester) async {
    await _pumpApp(tester, prefs: {PrefKeys.cart: '[{"productId":"p1","quantity":1}]'});

    await tester.tap(find.text('Savat'));
    await _settle(tester);
    await tester.tap(find.text('Rasmiylashtirish'));
    await _settle(tester);

    await tester.enterText(find.widgetWithText(TextFormField, 'Ismingiz'), 'Dilnoza');
    await tester.enterText(find.widgetWithText(TextFormField, 'Telefon raqam'), '901234567');
    await tester.enterText(find.widgetWithText(TextFormField, 'Manzil'), 'Chilonzor, 9-kvartal, 12-uy');
    await tester.tap(find.text('Buyurtma berish'));
    await _settle(tester);

    expect(find.text('Buyurtma qabul qilindi!'), findsOneWidget);
    expect(find.textContaining('Buyurtma № SH-'), findsOneWidget);

    // Savat tozalangan, buyurtma tarixda saqlangan.
    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getString(PrefKeys.cart), '[]');
    expect(prefs.getString('orders_v1'), contains('Dilnoza'));
  });

  testWidgets('valyuta: dollar tanlansa narxlar dollarda, to‘lov so‘mda ko‘rsatiladi', (tester) async {
    await _pumpApp(tester, prefs: {PrefKeys.cart: '[{"productId":"p1","quantity":1}]'});
    expect(find.textContaining('\$'), findsNothing);

    // Bosh sahifadagi tezkor tugma: so‘m -> $
    await tester.tap(find.widgetWithText(OutlinedButton, 'so‘m'));
    await _settle(tester);
    // Organ ignalari: 35 000 so‘m / 12 800 = $2.73 (ommabop ro‘yxatda ko‘rinadi)
    expect(find.text('\$2.73'), findsWidgets);

    // Savatda: dollardagi jami va so‘mda to‘lanadigan summa
    await tester.tap(find.text('Savat'));
    await _settle(tester);
    expect(find.text('To‘lanadi (so‘mda)'), findsOneWidget);
    expect(find.text('2\u00A0190\u00A0000\u00A0so‘m'), findsOneWidget);

    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getString(PrefKeys.currency), 'usd');
  });
}
