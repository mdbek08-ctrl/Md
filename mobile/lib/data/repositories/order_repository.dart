import '../models/order.dart';

abstract interface class OrderRepository {
  /// Buyurtma yaratadi va serverdan qaytgan (raqam berilgan) buyurtmani qaytaradi.
  Future<Order> placeOrder(OrderDraft draft);

  /// Foydalanuvchining buyurtmalar tarixi (yangilari birinchi).
  Future<List<Order>> getOrders();

  Future<Order?> getOrderById(String id);
}
