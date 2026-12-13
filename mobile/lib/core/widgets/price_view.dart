import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';
import '../utils/context_ext.dart';

/// Joriy narx + (bo'lsa) eski narx chizilgan holda.
class PriceView extends StatelessWidget {
  const PriceView({super.key, required this.price, this.oldPrice, this.large = false});

  final int price;
  final int? oldPrice;
  final bool large;

  @override
  Widget build(BuildContext context) {
    final hasOld = oldPrice != null && oldPrice! > price;
    final main = (large ? context.text.headlineSmall : context.text.titleMedium)?.copyWith(
      fontWeight: FontWeight.w800,
      color: hasOld ? AppColors.red : null,
      height: 1.15,
    );
    final old = (large ? context.text.bodyLarge : context.text.bodySmall)?.copyWith(
      decoration: TextDecoration.lineThrough,
      color: context.colors.onSurface.withValues(alpha: 0.5),
      height: 1.1,
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (hasOld) Text(context.price(oldPrice!), style: old, maxLines: 1),
        FittedBox(
          fit: BoxFit.scaleDown,
          alignment: Alignment.centerLeft,
          child: Text(context.price(price), style: main, maxLines: 1),
        ),
      ],
    );
  }
}
