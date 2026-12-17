import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/widgets/app_image.dart';
import '../../../core/widgets/price_view.dart';
import '../../../core/widgets/quantity_stepper.dart';
import '../../../core/widgets/section_header.dart';
import '../../../core/widgets/state_views.dart';
import '../../../data/models/product.dart';
import '../../cart/providers/cart_provider.dart';
import '../providers/product_providers.dart';
import 'widgets/favorite_button.dart';
import 'widgets/product_badges.dart';
import 'widgets/product_lists.dart';

class ProductDetailScreen extends ConsumerWidget {
  const ProductDetailScreen({super.key, required this.productId});

  final String productId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final product = ref.watch(productByIdProvider(productId));
    return product.when(
      loading: () => Scaffold(appBar: AppBar(), body: const LoadingView()),
      error: (_, _) => Scaffold(
        appBar: AppBar(),
        body: ErrorView(onRetry: () => ref.invalidate(productByIdProvider(productId))),
      ),
      data: (p) => p == null
          ? Scaffold(
              appBar: AppBar(),
              body: EmptyState(icon: Icons.inventory_2_outlined, title: context.l10n.nothingFound),
            )
          : _ProductView(product: p),
    );
  }
}

class _ProductView extends ConsumerWidget {
  const _ProductView({required this.product});

  final Product product;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final muted = context.colors.onSurface.withValues(alpha: 0.6);

    return Scaffold(
      appBar: AppBar(
        actions: [
          FavoriteButton(productId: product.id),
          const SizedBox(width: 8),
        ],
      ),
      bottomNavigationBar: _BuyBar(product: product),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 24),
        children: [
          _Gallery(product: product),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(product.brand,
                            style: context.text.labelLarge?.copyWith(color: AppColors.red, fontWeight: FontWeight.w800)),
                        const Spacer(),
                        Text(l10n.sku(product.sku), style: context.text.labelMedium?.copyWith(color: muted)),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      context.tr(product.name),
                      style: context.text.titleLarge?.copyWith(fontWeight: FontWeight.w800, height: 1.25),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.star_rounded, color: AppColors.warning, size: 20),
                        const SizedBox(width: 4),
                        Text(product.rating.toStringAsFixed(1),
                            style: context.text.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                        const SizedBox(width: 8),
                        Text(l10n.reviews(product.reviewsCount), style: context.text.bodyMedium?.copyWith(color: muted)),
                      ],
                    ),
                    const SizedBox(height: 16),
                    PriceView(price: product.price, oldPrice: product.oldPrice, large: true),
                    if (context.showsUsd)
                      Text('≈ ${context.priceUzs(product.price)}', style: context.text.bodyMedium?.copyWith(color: muted)),
                    const SizedBox(height: 12),
                    _StockLabel(product: product),
                  ],
                ),
              ),
            ),
          ),
          if (product.specs.isNotEmpty)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(l10n.specs, style: context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
                      const SizedBox(height: 8),
                      for (final (i, spec) in product.specs.indexed) ...[
                        if (i > 0) const Divider(height: 1),
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(child: Text(context.tr(spec.name), style: context.text.bodyMedium?.copyWith(color: muted))),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Text(
                                  context.tr(spec.value),
                                  textAlign: TextAlign.end,
                                  style: context.text.bodyMedium?.copyWith(fontWeight: FontWeight.w700),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(l10n.description, style: context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 8),
                    Text(context.tr(product.description), style: context.text.bodyMedium?.copyWith(height: 1.5)),
                  ],
                ),
              ),
            ),
          ),
          SectionHeader(title: l10n.similar),
          HorizontalProductList(products: ref.watch(similarProductsProvider(product.id))),
        ],
      ),
    );
  }
}

class _Gallery extends StatefulWidget {
  const _Gallery({required this.product});

  final Product product;

  @override
  State<_Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<_Gallery> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final images = widget.product.images;
    return Container(
      height: 300,
      margin: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: context.isDark ? AppColors.darkSurfaceHigh : Colors.white,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Stack(
        children: [
          PageView.builder(
            itemCount: images.length,
            onPageChanged: (i) => setState(() => _index = i),
            itemBuilder: (_, i) => Padding(
              padding: const EdgeInsets.all(24),
              child: InteractiveViewer(maxScale: 3, child: AppImage(images[i])),
            ),
          ),
          Positioned(left: 12, top: 12, child: ProductBadges(product: widget.product)),
          if (images.length > 1)
            Positioned(
              bottom: 12,
              left: 0,
              right: 0,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  for (var i = 0; i < images.length; i++)
                    AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      margin: const EdgeInsets.symmetric(horizontal: 3),
                      width: i == _index ? 18 : 6,
                      height: 6,
                      decoration: BoxDecoration(
                        color: i == _index ? AppColors.red : context.colors.outlineVariant,
                        borderRadius: BorderRadius.circular(3),
                      ),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _StockLabel extends StatelessWidget {
  const _StockLabel({required this.product});

  final Product product;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final (color, text, icon) = !product.inStock
        ? (context.colors.outline, l10n.outOfStock, Icons.remove_shopping_cart_outlined)
        : product.stock <= 5
            ? (AppColors.warning, l10n.fewLeft(product.stock), Icons.inventory_outlined)
            : (AppColors.success, l10n.inStock(product.stock), Icons.check_circle_outline_rounded);
    return Row(
      children: [
        Icon(icon, size: 18, color: color),
        const SizedBox(width: 6),
        Text(text, style: context.text.labelLarge?.copyWith(color: color, fontWeight: FontWeight.w700)),
      ],
    );
  }
}

class _BuyBar extends ConsumerWidget {
  const _BuyBar({required this.product});

  final Product product;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final quantity = ref.watch(
      cartProvider.select((lines) => lines.where((l) => l.productId == product.id).firstOrNull?.quantity ?? 0),
    );
    final cart = ref.read(cartProvider.notifier);
    final maxQty = product.stock.clamp(0, CartNotifier.maxQuantity);

    return Material(
      color: context.colors.surface,
      elevation: 8,
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
          child: !product.inStock
              ? FilledButton(onPressed: null, child: Text(l10n.outOfStock))
              : quantity == 0
                  ? FilledButton.icon(
                      onPressed: () {
                        cart.add(product.id);
                        context.showSnack(
                          l10n.addedToCart,
                          action: SnackBarAction(
                            label: l10n.goToCart,
                            textColor: Colors.white,
                            onPressed: () => context.go(Routes.cart),
                          ),
                        );
                      },
                      icon: const Icon(Icons.add_shopping_cart_rounded),
                      label: Text('${l10n.addToCart} · ${context.price(product.price)}'),
                    )
                  : Row(
                      children: [
                        QuantityStepper(
                          quantity: quantity,
                          max: maxQty,
                          onChanged: (q) => cart.setQuantity(product.id, q),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: FilledButton(
                            style: FilledButton.styleFrom(backgroundColor: AppColors.success),
                            onPressed: () => context.go(Routes.cart),
                            child: Text(l10n.goToCart, overflow: TextOverflow.ellipsis),
                          ),
                        ),
                      ],
                    ),
        ),
      ),
    );
  }
}
