import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/utils/formatters.dart';
import '../providers/currency_provider.dart';

void _setCurrency(BuildContext context, WidgetRef ref, AppCurrency next, int rate) {
  ref.read(currencyProvider.notifier).setCurrency(next);
  final l10n = context.l10n;
  context.showSnack(next == AppCurrency.usd ? l10n.curToastUsd(groupDigits(rate)) : l10n.curToastUzs);
}

/// "So‘m | $" tanlagichi (Profil). Admin kurs bermagan bo'lsa ko'rinmaydi.
class CurrencySegmented extends ConsumerWidget {
  const CurrencySegmented({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final rate = ref.watch(usdRateProvider).value;
    if (rate == null) return const SizedBox.shrink();
    final current = ref.watch(currencyProvider);
    return SegmentedButton<AppCurrency>(
      showSelectedIcon: false,
      style: SegmentedButton.styleFrom(
        selectedBackgroundColor: AppColors.red,
        selectedForegroundColor: Colors.white,
        visualDensity: VisualDensity.compact,
      ),
      segments: [
        ButtonSegment(value: AppCurrency.uzs, label: Text(context.l10n.currencySum)),
        const ButtonSegment(value: AppCurrency.usd, label: Text('\$')),
      ],
      selected: {current},
      onSelectionChanged: (s) => _setCurrency(context, ref, s.first, rate),
    );
  }
}

/// Bosh sahifa sarlavhasidagi tezkor tugma: bosilganda so'm ↔ dollar.
class CurrencyToggleButton extends ConsumerWidget {
  const CurrencyToggleButton({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final rate = ref.watch(usdRateProvider).value;
    if (rate == null) return const SizedBox.shrink();
    final current = ref.watch(currencyProvider);
    final isUsd = current == AppCurrency.usd;
    return Tooltip(
      message: context.l10n.currencyLabel,
      child: OutlinedButton(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(52, 36),
          padding: const EdgeInsets.symmetric(horizontal: 10),
          side: BorderSide(color: isUsd ? AppColors.red : context.colors.outlineVariant),
          foregroundColor: isUsd ? AppColors.red : context.colors.onSurface,
        ),
        onPressed: () => _setCurrency(context, ref, isUsd ? AppCurrency.uzs : AppCurrency.usd, rate),
        child: Text(isUsd ? '\$' : context.l10n.currency, style: const TextStyle(fontWeight: FontWeight.w800)),
      ),
    );
  }
}

/// Dollar rejimida: "To‘lanadi (so‘mda)" qatori va kurs haqida eslatma.
/// So'm rejimida hech narsa ko'rsatmaydi.
class UzsPaymentNote extends StatelessWidget {
  const UzsPaymentNote({super.key, required this.totalUzs});

  final int totalUzs;

  @override
  Widget build(BuildContext context) {
    if (!context.showsUsd) return const SizedBox.shrink();
    final l10n = context.l10n;
    final muted = context.colors.onSurface.withValues(alpha: 0.6);
    return Padding(
      padding: const EdgeInsets.only(top: 6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(child: Text(l10n.toPayUzs, style: context.text.bodyMedium)),
              Text(context.priceUzs(totalUzs), style: context.text.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
            ],
          ),
          const SizedBox(height: 4),
          Text(l10n.curNote(groupDigits(context.usdRate!)), style: context.text.labelSmall?.copyWith(color: muted)),
        ],
      ),
    );
  }
}
