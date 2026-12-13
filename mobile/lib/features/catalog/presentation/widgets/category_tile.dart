import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/router/routes.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/context_ext.dart';
import '../../../../core/widgets/app_image.dart';
import '../../../../data/models/category.dart';

class CategoryTile extends StatelessWidget {
  const CategoryTile({super.key, required this.category, this.compact = false});

  final Category category;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final tint = context.isDark ? AppColors.darkSurfaceHigh : Color(category.tint);
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Routes.products(category.id)),
        child: Padding(
          padding: EdgeInsets.all(compact ? 8 : 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: Container(
                  decoration: BoxDecoration(color: tint, borderRadius: BorderRadius.circular(12)),
                  padding: const EdgeInsets.all(6),
                  child: AppImage(category.image),
                ),
              ),
              SizedBox(height: compact ? 6 : 10),
              Text(
                context.tr(category.name),
                maxLines: 2,
                textAlign: compact ? TextAlign.center : TextAlign.start,
                overflow: TextOverflow.ellipsis,
                style: (compact ? context.text.labelMedium : context.text.titleSmall)
                    ?.copyWith(fontWeight: FontWeight.w700, height: 1.2),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
