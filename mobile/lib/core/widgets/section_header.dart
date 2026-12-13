import 'package:material_ui/material_ui.dart';

import '../utils/context_ext.dart';

class SectionHeader extends StatelessWidget {
  const SectionHeader({super.key, required this.title, this.onSeeAll});

  final String title;
  final VoidCallback? onSeeAll;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 20, 8, 8),
      child: Row(
        children: [
          Expanded(
            child: Text(title, style: context.text.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
          ),
          if (onSeeAll != null)
            TextButton(
              onPressed: onSeeAll,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [Text(context.l10n.seeAll), const Icon(Icons.chevron_right_rounded, size: 20)],
              ),
            ),
        ],
      ),
    );
  }
}
