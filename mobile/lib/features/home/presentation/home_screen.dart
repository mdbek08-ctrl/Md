import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/widgets/app_image.dart';
import '../../../core/widgets/section_header.dart';
import '../../../data/models/promo_banner.dart';
import '../../catalog/presentation/widgets/category_tile.dart';
import '../../catalog/providers/catalog_providers.dart';
import '../../product/presentation/widgets/product_lists.dart';
import '../../settings/presentation/currency_switch.dart';
import '../providers/home_providers.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  Future<void> _refresh(WidgetRef ref) async {
    ref
      ..invalidate(bannersProvider)
      ..invalidate(categoriesProvider)
      ..invalidate(popularProductsProvider)
      ..invalidate(newProductsProvider)
      ..invalidate(discountedProductsProvider)
      ..invalidate(allBrandsProvider);
    await ref.read(popularProductsProvider.future);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    return Scaffold(
      body: RefreshIndicator(
        color: AppColors.red,
        onRefresh: () => _refresh(ref),
        child: CustomScrollView(
          slivers: [
            SliverAppBar(
              floating: true,
              snap: true,
              titleSpacing: 16,
              title: Row(
                children: [
                  SvgPicture.asset('assets/images/logo.svg', width: 32, height: 32),
                  const SizedBox(width: 10),
                  Flexible(
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      alignment: Alignment.centerLeft,
                      child: Text.rich(
                        TextSpan(children: [
                          const TextSpan(text: 'Shveyniy'),
                          TextSpan(text: '.uz', style: TextStyle(color: AppColors.red.withValues(alpha: 0.95))),
                        ]),
                        style: context.text.titleLarge?.copyWith(fontWeight: FontWeight.w800),
                      ),
                    ),
                  ),
                ],
              ),
              actions: [
                const CurrencyToggleButton(),
                IconButton(
                  tooltip: l10n.contacts,
                  onPressed: () => context.push(Routes.about),
                  icon: const Icon(Icons.support_agent_rounded),
                ),
                const SizedBox(width: 4),
              ],
              bottom: PreferredSize(
                preferredSize: const Size.fromHeight(64),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
                  child: _SearchField(onTap: () => context.push(Routes.search)),
                ),
              ),
            ),
            const SliverToBoxAdapter(child: _BannerCarousel()),
            const SliverToBoxAdapter(child: _Benefits()),
            SliverToBoxAdapter(
              child: SectionHeader(title: l10n.categories, onSeeAll: () => context.go(Routes.catalog)),
            ),
            const SliverToBoxAdapter(child: _CategoriesRow()),
            SliverToBoxAdapter(
              child: SectionHeader(
                title: l10n.popular,
                onSeeAll: () => context.push(Routes.products('all', preset: 'popular')),
              ),
            ),
            SliverToBoxAdapter(child: HorizontalProductList(products: ref.watch(popularProductsProvider))),
            SliverToBoxAdapter(
              child: SectionHeader(
                title: l10n.discounts,
                onSeeAll: () => context.push(Routes.products('all', preset: 'discount')),
              ),
            ),
            SliverToBoxAdapter(child: HorizontalProductList(products: ref.watch(discountedProductsProvider))),
            SliverToBoxAdapter(
              child: SectionHeader(
                title: l10n.newArrivals,
                onSeeAll: () => context.push(Routes.products('all', preset: 'new')),
              ),
            ),
            SliverToBoxAdapter(child: HorizontalProductList(products: ref.watch(newProductsProvider))),
            SliverToBoxAdapter(child: SectionHeader(title: l10n.brands)),
            const SliverToBoxAdapter(child: _BrandsWrap()),
            const SliverToBoxAdapter(child: SizedBox(height: 32)),
          ],
        ),
      ),
    );
  }
}

