import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/widgets/state_views.dart';
import '../../../data/models/product_query.dart';
import '../../product/presentation/widgets/product_lists.dart';
import '../providers/catalog_providers.dart';
import 'widgets/filter_sheet.dart';

/// Kategoriya (yoki barcha) mahsulotlari: saralash va filtr bilan.
class ProductListScreen extends ConsumerStatefulWidget {
  const ProductListScreen({super.key, required this.categoryId, this.preset, this.brand});

  /// 'all' — barcha kategoriyalar.
  final String categoryId;
  final String? preset;
  final String? brand;

  @override
  ConsumerState<ProductListScreen> createState() => _ProductListScreenState();
}

class _ProductListScreenState extends ConsumerState<ProductListScreen> {
  late ProductQuery _query;

  @override
  void initState() {
    super.initState();
    _query = ProductQuery(
      categoryId: widget.categoryId == 'all' ? null : widget.categoryId,
      brands: {?widget.brand},
      onlyDiscount: widget.preset == 'discount',
      onlyNew: widget.preset == 'new',
      sort: widget.preset == 'discount' ? ProductSort.priceAsc : ProductSort.popular,
    );
  }

  String _title() {
    final l10n = context.l10n;
    if (_query.categoryId != null) {
      final category = ref.watch(categoryByIdProvider(_query.categoryId!));
      if (category != null) return context.tr(category.name);
    }
    return switch (widget.preset) {
      'popular' => l10n.popular,
      'new' => l10n.newArrivals,
      'discount' => l10n.discounts,
      _ => widget.brand ?? l10n.allProducts,
    };
  }

  Future<void> _openFilter() async {
    final result = await showModalBottomSheet<ProductQuery>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (_) => FilterSheet(initial: _query),
    );
    if (result != null) setState(() => _query = result);
  }

  Future<void> _openSort() async {
    final l10n = context.l10n;
    final labels = {
      ProductSort.popular: l10n.sortPopular,
      ProductSort.priceAsc: l10n.sortPriceAsc,
      ProductSort.priceDesc: l10n.sortPriceDesc,
      ProductSort.newest: l10n.sortNew,
      ProductSort.rating: l10n.sortRating,
    };
    final result = await showModalBottomSheet<ProductSort>(
      context: context,
      builder: (ctx) => SafeArea(
        child: RadioGroup<ProductSort>(
          groupValue: _query.sort,
          onChanged: (v) => Navigator.pop(ctx, v),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(24, 0, 24, 8),
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: Text(l10n.sort, style: ctx.text.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
                ),
              ),
              for (final e in labels.entries)
                RadioListTile<ProductSort>(
                  value: e.key,
                  activeColor: AppColors.red,
                  title: Text(e.value),
                ),
              const SizedBox(height: 8),
            ],
          ),
        ),
      ),
    );
    if (result != null) setState(() => _query = _query.copyWith(sort: result));
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final products = ref.watch(productsProvider(_query));
    final filters = _query.activeFilters;

    return Scaffold(
      appBar: AppBar(
        title: Text(_title()),
        actions: [
          IconButton(onPressed: () => context.push(Routes.search), icon: const Icon(Icons.search_rounded)),
          const SizedBox(width: 4),
        ],
      ),
      body: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(12, 4, 12, 8),
              child: Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: _openSort,
                      icon: const Icon(Icons.swap_vert_rounded, size: 20),
                      label: Text(l10n.sort, overflow: TextOverflow.ellipsis),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: _openFilter,
                      icon: Badge(
                        isLabelVisible: filters > 0,
                        label: Text('$filters'),
                        child: const Icon(Icons.tune_rounded, size: 20),
                      ),
                      label: Text(l10n.filter, overflow: TextOverflow.ellipsis),
                    ),
                  ),
                ],
              ),
            ),
          ),
          ...products.when(
            loading: () => [const SliverFillRemaining(hasScrollBody: false, child: LoadingView())],
            error: (_, _) => [
              SliverFillRemaining(
                hasScrollBody: false,
                child: ErrorView(onRetry: () => ref.invalidate(productsProvider(_query))),
              ),
            ],
            data: (list) => list.isEmpty
                ? [
                    SliverFillRemaining(
                      hasScrollBody: false,
                      child: EmptyState(
                        icon: Icons.search_off_rounded,
                        title: l10n.nothingFound,
                        subtitle: l10n.nothingFoundHint,
                        action: filters > 0
                            ? OutlinedButton(
                                onPressed: () => setState(() => _query = _query.clearFilters()),
                                child: Text(l10n.reset),
                              )
                            : null,
                      ),
                    ),
                  ]
                : [
                    SliverToBoxAdapter(
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(16, 0, 16, 6),
                        child: Text(
                          l10n.productsFound(list.length),
                          style: context.text.labelLarge?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.6)),
                        ),
                      ),
                    ),
                    SliverProductGrid(products: list),
                  ],
          ),
        ],
      ),
    );
  }
}
