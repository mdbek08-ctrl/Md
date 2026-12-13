import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/order_labels.dart';
import '../../../core/utils/phone_input_formatter.dart';
import '../../../core/widgets/state_views.dart';
import '../../../data/models/cart_line.dart';
import '../../../data/models/order.dart';
import '../../cart/providers/cart_provider.dart';
import '../../profile/providers/auth_provider.dart';
import '../providers/checkout_provider.dart';

class CheckoutScreen extends ConsumerStatefulWidget {
  const CheckoutScreen({super.key});

  @override
  ConsumerState<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends ConsumerState<CheckoutScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _phone = TextEditingController();
  final _address = TextEditingController();
  final _comment = TextEditingController();
  DeliveryMethod _delivery = DeliveryMethod.courier;
  PaymentMethod _payment = PaymentMethod.cash;

  @override
  void initState() {
    super.initState();
    final user = ref.read(authProvider).value;
    if (user != null) {
      _name.text = user.name;
      _phone.text = phoneToField(user.phone);
    }
  }

  @override
  void dispose() {
    _name.dispose();
    _phone.dispose();
    _address.dispose();
    _comment.dispose();
    super.dispose();
  }

  Future<void> _submit(List<CartEntry> entries) async {
    if (!_formKey.currentState!.validate()) return;
    FocusScope.of(context).unfocus();

    final draft = OrderDraft(
      items: [
        for (final e in entries)
          OrderItem(
            productId: e.product.id,
            name: e.product.name,
            image: e.product.mainImage,
            price: e.product.price,
            quantity: e.quantity,
          ),
      ],
      customerName: _name.text.trim(),
      phone: phoneFromField(_phone.text),
      delivery: _delivery,
      address: _delivery.needsAddress ? _address.text.trim() : '',
      payment: _payment,
      comment: _comment.text.trim(),
    );

    final order = await ref.read(checkoutProvider.notifier).submit(draft);
    if (!mounted) return;
    if (order != null) {
      context.go(Routes.orderSuccess(order.id));
    } else {
      context.showSnack(context.l10n.error);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final entries = ref.watch(cartEntriesProvider);
    final submitting = ref.watch(checkoutProvider).isLoading;

    return Scaffold(
      appBar: AppBar(title: Text(l10n.checkoutTitle)),
      body: entries.when(
        loading: () => const LoadingView(),
        error: (_, _) => ErrorView(onRetry: () => ref.invalidate(cartEntriesProvider)),
        data: (list) {
          if (list.isEmpty) {
            return EmptyState(icon: Icons.shopping_cart_outlined, title: l10n.cartEmpty);
          }
          final subtotal = list.fold<int>(0, (s, e) => s + e.total);
          final fee = DeliveryPricing.feeFor(_delivery, subtotal);
          return Form(
            key: _formKey,
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
              children: [
                _Section(
                  title: l10n.contactInfo,
                  children: [
                    TextFormField(
                      controller: _name,
                      textCapitalization: TextCapitalization.words,
                      textInputAction: TextInputAction.next,
                      decoration: InputDecoration(labelText: l10n.name, prefixIcon: const Icon(Icons.person_outline)),
                      validator: (v) => (v == null || v.trim().length < 2) ? l10n.fieldRequired : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _phone,
                      keyboardType: TextInputType.phone,
                      inputFormatters: [UzPhoneInputFormatter()],
                      decoration: InputDecoration(
                        labelText: l10n.phone,
                        prefixIcon: const Icon(Icons.phone_outlined),
                        prefixText: '+998 ',
                        hintText: '90 123 45 67',
                      ),
                      validator: (v) => isValidUzPhone(phoneFromField(v ?? '')) ? null : l10n.invalidPhone,
                    ),
                  ],
                ),
                _Section(
                  title: l10n.deliveryMethod,
                  children: [
                    RadioGroup<DeliveryMethod>(
                      groupValue: _delivery,
                      onChanged: (v) => setState(() => _delivery = v!),
                      child: Column(
                        children: [
                          for (final m in DeliveryMethod.values)
                            _OptionTile<DeliveryMethod>(
                              value: m,
                              selected: _delivery == m,
                              icon: m.icon,
                              title: m.label(l10n),
                              subtitle: m.hint(l10n),
                              trailing: _feeLabel(context, DeliveryPricing.feeFor(m, subtotal)),
                            ),
                        ],
                      ),
                    ),
                    if (_delivery.needsAddress) ...[
                      const SizedBox(height: 8),
                      TextFormField(
                        controller: _address,
                        minLines: 1,
                        maxLines: 3,
                        textCapitalization: TextCapitalization.sentences,
                        decoration: InputDecoration(
                          labelText: l10n.address,
                          hintText: l10n.addressHint,
                          prefixIcon: const Icon(Icons.location_on_outlined),
                        ),
                        validator: (v) => (v == null || v.trim().length < 5) ? l10n.fieldRequired : null,
                      ),
                    ],
                  ],
                ),
                _Section(
                  title: l10n.paymentMethod,
                  children: [
                    RadioGroup<PaymentMethod>(
                      groupValue: _payment,
                      onChanged: (v) => setState(() => _payment = v!),
                      child: Column(
                        children: [
                          for (final m in PaymentMethod.values)
                            _OptionTile<PaymentMethod>(
                              value: m,
                              selected: _payment == m,
                              icon: m.icon,
                              title: m.label(l10n),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Icon(Icons.info_outline_rounded, size: 16, color: context.colors.outline),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(l10n.demoPaymentNote,
                              style: context.text.labelMedium?.copyWith(color: context.colors.outline)),
                        ),
                      ],
                    ),
                  ],
                ),
                _Section(
                  title: l10n.comment,
                  children: [
                    TextFormField(
                      controller: _comment,
                      minLines: 2,
                      maxLines: 4,
                      inputFormatters: [LengthLimitingTextInputFormatter(500)],
                      decoration: InputDecoration(hintText: l10n.comment),
                    ),
                  ],
                ),
                _Section(
                  title: l10n.total,
                  children: [
                    _SummaryRow(l10n.subtotal, context.price(subtotal)),
                    _SummaryRow(l10n.delivery, fee == 0 ? l10n.free : context.price(fee)),
                    const Divider(height: 20),
                    _SummaryRow(l10n.total, context.price(subtotal + fee), bold: true),
                  ],
                ),
              ],
            ),
          );
        },
      ),
      bottomNavigationBar: entries.value?.isNotEmpty == true
          ? SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
                child: FilledButton(
                  onPressed: submitting ? null : () => _submit(entries.value!),
                  child: submitting
                      ? const SizedBox(
                          width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.4, color: Colors.white))
                      : Text(l10n.placeOrder),
                ),
              ),
            )
          : null,
    );
  }

  Widget _feeLabel(BuildContext context, int fee) => Text(
        fee == 0 ? context.l10n.free : context.price(fee),
        style: context.text.labelLarge?.copyWith(
          fontWeight: FontWeight.w800,
          color: fee == 0 ? AppColors.success : null,
        ),
      );
}

