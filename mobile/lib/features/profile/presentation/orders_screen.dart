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

class OrdersScreen extends ConsumerWidget {
  const OrdersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final orders = ref.watch(ordersProvider);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.myOrders)),
      body: orders.when(
        loading: () => const LoadingView(),
        error: (_, _) => ErrorView(onRetry: () => ref.invalidate(ordersProvider)),
        data: (list) => list.isEmpty
            ? EmptyState(
                icon: Icons.receipt_long_outlined,
                title: l10n.ordersEmpty,
                action: FilledButton(onPressed: () => context.go(Routes.catalog), child: Text(l10n.goShopping)),
              )
            : RefreshIndicator(
                color: AppColors.red,
                onRefresh: () => ref.refresh(ordersProvider.future),
                child: ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: list.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (_, i) => _OrderCard(order: list[i]),
                ),
              ),
      ),
    );
  }
}

class _OrderCard extends StatelessWidget {
  const _OrderCard({required this.order});

  final Order order;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Routes.order(order.id)),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(l10n.orderNumber(order.number),
                        style: context.text.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                  ),
                  OrderStatusChip(status: order.status),
                ],
              ),
              const SizedBox(height: 4),
              Text(formatDate(order.createdAt),
                  style: context.text.labelMedium?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.6))),
              const SizedBox(height: 12),
              SizedBox(
                height: 52,
                child: Row(
                  children: [
                    for (final item in order.items.take(4))
                      Container(
                        width: 52,
                        margin: const EdgeInsets.only(right: 8),
                        padding: const EdgeInsets.all(6),
                        decoration: BoxDecoration(
                          color: context.isDark ? AppColors.darkSurfaceHigh : const Color(0xFFF8F8FA),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: AppImage(item.image),
                      ),
                    if (order.items.length > 4)
                      Text('+${order.items.length - 4}', style: context.text.titleSmall),
                    const Spacer(),
                    Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(l10n.itemsCount(order.itemsCount), style: context.text.labelMedium),
                        Text(context.priceUzs(order.total),
                            style: context.text.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class OrderStatusChip extends StatelessWidget {
  const OrderStatusChip({super.key, required this.status});

  final OrderStatus status;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(
          color: status.color.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Text(
          status.label(context.l10n),
          style: context.text.labelMedium?.copyWith(color: status.color, fontWeight: FontWeight.w800),
        ),
      );
}
