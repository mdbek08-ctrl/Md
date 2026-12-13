import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/router/routes.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/context_ext.dart';
import '../../../../core/widgets/app_image.dart';
import '../../../../core/widgets/price_view.dart';
import '../../../../data/models/product.dart';
import '../../../cart/providers/cart_provider.dart';
import 'favorite_button.dart';
import 'product_badges.dart';

class ProductCard extends ConsumerWidget {
  const ProductCard({super.key, required this.product});

  final Product product;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final inCart = ref.watch(cartProvider.select((lines) => lines.any((l) => l.productId == product.id)));

    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Routes.product(product.id)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AspectRatio(
              aspectRatio: 1.05,
              child: Stack(
                children: [
                  Positioned.fill(
                    child: Container(
                      color: context.isDark ? AppColors.darkSurfaceHigh : const Color(0xFFF8F8FA),
                      padding: const EdgeInsets.all(12),
                      child: AppImage(product.mainImage),
                    ),
                  ),
                  Positioned(left: 8, top: 8, child: ProductBadges(product: product)),
                  Positioned(right: 4, top: 4, child: FavoriteButton(productId: product.id, small: true)),
                ],
              ),
            ),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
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
                    Row(
                      children: [
                        const Icon(Icons.star_rounded, size: 16, color: AppColors.warning),
                        const SizedBox(width: 2),
                        Text(product.rating.toStringAsFixed(1), style: context.text.labelMedium),
                        const SizedBox(width: 4),
                        Flexible(
                          child: Text(
                            '· ${product.brand}',
                            overflow: TextOverflow.ellipsis,
                            style: context.text.labelMedium?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.55)),
                          ),
                        ),
                      ],
                    ),
                    const Spacer(),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Expanded(child: PriceView(price: product.price, oldPrice: product.oldPrice)),
                        const SizedBox(width: 6),
                        _CartButton(product: product, inCart: inCart),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CartButton extends ConsumerWidget {
  const _CartButton({required this.product, required this.inCart});

  final Product product;
  final bool inCart;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final enabled = product.inStock;
    return Material(
      color: !enabled
          ? context.colors.surfaceContainerHighest
          : inCart
              ? AppColors.success
              : AppColors.red,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: !enabled
            ? null
            : () {
                if (inCart) {
                  context.go(Routes.cart);
                } else {
                  ref.read(cartProvider.notifier).add(product.id);
                  context.showSnack(context.l10n.addedToCart);
                }
              },
        child: SizedBox(
          width: 38,
          height: 38,
          child: Icon(
            inCart ? Icons.shopping_cart_checkout_rounded : Icons.add_shopping_cart_rounded,
            size: 20,
            color: enabled ? Colors.white : context.colors.outline,
          ),
        ),
      ),
    );
  }
}
