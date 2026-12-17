import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/order_labels.dart';
import '../../../core/widgets/app_image.dart';
import '../../../core/widgets/state_views.dart';
import '../../../data/models/order.dart';
import '../providers/orders_provider.dart';
import 'orders_screen.dart';

class OrderDetailScreen extends ConsumerWidget {
  const OrderDetailScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final order = ref.watch(orderByIdProvider(orderId));
    return Scaffold(
      appBar: AppBar(title: Text(order.value != null ? context.l10n.orderNumber(order.value!.number) : '')),
      body: order.when(
        loading: () => const LoadingView(),
        error: (_, _) => ErrorView(onRetry: () => ref.invalidate(orderByIdProvider(orderId))),
        data: (o) => o == null
            ? EmptyState(icon: Icons.receipt_long_outlined, title: context.l10n.nothingFound)
            : _OrderDetails(order: o),
      ),
    );
  }
}

class _OrderDetails extends StatelessWidget {
  const _OrderDetails({required this.order});

  final Order order;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final muted = context.colors.onSurface.withValues(alpha: 0.6);

    Widget row(String label, String value, {bool bold = false}) => Padding(
          padding: const EdgeInsets.symmetric(vertical: 5),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(child: Text(label, style: context.text.bodyMedium?.copyWith(color: bold ? null : muted))),
              const SizedBox(width: 12),
              Flexible(
                child: Text(
                  value,
                  textAlign: TextAlign.end,
                  style: (bold ? context.text.titleMedium : context.text.bodyMedium)?.copyWith(fontWeight: FontWeight.w700),
                ),
              ),
            ],
          ),
        );

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                Row(
                  children: [
                    Expanded(child: Text(formatDate(order.createdAt), style: context.text.bodyMedium)),
                    OrderStatusChip(status: order.status),
                  ],
                ),
                const Divider(height: 24),
                row(l10n.name, order.customerName),
                row(l10n.phone, formatPhone(order.phone)),
                row(l10n.deliveryMethod, order.delivery.label(l10n)),
                if (order.address.isNotEmpty) row(l10n.address, order.address),
                row(l10n.paymentMethod, order.payment.label(l10n)),
                if (order.comment.isNotEmpty) row(l10n.comment, order.comment),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
                child: Text(l10n.orderItems, style: context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
              ),
              for (final item in order.items)
                ListTile(
                  onTap: () => context.push(Routes.product(item.productId)),
                  leading: Container(
                    width: 48,
                    height: 48,
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(
                      color: context.isDark ? AppColors.darkSurfaceHigh : const Color(0xFFF8F8FA),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: AppImage(item.image),
                  ),
                  title: Text(context.tr(item.name), maxLines: 2, overflow: TextOverflow.ellipsis),
                  subtitle: Text('${item.quantity} × ${context.priceUzs(item.price)}'),
                  trailing: Text(context.priceUzs(item.total), style: const TextStyle(fontWeight: FontWeight.w800)),
                ),
              const SizedBox(height: 8),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                row(l10n.subtotal, context.priceUzs(order.subtotal)),
                row(l10n.delivery, order.deliveryFee == 0 ? l10n.free : context.priceUzs(order.deliveryFee)),
                const Divider(height: 20),
                row(l10n.total, context.priceUzs(order.total), bold: true),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
