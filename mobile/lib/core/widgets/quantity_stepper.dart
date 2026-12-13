import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';
import '../utils/context_ext.dart';

class QuantityStepper extends StatelessWidget {
  const QuantityStepper({
    super.key,
    required this.quantity,
    required this.onChanged,
    this.max = 99,
    this.compact = false,
  });

  final int quantity;
  final ValueChanged<int> onChanged;
  final int max;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final size = compact ? 32.0 : 44.0;
    Widget button(IconData icon, VoidCallback? onTap) => SizedBox(
          width: size,
          height: size,
          child: IconButton(
            padding: EdgeInsets.zero,
            iconSize: compact ? 18 : 22,
            onPressed: onTap,
            icon: Icon(icon),
            color: AppColors.red,
          ),
        );

    return Container(
      decoration: BoxDecoration(
        color: context.colors.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          button(quantity <= 1 ? Icons.delete_outline_rounded : Icons.remove_rounded, () => onChanged(quantity - 1)),
          SizedBox(
            width: compact ? 28 : 36,
            child: Text(
              '$quantity',
              textAlign: TextAlign.center,
              style: context.text.titleSmall?.copyWith(fontWeight: FontWeight.w800),
            ),
          ),
          button(Icons.add_rounded, quantity >= max ? null : () => onChanged(quantity + 1)),
        ],
      ),
    );
  }
}
