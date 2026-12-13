import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_svg/flutter_svg.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';

/// Do'kon haqida va aloqa ma'lumotlari.
/// Demo: tugmalar ma'lumotni nusxalaydi. Keyin url_launcher bilan qo'ng'iroq/Telegram ochiladi.
class AboutScreen extends StatelessWidget {
  const AboutScreen({super.key});

  static const phone = '+998 90 123 45 67';
  static const telegram = '@shveyniy_uz';
  static const website = 'shveyniy.uz';

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;

    Widget tile(IconData icon, String title, String value, {bool copy = true}) => ListTile(
          leading: Icon(icon, color: AppColors.red),
          title: Text(title, style: context.text.labelMedium?.copyWith(color: context.colors.outline)),
          subtitle: Text(value, style: context.text.bodyLarge?.copyWith(fontWeight: FontWeight.w700)),
          trailing: copy ? const Icon(Icons.copy_rounded, size: 18) : null,
          onTap: copy
              ? () {
                  Clipboard.setData(ClipboardData(text: value));
                  context.showSnack('✓ $value');
                }
              : null,
        );

    return Scaffold(
      appBar: AppBar(title: Text(l10n.aboutStore)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  SvgPicture.asset('assets/images/logo.svg', width: 64, height: 64),
                  const SizedBox(height: 12),
                  Text('Shveyniy.uz', style: context.text.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
                  Text('TikuvMart', style: context.text.labelLarge?.copyWith(color: AppColors.red)),
                  const SizedBox(height: 12),
                  Text(l10n.aboutText, textAlign: TextAlign.center, style: context.text.bodyMedium?.copyWith(height: 1.5)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            clipBehavior: Clip.antiAlias,
            child: Column(
              children: [
                tile(Icons.phone_rounded, l10n.phone, phone),
                const Divider(indent: 56),
                tile(Icons.send_rounded, 'Telegram', telegram),
                const Divider(indent: 56),
                tile(Icons.language_rounded, 'Web', website),
                const Divider(indent: 56),
                tile(Icons.location_on_outlined, l10n.address, l10n.storeAddress),
                const Divider(indent: 56),
                tile(Icons.schedule_rounded, l10n.contacts, l10n.workingHours, copy: false),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
