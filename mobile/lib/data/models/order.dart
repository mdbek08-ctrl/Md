import 'package:flutter/foundation.dart';

import 'localized_text.dart';

enum DeliveryMethod { courier, pickup, regions }

/// To'lov faqat qabul qilganda: naqd yoki karta (Uzcard / Humo).
enum PaymentMethod { cash, card }

enum OrderStatus { created, confirmed, delivering, completed, cancelled }

T _enumByName<T extends Enum>(List<T> values, Object? name, T fallback) =>
    values.firstWhere((e) => e.name == name, orElse: () => fallback);

@immutable
class OrderItem {
  const OrderItem({
    required this.productId,
    required this.name,
    required this.image,
    required this.price,
    required this.quantity,
  });

  final String productId;

  /// Buyurtma paytidagi nom va narx saqlanadi (keyin narx o'zgarsa ham tarix to'g'ri qoladi).
  final LocalizedText name;
  final String image;
  final int price;
  final int quantity;

  int get total => price * quantity;

  factory OrderItem.fromJson(Map<String, dynamic> json) => OrderItem(
        productId: json['productId'] as String,
        name: LocalizedText.fromJson(json['name']),
        image: json['image'] as String? ?? '',
        price: json['price'] as int,
        quantity: json['quantity'] as int,
      );

  Map<String, dynamic> toJson() => {
        'productId': productId,
        'name': name.toJson(),
        'image': image,
        'price': price,
        'quantity': quantity,
      };
}

/// Checkout ekranidan repository'ga yuboriladigan ma'lumot.
@immutable
class OrderDraft {
  const OrderDraft({
    required this.items,
    required this.customerName,
    required this.phone,
    required this.delivery,
    required this.address,
    required this.payment,
    this.comment = '',
  });

  final List<OrderItem> items;
  final String customerName;
  final String phone;
  final DeliveryMethod delivery;
  final String address;
  final PaymentMethod payment;
  final String comment;

  int get subtotal => items.fold(0, (sum, e) => sum + e.total);
}

@immutable
class Order {
  const Order({
    required this.id,
    required this.number,
    required this.createdAt,
    required this.items,
    required this.customerName,
    required this.phone,
    required this.delivery,
    required this.address,
    required this.payment,
    required this.comment,
    required this.subtotal,
    required this.deliveryFee,
    required this.status,
  });

  final String id;
  final String number;
  final DateTime createdAt;
  final List<OrderItem> items;
  final String customerName;
  final String phone;
  final DeliveryMethod delivery;
  final String address;
  final PaymentMethod payment;
  final String comment;
  final int subtotal;
  final int deliveryFee;
  final OrderStatus status;

  int get total => subtotal + deliveryFee;
  int get itemsCount => items.fold(0, (sum, e) => sum + e.quantity);

  factory Order.fromJson(Map<String, dynamic> json) => Order(
        id: json['id'] as String,
        number: json['number'] as String,
        createdAt: DateTime.parse(json['createdAt'] as String),
        items: (json['items'] as List).map((e) => OrderItem.fromJson((e as Map).cast<String, dynamic>())).toList(),
        customerName: json['customerName'] as String? ?? '',
        phone: json['phone'] as String? ?? '',
        delivery: _enumByName(DeliveryMethod.values, json['delivery'], DeliveryMethod.courier),
        address: json['address'] as String? ?? '',
        payment: _enumByName(PaymentMethod.values, json['payment'], PaymentMethod.cash),
        comment: json['comment'] as String? ?? '',
        subtotal: json['subtotal'] as int,
        deliveryFee: json['deliveryFee'] as int? ?? 0,
        status: _enumByName(OrderStatus.values, json['status'], OrderStatus.created),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'number': number,
        'createdAt': createdAt.toIso8601String(),
        'items': items.map((e) => e.toJson()).toList(),
        'customerName': customerName,
        'phone': phone,
        'delivery': delivery.name,
        'address': address,
        'payment': payment.name,
        'comment': comment,
        'subtotal': subtotal,
        'deliveryFee': deliveryFee,
        'status': status.name,
      };
}

/// Yetkazish narxi qoidalari (demo). Haqiqiy API'da server hisoblaydi.
abstract final class DeliveryPricing {
  static const freeCourierFrom = 1000000;
  static const courierFee = 30000;
  static const regionsFee = 50000;

  static int feeFor(DeliveryMethod method, int subtotal) => switch (method) {
        DeliveryMethod.courier => subtotal >= freeCourierFrom ? 0 : courierFee,
        DeliveryMethod.pickup => 0,
        DeliveryMethod.regions => regionsFee,
      };
}
