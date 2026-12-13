import 'package:flutter/foundation.dart';

import 'localized_text.dart';

@immutable
class Category {
  const Category({
    required this.id,
    required this.name,
    required this.image,
    required this.tint,
  });

  final String id;
  final LocalizedText name;

  /// Asset yo'li ("assets/...") yoki URL ("https://...").
  final String image;

  /// Kartochka fon rangi (ARGB).
  final int tint;

  factory Category.fromJson(Map<String, dynamic> json) => Category(
        id: json['id'].toString(),
        name: LocalizedText.fromJson(json['name']),
        image: json['image'] as String,
        tint: (json['tint'] as int?) ?? 0xFFF3F4F6,
      );

  Map<String, dynamic> toJson() => {'id': id, 'name': name.toJson(), 'image': image, 'tint': tint};
}
