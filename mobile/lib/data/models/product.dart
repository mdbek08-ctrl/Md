import 'package:flutter/foundation.dart';

import 'localized_text.dart';

@immutable
class ProductSpec {
  const ProductSpec(this.name, this.value);

  final LocalizedText name;
  final LocalizedText value;

  factory ProductSpec.fromJson(Map<String, dynamic> json) =>
      ProductSpec(LocalizedText.fromJson(json['name']), LocalizedText.fromJson(json['value']));

  Map<String, dynamic> toJson() => {'name': name.toJson(), 'value': value.toJson()};
}

@immutable
class Product {
  const Product({
    required this.id,
    required this.sku,
    required this.categoryId,
    required this.brand,
    required this.name,
    required this.description,
    required this.specs,
    required this.price,
    this.oldPrice,
    required this.stock,
    required this.images,
    this.isNew = false,
    this.isHit = false,
    this.rating = 0,
    this.reviewsCount = 0,
    this.popularity = 0,
  });

  final String id;
  final String sku;
  final String categoryId;
  final String brand;
  final LocalizedText name;
  final LocalizedText description;
  final List<ProductSpec> specs;

  /// Narx so'mda (butun son).
  final int price;
  final int? oldPrice;
  final int stock;

  /// Asset yo'llari yoki URL'lar.
  final List<String> images;
  final bool isNew;
  final bool isHit;
  final double rating;
  final int reviewsCount;

  /// Saralash uchun (ko'rishlar/sotuvlar soni).
  final int popularity;

  bool get inStock => stock > 0;
  bool get hasDiscount => oldPrice != null && oldPrice! > price;
  int get discountPercent => hasDiscount ? (((oldPrice! - price) / oldPrice!) * 100).round() : 0;
  String get mainImage => images.isNotEmpty ? images.first : '';

  factory Product.fromJson(Map<String, dynamic> json) => Product(
        id: json['id'].toString(),
        sku: json['sku'] as String? ?? '',
        categoryId: json['categoryId'].toString(),
        brand: json['brand'] as String? ?? '',
        name: LocalizedText.fromJson(json['name']),
        description: LocalizedText.fromJson(json['description']),
        specs: ((json['specs'] as List?) ?? const [])
            .map((e) => ProductSpec.fromJson((e as Map).cast<String, dynamic>()))
            .toList(),
        price: json['price'] as int,
        oldPrice: json['oldPrice'] as int?,
        stock: json['stock'] as int? ?? 0,
        images: ((json['images'] as List?) ?? const []).cast<String>(),
        isNew: json['isNew'] as bool? ?? false,
        isHit: json['isHit'] as bool? ?? false,
        rating: (json['rating'] as num?)?.toDouble() ?? 0,
        reviewsCount: json['reviewsCount'] as int? ?? 0,
        popularity: json['popularity'] as int? ?? 0,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'sku': sku,
        'categoryId': categoryId,
        'brand': brand,
        'name': name.toJson(),
        'description': description.toJson(),
        'specs': specs.map((e) => e.toJson()).toList(),
        'price': price,
        'oldPrice': oldPrice,
        'stock': stock,
        'images': images,
        'isNew': isNew,
        'isHit': isHit,
        'rating': rating,
        'reviewsCount': reviewsCount,
        'popularity': popularity,
      };
}
