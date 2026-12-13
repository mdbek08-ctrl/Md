import 'package:flutter/foundation.dart';

import 'localized_text.dart';

@immutable
class PromoBanner {
  const PromoBanner({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.buttonText,
    required this.image,
    required this.background,
    this.categoryId,
  });

  final String id;
  final LocalizedText title;
  final LocalizedText subtitle;
  final LocalizedText buttonText;
  final String image;
  final int background;

  /// Bosilganda ochiladigan kategoriya (null bo'lsa — butun katalog).
  final String? categoryId;

  factory PromoBanner.fromJson(Map<String, dynamic> json) => PromoBanner(
        id: json['id'].toString(),
        title: LocalizedText.fromJson(json['title']),
        subtitle: LocalizedText.fromJson(json['subtitle']),
        buttonText: LocalizedText.fromJson(json['buttonText']),
        image: json['image'] as String,
        background: json['background'] as int,
        categoryId: json['categoryId'] as String?,
      );
}
