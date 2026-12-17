import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../profile/providers/orders_provider.dart';

class OrderSuccessScreen extends ConsumerWidget {
  const OrderSuccessScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final order = ref.watch(orderByIdProvider(orderId)).value;

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) context.go(Routes.home);
      },
      child: Scaffold(
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              children: [
                const Spacer(),
                TweenAnimationBuilder<double>(
                  tween: Tween(begin: 0.4, end: 1),
                  duration: const Duration(milliseconds: 600),
                  curve: Curves.elasticOut,
                  builder: (_, scale, child) => Transform.scale(scale: scale, child: child),
                  child: Container(
                    width: 120,
                    height: 120,
                    decoration: BoxDecoration(
                      color: AppColors.success.withValues(alpha: 0.12),
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.check_circle_rounded, color: AppColors.success, size: 80),
                  ),
                ),
                const SizedBox(height: 24),
                Text(
                  l10n.orderPlaced,
                  textAlign: TextAlign.center,
                  style: context.text.headlineSmall?.copyWith(fontWeight: FontWeight.w800),
                ),
                if (order != null) ...[
                  const SizedBox(height: 8),
                  Text(
                    l10n.orderNumber(order.number),
                    style: context.text.titleMedium?.copyWith(color: AppColors.red, fontWeight: FontWeight.w800),
                  ),
                  const SizedBox(height: 4),
                  Text('${l10n.total}: ${context.priceUzs(order.total)}', style: context.text.titleSmall),
                ],
                const SizedBox(height: 12),
                Text(
                  l10n.orderPlacedHint,
                  textAlign: TextAlign.center,
                  style: context.text.bodyMedium?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.65)),
                ),
                const Spacer(),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(onPressed: () => context.go(Routes.home), child: Text(l10n.backToHome)),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton(
                    onPressed: () {
                      context.go(Routes.profile);
                      context.push(Routes.orders);
                    },
                    child: Text(l10n.viewOrders),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
