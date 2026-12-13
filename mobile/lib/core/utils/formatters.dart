import 'package:flutter/widgets.dart';

import '../../l10n/app_localizations.dart';

/// Raqamni uch xonadan guruhlaydi: 2190000 -> "2 190 000".
/// Bo'luvchi sifatida bo'linmaydigan bo'shliq ishlatiladi — narx qatorda uzilmaydi.
String groupDigits(int value) {
  final negative = value < 0;
  final digits = value.abs().toString();
  final buf = StringBuffer();
  for (var i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 == 0) buf.write(' ');
    buf.write(digits[i]);
  }
  return negative ? '-$buf' : buf.toString();
}

/// "2 190 000 so‘m" / "2 190 000 сум".
String formatPrice(BuildContext context, int amount) =>
    '${groupDigits(amount)} ${AppLocalizations.of(context).currency}';

/// Telefon raqamini "+998 90 123 45 67" ko'rinishiga keltiradi.
String formatPhone(String raw) {
  final d = raw.replaceAll(RegExp(r'\D'), '');
  if (d.length != 12 || !d.startsWith('998')) return raw;
  return '+${d.substring(0, 3)} ${d.substring(3, 5)} ${d.substring(5, 8)} ${d.substring(8, 10)} ${d.substring(10)}';
}

/// Faqat raqamlar, "998" bilan boshlanadigan 12 xonali ko'rinishga keltiradi.
String normalizePhone(String raw) {
  var d = raw.replaceAll(RegExp(r'\D'), '');
  if (d.length == 9) d = '998$d';
  return d;
}

bool isValidUzPhone(String raw) => RegExp(r'^998\d{9}$').hasMatch(normalizePhone(raw));

String formatDate(DateTime dt) {
  String two(int v) => v.toString().padLeft(2, '0');
  return '${two(dt.day)}.${two(dt.month)}.${dt.year}, ${two(dt.hour)}:${two(dt.minute)}';
}
