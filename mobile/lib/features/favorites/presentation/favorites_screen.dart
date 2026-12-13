import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/widgets/state_views.dart';
import '../../product/presentation/widgets/product_lists.dart';
import '../providers/favorites_provider.dart';

class FavoritesScreen extends ConsumerWidget {
  const FavoritesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final ids = ref.watch(favoritesProvider);
    final products = ref.watch(favoriteProductsProvider);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.navFavorites)),
      body: ids.isEmpty
          ? EmptyState(
              icon: Icons.favorite_border_rounded,
              title: l10n.favoritesEmpty,
              subtitle: l10n.favoritesEmptyHint,
              action: FilledButton(onPressed: () => context.go(Routes.catalog), child: Text(l10n.goShopping)),
            )
          : products.when(
              skipLoadingOnReload: true,
              loading: () => const LoadingView(),
              error: (_, _) => ErrorView(onRetry: () => ref.invalidate(favoriteProductsProvider)),
              data: (list) => CustomScrollView(
                slivers: [
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
                      child: Text(l10n.productsFound(list.length), style: context.text.labelLarge),
                    ),
                  ),
                  SliverProductGrid(products: list),
                ],
              ),
            ),
    );
  }
}