class _SearchField extends StatelessWidget {
  const _SearchField({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: context.colors.surface,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Container(
          height: 48,
          padding: const EdgeInsets.symmetric(horizontal: 14),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: Row(
            children: [
              Icon(Icons.search_rounded, color: context.colors.onSurface.withValues(alpha: 0.5)),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  context.l10n.searchHint,
                  overflow: TextOverflow.ellipsis,
                  style: context.text.bodyLarge?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.5)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _BannerCarousel extends ConsumerStatefulWidget {
  const _BannerCarousel();

  @override
  ConsumerState<_BannerCarousel> createState() => _BannerCarouselState();
}

class _BannerCarouselState extends ConsumerState<_BannerCarousel> {
  final _controller = PageController(viewportFraction: 0.92);
  Timer? _timer;
  int _page = 0;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 5), (_) {
      final count = ref.read(bannersProvider).value?.length ?? 0;
      if (count < 2 || !_controller.hasClients) return;
      _controller.animateToPage((_page + 1) % count,
          duration: const Duration(milliseconds: 450), curve: Curves.easeOutCubic);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final banners = ref.watch(bannersProvider);
    return SizedBox(
      height: 190,
      child: banners.when(
        loading: () => Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Container(
            decoration: BoxDecoration(
              color: context.colors.surfaceContainerHighest,
              borderRadius: BorderRadius.circular(16),
            ),
          ),
        ),
        error: (_, _) => const SizedBox.shrink(),
        data: (list) => Column(
          children: [
            Expanded(
              child: PageView.builder(
                controller: _controller,
                itemCount: list.length,
                onPageChanged: (i) => setState(() => _page = i),
                itemBuilder: (_, i) => Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4),
                  child: _BannerCard(banner: list[i]),
                ),
              ),
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (var i = 0; i < list.length; i++)
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 250),
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    width: i == _page ? 18 : 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: i == _page ? AppColors.red : context.colors.outlineVariant,
                      borderRadius: BorderRadius.circular(3),
                    ),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _BannerCard extends StatelessWidget {
  const _BannerCard({required this.banner});

  final PromoBanner banner;

  @override
  Widget build(BuildContext context) {
    final bg = Color(banner.background);
    final onBg = bg.computeLuminance() > 0.5 ? AppColors.graphite : Colors.white;
    return Material(
      color: bg,
      borderRadius: BorderRadius.circular(16),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Routes.products(banner.categoryId ?? 'all')),
        child: Stack(
          children: [
            Positioned(
              right: -24,
              bottom: -28,
              width: 190,
              height: 190,
              child: Opacity(opacity: 0.95, child: AppImage(banner.image)),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 18, 150, 18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    context.tr(banner.title),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: context.text.titleLarge?.copyWith(color: onBg, fontWeight: FontWeight.w800, height: 1.15),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    context.tr(banner.subtitle),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: context.text.bodySmall?.copyWith(color: onBg.withValues(alpha: 0.85)),
                  ),
                  const Spacer(),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    decoration: BoxDecoration(color: onBg, borderRadius: BorderRadius.circular(12)),
                    child: Text(
                      context.tr(banner.buttonText),
                      style: context.text.labelLarge?.copyWith(color: bg, fontWeight: FontWeight.w800),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Benefits extends StatelessWidget {
  const _Benefits();

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final items = [
      (Icons.verified_user_outlined, l10n.benefitWarranty),
      (Icons.local_shipping_outlined, l10n.benefitDelivery),
      (Icons.storefront_outlined, l10n.benefitTest),
    ];
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
      child: Row(
        children: [
          for (final (icon, label) in items)
            Expanded(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 3),
                child: Card(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 12),
                    child: Column(
                      children: [
                        Icon(icon, color: AppColors.red),
                        const SizedBox(height: 6),
                        Text(
                          label,
                          textAlign: TextAlign.center,
                          maxLines: 2,
                          style: context.text.labelSmall?.copyWith(fontWeight: FontWeight.w700, height: 1.2),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _CategoriesRow extends ConsumerWidget {
  const _CategoriesRow();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final categories = ref.watch(categoriesProvider);
    return SizedBox(
      height: 132,
      child: categories.when(
        loading: () => const SizedBox.shrink(),
        error: (_, _) => const SizedBox.shrink(),
        data: (list) => ListView.separated(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 12),
          itemCount: list.length,
          separatorBuilder: (_, _) => const SizedBox(width: 10),
          itemBuilder: (_, i) => SizedBox(width: 108, child: CategoryTile(category: list[i], compact: true)),
        ),
      ),
    );
  }
}

class _BrandsWrap extends ConsumerWidget {
  const _BrandsWrap();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final brands = ref.watch(allBrandsProvider).value ?? const <String>[];
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          for (final b in brands)
            ActionChip(
              label: Text(b, style: const TextStyle(fontWeight: FontWeight.w800)),
              onPressed: () => context.push(Routes.products('all', brand: b)),
            ),
        ],
      ),
    );
  }
}
