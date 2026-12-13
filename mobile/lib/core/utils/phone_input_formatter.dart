import 'package:flutter/services.dart';

/// "+998" dan keyingi 9 raqamni "90 123 45 67" ko'rinishida kiritish.
class UzPhoneInputFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    var digits = newValue.text.replaceAll(RegExp(r'\D'), '');
    if (digits.length > 9 && digits.startsWith('998')) digits = digits.substring(3);
    if (digits.length > 9) digits = digits.substring(0, 9);

    final buf = StringBuffer();
    for (var i = 0; i < digits.length; i++) {
      if (i == 2 || i == 5 || i == 7) buf.write(' ');
      buf.write(digits[i]);
    }
    final text = buf.toString();
    return TextEditingValue(text: text, selection: TextSelection.collapsed(offset: text.length));
  }
}

/// Formatlangan maydondan "998XXXXXXXXX" ni oladi.
String phoneFromField(String text) => '998${text.replaceAll(RegExp(r'\D'), '')}';

/// "998901234567" -> "90 123 45 67" (maydonga oldindan to'ldirish uchun).
String phoneToField(String phone) {
  final d = phone.replaceAll(RegExp(r'\D'), '');
  final local = d.startsWith('998') ? d.substring(3) : d;
  return UzPhoneInputFormatter()
      .formatEditUpdate(TextEditingValue.empty, TextEditingValue(text: local))
      .text;
}
