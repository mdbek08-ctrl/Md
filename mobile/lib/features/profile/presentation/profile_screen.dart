import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/utils/formatters.dart';
import '../../../data/models/app_user.dart';
import '../../settings/presentation/currency_switch.dart';
import '../../settings/providers/currency_provider.dart';
import '../../settings/providers/locale_provider.dart';
import '../providers/auth_provider.dart';
import '../providers/orders_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final user = ref.watch(authProvider).value;
    final ordersCount = ref.watch(ordersProvider).value?.length;

    return Scaffold(
      appBar: AppBar(title: Text(l10n.profile)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        children: [
          _UserCard(user: user),
          const SizedBox(height: 12),
          _Group(children: [
            ListTile(
              leading: const Icon(Icons.receipt_long_outlined),
              title: Text(l10n.myOrders),
              trailing: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (ordersCount != null && ordersCount > 0)
                    Badge(label: Text('$ordersCount'), backgroundColor: AppColors.graphite),
                  const Icon(Icons.chevron_right_rounded),
                ],
              ),
              onTap: () => context.push(Routes.orders),
            ),
            ListTile(
              leading: const Icon(Icons.favorite_border_rounded),
              title: Text(l10n.navFavorites),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => context.go(Routes.favorites),
            ),
          ]),
          const SizedBox(height: 12),
          _Group(children: [
            const _LanguageTile(),
            if (ref.watch(usdRateProvider).value != null)
              ListTile(
                leading: const Icon(Icons.currency_exchange_rounded),
                title: Text(l10n.currencyLabel),
                trailing: const CurrencySegmented(),
              ),
            ListTile(
              leading: const Icon(Icons.brightness_6_outlined),
              title: Text(l10n.theme),
              subtitle: Text(l10n.themeSystem),
            ),
          ]),
          const SizedBox(height: 12),
          _Group(children: [
            ListTile(
              leading: const Icon(Icons.storefront_outlined),
              title: Text(l10n.aboutStore),
              subtitle: Text(l10n.contacts),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => context.push(Routes.about),
            ),
          ]),
          if (user != null) ...[
            const SizedBox(height: 12),
            _Group(children: [
              ListTile(
                leading: const Icon(Icons.logout_rounded, color: AppColors.red),
                title: Text(l10n.logout, style: const TextStyle(color: AppColors.red, fontWeight: FontWeight.w700)),
                onTap: () async {
                  final ok = await showDialog<bool>(
                    context: context,
                    builder: (ctx) => AlertDialog(
                      title: Text(l10n.logoutConfirm),
                      actions: [
                        TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(l10n.cancel)),
                        TextButton(onPressed: () => Navigator.pop(ctx, true), child: Text(l10n.logout)),
                      ],
                    ),
                  );
                  if (ok == true) await ref.read(authProvider.notifier).logout();
                },
              ),
            ]),
          ],
          const SizedBox(height: 20),
          Center(
            child: Text(
              l10n.appVersion('0.1.0'),
              style: context.text.labelMedium?.copyWith(color: context.colors.outline),
            ),
          ),
        ],
      ),
    );
  }
}

class _UserCard extends ConsumerWidget {
  const _UserCard({required this.user});

  final AppUser? user;

  Future<void> _editName(BuildContext context, WidgetRef ref) async {
    final l10n = context.l10n;
    final controller = TextEditingController(text: user?.name);
    final name = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l10n.editName),
        content: TextField(
          controller: controller,
          autofocus: true,
          textCapitalization: TextCapitalization.words,
          decoration: InputDecoration(labelText: l10n.name),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: Text(l10n.cancel)),
          TextButton(onPressed: () => Navigator.pop(ctx, controller.text), child: Text(l10n.save)),
        ],
      ),
    );
    controller.dispose();
    if (name != null && name.trim().isNotEmpty) {
      await ref.read(authProvider.notifier).updateName(name);
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final u = user;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            CircleAvatar(
              radius: 30,
              backgroundColor: AppColors.red,
              foregroundColor: Colors.white,
              child: u != null && u.name.isNotEmpty
                  ? Text(u.name.characters.first.toUpperCase(),
                      style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800))
                  : const Icon(Icons.person_rounded, size: 32),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    u == null ? l10n.guest : (u.name.isEmpty ? formatPhone(u.phone) : u.name),
                    style: context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    u == null ? l10n.guestHint : formatPhone(u.phone),
                    style: context.text.bodySmall?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.6)),
                  ),
                ],
              ),
            ),
            if (u == null)
              FilledButton(
                style: FilledButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10)),
                onPressed: () => context.push(Routes.login),
                child: Text(l10n.login),
              )
            else
              IconButton(
                tooltip: l10n.editName,
                onPressed: () => _editName(context, ref),
                icon: const Icon(Icons.edit_outlined),
              ),
          ],
        ),
      ),
    );
  }
}

class _LanguageTile extends ConsumerWidget {
  const _LanguageTile();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final locale = ref.watch(localeProvider);
    return ListTile(
      leading: const Icon(Icons.language_rounded),
      title: Text(context.l10n.language),
      trailing: SegmentedButton<String>(
        showSelectedIcon: false,
        style: SegmentedButton.styleFrom(
          selectedBackgroundColor: AppColors.red,
          selectedForegroundColor: Colors.white,
          visualDensity: VisualDensity.compact,
        ),
        segments: const [
          ButtonSegment(value: 'uz', label: Text('O‘zb')),
          ButtonSegment(value: 'ru', label: Text('Рус')),
        ],
        selected: {locale.languageCode},
        onSelectionChanged: (s) => ref.read(localeProvider.notifier).setLocale(Locale(s.first)),
      ),
    );
  }
}

class _Group extends StatelessWidget {
  const _Group({required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Card(
        clipBehavior: Clip.antiAlias,
        child: Column(
          children: [
            for (final (i, c) in children.indexed) ...[
              if (i > 0) const Divider(indent: 56),
              c,
            ],
          ],
        ),
      );
}