class _Section extends StatelessWidget {
  const _Section({required this.title, required this.children});

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(title, style: context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
              const SizedBox(height: 12),
              ...children,
            ],
          ),
        ),
      ),
    );
  }
}

class _OptionTile<T> extends StatelessWidget {
  const _OptionTile({
    required this.value,
    required this.selected,
    required this.icon,
    required this.title,
    this.subtitle,
    this.trailing,
  });

  final T value;
  final bool selected;
  final IconData icon;
  final String title;
  final String? subtitle;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Material(
        color: selected ? AppColors.red.withValues(alpha: context.isDark ? 0.18 : 0.06) : Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: selected ? AppColors.red : context.colors.outlineVariant, width: selected ? 1.5 : 1),
        ),
        child: RadioListTile<T>(
          value: value,
          activeColor: AppColors.red,
          controlAffinity: ListTileControlAffinity.trailing,
          contentPadding: const EdgeInsets.only(left: 12, right: 4),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          secondary: Icon(icon, color: selected ? AppColors.red : null),
          title: Row(
            children: [
              Expanded(child: Text(title, style: const TextStyle(fontWeight: FontWeight.w700))),
              ?trailing,
            ],
          ),
          subtitle: subtitle == null ? null : Text(subtitle!),
        ),
      ),
    );
  }
}

class _SummaryRow extends StatelessWidget {
  const _SummaryRow(this.label, this.value, {this.bold = false});

  final String label;
  final String value;
  final bool bold;

  @override
  Widget build(BuildContext context) {
    final style = bold
        ? context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800)
        : context.text.bodyMedium;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Expanded(child: Text(label, style: style)),
          Text(value, style: style?.copyWith(fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }
}
