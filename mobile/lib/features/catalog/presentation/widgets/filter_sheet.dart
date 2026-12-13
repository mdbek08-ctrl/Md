import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/context_ext.dart';
import '../../../../data/models/product_query.dart';
import '../../providers/catalog_providers.dart';

/// Filtr: brendlar, narx oralig'i, chegirma, mavjudlik. Natija — yangi [ProductQuery].
class FilterSheet extends ConsumerStatefulWidget {
  const FilterSheet({super.key, required this.initial});

  final ProductQuery initial;

  @override
  ConsumerState<FilterSheet> createState() => _FilterSheetState();
}

class _FilterSheetState extends ConsumerState<FilterSheet> {
  late Set<String> _brands = {...widget.initial.brands};
  late bool _onlyDiscount = widget.initial.onlyDiscount;
  late bool _onlyInStock = widget.initial.onlyInStock;
  late final _min = TextEditingController(text: widget.initial.minPrice?.toString() ?? '');
  late final _max = TextEditingController(text: widget.initial.maxPrice?.toString() ?? '');

  @override
  void dispose() {
    _min.dispose();
    _max.dispose();
    super.dispose();
  }

  int? _parse(String s) => int.tryParse(s.replaceAll(RegExp(r'\D'), ''));

  void _apply() {
    Navigator.pop(
      context,
      widget.initial.copyWith(
        brands: _brands,
        minPrice: () => _parse(_min.text),
        maxPrice: () => _parse(_max.text),
        onlyDiscount: _onlyDiscount,
        onlyInStock: _onlyInStock,
      ),
    );
  }

  void _reset() => setState(() {
        _brands = {};
        _onlyDiscount = false;
        _onlyInStock = false;
        _min.clear();
        _max.clear();
      });

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final brands = ref.watch(brandsForCategoryProvider(widget.initial.categoryId)).value ?? const <String>[];
    final titleStyle = context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800);

    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 8, 0),
            child: Row(
              children: [
                Expanded(child: Text(l10n.filter, style: context.text.titleLarge?.copyWith(fontWeight: FontWeight.w800))),
                TextButton(onPressed: _reset, child: Text(l10n.reset)),
              ],
            ),
          ),
          Flexible(
            child: ListView(
              shrinkWrap: true,
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 8),
              children: [
                Text(l10n.price, style: titleStyle),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(child: _priceField(_min, l10n.priceFrom)),
                    const Padding(padding: EdgeInsets.symmetric(horizontal: 8), child: Text('—')),
                    Expanded(child: _priceField(_max, l10n.priceTo)),
                  ],
                ),
                if (brands.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  Text(l10n.brands, style: titleStyle),
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final b in brands)
                        FilterChip(
                          label: Text(b),
                          selected: _brands.contains(b),
                          checkmarkColor: AppColors.red,
                          onSelected: (v) => setState(() => v ? _brands.add(b) : _brands.remove(b)),
                        ),
                    ],
                  ),
                ],
                const SizedBox(height: 12),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  activeThumbColor: AppColors.red,
                  title: Text(l10n.onlyDiscount),
                  value: _onlyDiscount,
                  onChanged: (v) => setState(() => _onlyDiscount = v),
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  activeThumbColor: AppColors.red,
                  title: Text(l10n.onlyInStock),
                  value: _onlyInStock,
                  onChanged: (v) => setState(() => _onlyInStock = v),
                ),
              ],
            ),
          ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
              child: FilledButton(onPressed: _apply, child: Text(l10n.apply)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _priceField(TextEditingController controller, String hint) => TextField(
        controller: controller,
        keyboardType: TextInputType.number,
        inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(10)],
        decoration: InputDecoration(hintText: hint, suffixText: context.l10n.currency),
      );
}
