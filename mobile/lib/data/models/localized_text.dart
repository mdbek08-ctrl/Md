import 'package:flutter/widgets.dart';

/// Ikki tilda saqlanadigan matn (o'zbek lotin / rus).
/// API ham shu ko'rinishda qaytaradi deb faraz qilamiz: {"uz": "...", "ru": "..."}.
@immutable
class LocalizedText {
  const LocalizedText({required this.uz, required this.ru});

  /// Ikkala tilda bir xil bo'lgan matn (masalan, model nomi yoki raqam).
  const LocalizedText.same(String value) : uz = value, ru = value;

  final String uz;
  final String ru;

  String of(Locale locale) => locale.languageCode == 'ru' ? ru : uz;

  String get all => '$uz $ru';

  factory LocalizedText.fromJson(Object? json) {
    if (json is String) return LocalizedText.same(json);
    final map = (json as Map?)?.cast<String, dynamic>() ?? const {};
    final uz = (map['uz'] ?? map['ru'] ?? '') as String;
    return LocalizedText(uz: uz, ru: (map['ru'] ?? uz) as String);
  }

  Map<String, dynamic> toJson() => {'uz': uz, 'ru': ru};

  @override
  bool operator ==(Object other) => other is LocalizedText && other.uz == uz && other.ru == ru;

  @override
  int get hashCode => Object.hash(uz, ru);
}
