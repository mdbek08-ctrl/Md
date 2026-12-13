import 'package:material_ui/material_ui.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Mahsulot rasmi: asset yoki URL, SVG yoki oddiy rasm.
/// API ulanganda URL'lar avtomatik tarmoqdan yuklanadi.
class AppImage extends StatelessWidget {
  const AppImage(this.source, {super.key, this.fit = BoxFit.contain, this.width, this.height});

  final String source;
  final BoxFit fit;
  final double? width;
  final double? height;

  @override
  Widget build(BuildContext context) {
    if (source.isEmpty) return _placeholder(context);
    final isNetwork = source.startsWith('http');
    final isSvg = source.toLowerCase().split('?').first.endsWith('.svg');

    if (isSvg) {
      return isNetwork
          ? SvgPicture.network(source, fit: fit, width: width, height: height,
              placeholderBuilder: (_) => _placeholder(context))
          : SvgPicture.asset(source, fit: fit, width: width, height: height);
    }
    return isNetwork
        ? Image.network(source, fit: fit, width: width, height: height,
            errorBuilder: (_, _, _) => _placeholder(context))
        : Image.asset(source, fit: fit, width: width, height: height,
            errorBuilder: (_, _, _) => _placeholder(context));
  }

  Widget _placeholder(BuildContext context) => SizedBox(
        width: width,
        height: height,
        child: Icon(Icons.image_outlined, color: Theme.of(context).colorScheme.outline),
      );
}
