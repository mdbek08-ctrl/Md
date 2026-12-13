import 'dart:convert';
import 'dart:math';

import 'package:shared_preferences/shared_preferences.dart';

import '../models/order.dart';
import 'order_repository.dart';

/// Buyurtmalarni qurilmada (shared_preferences) saqlaydi.
class MockOrderRepository implements OrderRepository {
  MockOrderRepository(this._prefs);

  static const _key = 'orders_v1';
  final SharedPreferences _prefs;

  List<Order> _read() {
    final raw = _prefs.getString(_key);
    if (raw == null) return [];
    try {
      return (jsonDecode(raw) as List)
          .map((e) => Order.fromJson((e as Map).cast<String, dynamic>()))
          .toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> _write(List<Order> orders) =>
      _prefs.setString(_key, jsonEncode(orders.map((e) => e.toJson()).toList()));

  @override
  Future<Order> placeOrder(OrderDraft draft) async {
    await Future<void>.delayed(const Duration(milliseconds: 900));
    final now = DateTime.now();
    final order = Order(
      id: now.microsecondsSinceEpoch.toString(),
      number: 'SH-${100000 + Random().nextInt(899999)}',
      createdAt: now,
      items: draft.items,
      customerName: draft.customerName,
      phone: draft.phone,
      delivery: draft.delivery,
      address: draft.address,
      payment: draft.payment,
      comment: draft.comment,
      subtotal: draft.subtotal,
      deliveryFee: DeliveryPricing.feeFor(draft.delivery, draft.subtotal),
      status: OrderStatus.created,
    );
    await _write([order, ..._read()]);
    return order;
  }

  @override
  Future<List<Order>> getOrders() async {
    await Future<void>.delayed(const Duration(milliseconds: 250));
    return _read()..sort((a, b) => b.createdAt.compareTo(a.createdAt));
  }

  @override
  Future<Order?> getOrderById(String id) async =>
      _read().where((o) => o.id == id).firstOrNull;
}
