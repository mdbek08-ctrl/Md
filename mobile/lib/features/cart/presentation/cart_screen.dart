import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/widgets/app_image.dart';
import '../../../core/widgets/quantity_stepper.dart';
import '../../../core/widgets/state_views.dart';
import '../../../data/models/cart_line.dart';
import '../../../data/models/order.dart';
import '../../settings/presentation/currency_switch.dart';
import '../providers/cart_provider.dart';

class CartScreen extends ConsumerWidget {
  const CartScreen({super.key});

  Future<void> _confirmClear(BuildContext context, WidgetRef ref) async {
    final l10n = context.l10n;
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l10n.clearCart),
        content: Text(l10n.clearCartConfirm),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(l10n.cancel)),
          TextButton(onPressed: () => Navigator.pop(ctx, true), child: Text(l10n.yes)),
        ],
      ),
    );
    if (ok == true) ref.read(cartProvider.notifier).clear();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final lines = ref.watch(cartProvider);
    final entries = ref.watch(cartEntriesProvider);

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.navCart),
        actions: [
          if (lines.isNotEmpty)
            IconButton(
              tooltip: l10n.clearCart,
              onPressed: () => _confirmClear(context, ref),
              icon: const Icon(Icons.delete_sweep_outlined),
            ),
          const SizedBox(width: 4),
        ],
      ),
      body: lines.isEmpty
          ? EmptyState(
              icon: Icons.shopping_cart_outlined,
              title: l10n.cartEmpty,
              subtitle: l10n.cartEmptyHint,
              action: FilledButton(onPressed: () => context.go(Routes.catalog), child: Text(l10n.goShopping)),
            )
          : entries.when(
              // Soni o'zgarganda eski ro'yxat ko'rinib turadi — miltillamaydi.
              skipLoadingOnReload: true,
              loading: () => const LoadingView(),
              error: (_, _) => ErrorView(onRetry: () => ref.invalidate(cartEntriesProvider)),
              data: (list) => ListView.separated(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                itemCount: list.length,
                separatorBuilder: (_, _) => const SizedBox(height: 10),
                itemBuilder: (_, i) => _CartItemTile(entry: list[i]),
              ),
            ),
      bottomNavigationBar: lines.isEmpty ? null : const _CartSummary(),
    );
  }
}

class _CartItemTile extends ConsumerWidget {
  const _CartItemTile({required this.entry});

  final CartEntry entry;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final product = entry.product;
    final cart = ref.read(cartProvider.notifier);

    return Dismissible(
      key: ValueKey(product.id),
      direction: DismissDirection.endToStart,
      onDismissed: (_) => cart.remove(product.id),
      background: Container(
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 24),
        decoration: BoxDecoration(color: AppColors.red, borderRadius: BorderRadius.circular(16)),
        child: const Icon(Icons.delete_outline_rounded, color: Colors.white),
      ),
      child: Card(
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => context.push(Routes.product(product.id)),
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 84,
                  height: 84,
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: context.isDark ? AppColors.darkSurfaceHigh : const Color(0xFFF8F8FA),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: AppImage(product.mainImage),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        context.tr(product.name),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: context.text.bodyMedium?.copyWith(fontWeight: FontWeight.w600, height: 1.25),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        context.price(product.price),
                        style: context.text.bodySmall?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.6)),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          QuantityStepper(
                            compact: true,
                            quantity: entry.quantity,
                            max: product.stock.clamp(1, CartNotifier.maxQuantity),
                            onChanged: (q) => cart.setQuantity(product.id, q),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: FittedBox(
                              fit: BoxFit.scaleDown,
                              alignment: Alignment.centerRight,
                              child: Text(
                                context.price(entry.total),
                                style: context.text.titleSmall?.copyWith(fontWeight: FontWeight.w800),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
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

class _CartSummary extends ConsumerWidget {
  const _CartSummary();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final subtotal = ref.watch(cartSubtotalProvider);
    final count = ref.watch(cartCountProvider);
    final toFree = subtotal == null ? 0 : DeliveryPricing.freeCourierFrom - subtotal;

    return Material(
      color: context.colors.surface,
      elevation: 8,
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (toFree > 0) ...[
                ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(
                    value: (subtotal ?? 0) / DeliveryPricing.freeCourierFrom,
                    minHeight: 6,
                    color: AppColors.red,
                    backgroundColor: context.colors.surfaceContainerHighest,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  l10n.deliveryCourierHint,
                  style: context.text.labelMedium?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.6)),
                ),
                const SizedBox(height: 10),
              ],
              Row(
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(l10n.itemsCount(count), style: context.text.labelMedium),
                      Text(
                        subtotal == null ? '…' : context.price(subtotal),
                        style: context.text.titleLarge?.copyWith(fontWeight: FontWeight.w800),
                      ),
                    ],
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: FilledButton(
                      onPressed: subtotal == null ? null : () => context.push(Routes.checkout),
                      child: Text(l10n.checkout),
                    ),
                  ),
                ],
              ),
              if (subtotal != null) UzsPaymentNote(totalUzs: subtotal),
            ],
          ),
        ),
      ),
    );
  }
}
