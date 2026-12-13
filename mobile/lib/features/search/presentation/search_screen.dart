import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/utils/context_ext.dart';
import '../../../core/widgets/state_views.dart';
import '../../../data/models/product_query.dart';
import '../../catalog/providers/catalog_providers.dart';
import '../../product/presentation/widgets/product_lists.dart';

/// Jonli qidiruv: lotin va kirillda ("juki" = "жуки").
class SearchScreen extends ConsumerStatefulWidget {
  const SearchScreen({super.key});

  @override
  ConsumerState<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends ConsumerState<SearchScreen> {
  final _controller = TextEditingController();
  Timer? _debounce;
  String _term = '';

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _onChanged(String value) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () => setState(() => _term = value.trim()));
  }

  void _setTerm(String value) {
    _controller.text = value;
    _controller.selection = TextSelection.collapsed(offset: value.length);
    setState(() => _term = value);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 0,
        title: Padding(
          padding: const EdgeInsets.only(right: 12),
          child: TextField(
            controller: _controller,
            autofocus: true,
            textInputAction: TextInputAction.search,
            onChanged: _onChanged,
            onSubmitted: (v) => setState(() => _term = v.trim()),
            decoration: InputDecoration(
              hintText: l10n.searchHint,
              prefixIcon: const Icon(Icons.search_rounded),
              contentPadding: const EdgeInsets.symmetric(vertical: 10),
              suffixIcon: _controller.text.isEmpty
                  ? null
                  : IconButton(icon: const Icon(Icons.close_rounded), onPressed: () => _setTerm('')),
            ),
          ),
        ),
      ),
      body: _term.length < 2 ? _suggestions(context) : _results(context),
    );
  }

  Widget _suggestions(BuildContext context) {
    final popular = ref.watch(popularSearchesProvider).value ?? const <String>[];
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(context.l10n.searchRecent, style: context.text.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final s in popular)
              ActionChip(
                avatar: const Icon(Icons.trending_up_rounded, size: 18),
                label: Text(s),
                onPressed: () => _setTerm(s),
              ),
          ],
        ),
      ],
    );
  }

  Widget _results(BuildContext context) {
    final l10n = context.l10n;
    final results = ref.watch(productsProvider(ProductQuery(search: _term)));
    return results.when(
      loading: () => const LoadingView(),
      error: (_, _) => const ErrorView(),
      data: (list) => list.isEmpty
          ? EmptyState(icon: Icons.search_off_rounded, title: l10n.nothingFound, subtitle: l10n.nothingFoundHint)
          : CustomScrollView(
              keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
              slivers: [
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 6),
                    child: Text(l10n.productsFound(list.length), style: context.text.labelLarge),
                  ),
                ),
                SliverProductGrid(products: list),
              ],
            ),
    );
  }
}
