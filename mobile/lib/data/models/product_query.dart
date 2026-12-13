import 'package:flutter/foundation.dart';

enum ProductSort { popular, priceAsc, priceDesc, newest, rating }

/// Katalog so'rovi: filtr + saralash. Riverpod family kaliti sifatida ishlatiladi,
/// shuning uchun == va hashCode qiymat bo'yicha.
@immutable
class ProductQuery {
  const ProductQuery({
    this.categoryId,
    this.search,
    this.brands = const {},
    this.minPrice,
    this.maxPrice,
    this.onlyDiscount = false,
    this.onlyInStock = false,
    this.onlyNew = false,
    this.sort = ProductSort.popular,
  });

  final String? categoryId;
  final String? search;
  final Set<String> brands;
  final int? minPrice;
  final int? maxPrice;
  final bool onlyDiscount;
  final bool onlyInStock;
  final bool onlyNew;
  final ProductSort sort;

  /// Kategoriya va qidiruvdan tashqari faol filtrlar soni.
  int get activeFilters =>
      (brands.isNotEmpty ? 1 : 0) +
      (minPrice != null || maxPrice != null ? 1 : 0) +
      (onlyDiscount ? 1 : 0) +
      (onlyInStock ? 1 : 0);

  ProductQuery copyWith({
    String? categoryId,
    String? search,
    Set<String>? brands,
    int? Function()? minPrice,
    int? Function()? maxPrice,
    bool? onlyDiscount,
    bool? onlyInStock,
    bool? onlyNew,
    ProductSort? sort,
  }) =>
      ProductQuery(
        categoryId: categoryId ?? this.categoryId,
        search: search ?? this.search,
        brands: brands ?? this.brands,
        minPrice: minPrice != null ? minPrice() : this.minPrice,
        maxPrice: maxPrice != null ? maxPrice() : this.maxPrice,
        onlyDiscount: onlyDiscount ?? this.onlyDiscount,
        onlyInStock: onlyInStock ?? this.onlyInStock,
        onlyNew: onlyNew ?? this.onlyNew,
        sort: sort ?? this.sort,
      );

  /// Filtrlarni tozalaydi, kategoriya/qidiruv/saralash qoladi.
  ProductQuery clearFilters() =>
      ProductQuery(categoryId: categoryId, search: search, sort: sort, onlyNew: onlyNew);

  @override
  bool operator ==(Object other) =>
      other is ProductQuery &&
      other.categoryId == categoryId &&
      other.search == search &&
      setEquals(other.brands, brands) &&
      other.minPrice == minPrice &&
      other.maxPrice == maxPrice &&
      other.onlyDiscount == onlyDiscount &&
      other.onlyInStock == onlyInStock &&
      other.onlyNew == onlyNew &&
      other.sort == sort;

  @override
  int get hashCode => Object.hash(
        categoryId,
        search,
        Object.hashAllUnordered(brands),
        minPrice,
        maxPrice,
        onlyDiscount,
        onlyInStock,
        onlyNew,
        sort,
      );
}
