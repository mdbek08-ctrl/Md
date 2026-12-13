import 'package:flutter/foundation.dart';

import 'product.dart';

/// Savatdagi qator — qurilmada faqat mahsulot ID va soni saqlanadi,
/// narx va nom har doim repository'dan yangilanadi.
@immutable
class CartLine {
  const CartLine({required this.productId, required this.quantity});

  final String productId;
  final int quantity;

  CartLine copyWith({int? quantity}) => CartLine(productId: productId, quantity: quantity ?? this.quantity);

  factory CartLine.fromJson(Map<String, dynamic> json) =>
      CartLine(productId: json['productId'] as String, quantity: json['quantity'] as int);

  Map<String, dynamic> toJson() => {'productId': productId, 'quantity': quantity};
}

/// Savat qatori + mahsulotning to'liq ma'lumoti (ekranda ko'rsatish uchun).
@immutable
class CartEntry {
  const CartEntry(this.product, this.quantity);

  final Product product;
  final int quantity;

  int get total => product.price * quantity;
}
