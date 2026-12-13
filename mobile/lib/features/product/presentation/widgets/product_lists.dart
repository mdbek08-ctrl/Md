import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/widgets/state_views.dart';
import '../../../../data/models/product.dart';
import 'product_card.dart';

/// Grid uchun mos ustunlar soni (planshetda ko'proq).
int productGridColumns(double width) => width >= 900 ? 4 : width >= 600 ? 3 : 2;

const productCardAspectRatio = 0.56;

/// Sliver ko'rinishidagi mahsulotlar grid'i.
class SliverProductGrid extends StatelessWidget {
  const SliverProductGrid({super.key, required this.products});

  final List<Product> products;

  @override
  Widget build(BuildContext context) {
    final columns = productGridColumns(MediaQuery.sizeOf(context).width);
    return SliverPadding(
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 24),
      sliver: SliverGrid.builder(
        itemCount: products.length,
        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: columns,
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          childAspectRatio: productCardAspectRatio,
        ),
        itemBuilder: (_, i) => ProductCard(product: products[i]),
      ),
    );
  }
}

/// Gorizontal aylantiriladigan mahsulotlar qatori (bosh sahifa, o'xshashlar).
class HorizontalProductList extends StatelessWidget {
  const HorizontalProductList({super.key, required this.products});

  final AsyncValue<List<Product>> products;

  static const _cardWidth = 172.0;
  static const _height = _cardWidth / productCardAspectRatio;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: _height,
      child: products.when(
        loading: () => const LoadingView(),
        error: (_, _) => const ErrorView(),
        data: (list) => ListView.separated(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 12),
          itemCount: list.length,
          separatorBuilder: (_, _) => const SizedBox(width: 10),
          itemBuilder: (_, i) => SizedBox(width: _cardWidth, child: ProductCard(product: list[i])),
        ),
      ),
    );
  }
}
