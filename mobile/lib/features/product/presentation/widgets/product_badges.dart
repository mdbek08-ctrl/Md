import 'package:material_ui/material_ui.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/context_ext.dart';
import '../../../../data/models/product.dart';

class ProductBadges extends StatelessWidget {
  const ProductBadges({super.key, required this.product});

  final Product product;

  @override
  Widget build(BuildContext context) {
    final badges = <Widget>[
      if (product.hasDiscount) _Badge('−${product.discountPercent}%', AppColors.red),
      if (product.isNew) _Badge(context.l10n.badgeNew, AppColors.success),
      if (product.isHit && !product.hasDiscount) _Badge(context.l10n.badgeHit, AppColors.graphite),
    ];
    if (badges.isEmpty) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final b in badges) Padding(padding: const EdgeInsets.only(bottom: 4), child: b),
      ],
    );
  }
}

class _Badge extends StatelessWidget {
  const _Badge(this.label, this.color);

  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
        decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(8)),
        child: Text(
          label,
          style: context.text.labelSmall?.copyWith(color: Colors.white, fontWeight: FontWeight.w800),
        ),
      );
}
