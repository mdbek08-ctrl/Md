import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/cart/presentation/cart_screen.dart';
import '../../features/catalog/presentation/catalog_screen.dart';
import '../../features/catalog/presentation/product_list_screen.dart';
import '../../features/checkout/presentation/checkout_screen.dart';
import '../../features/checkout/presentation/order_success_screen.dart';
import '../../features/favorites/presentation/favorites_screen.dart';
import '../../features/home/presentation/home_screen.dart';
import '../../features/product/presentation/product_detail_screen.dart';
import '../../features/profile/presentation/about_screen.dart';
import '../../features/profile/presentation/login_screen.dart';
import '../../features/profile/presentation/order_detail_screen.dart';
import '../../features/profile/presentation/orders_screen.dart';
import '../../features/profile/presentation/profile_screen.dart';
import '../../features/search/presentation/search_screen.dart';
import '../../features/shell/presentation/main_shell.dart';
import 'routes.dart';

final _rootKey = GlobalKey<NavigatorState>(debugLabel: 'root');

final routerProvider = Provider<GoRouter>((ref) {
  final router = GoRouter(
    navigatorKey: _rootKey,
    initialLocation: Routes.home,
    routes: [
      // Pastki menyuli 5 ta bo'lim. Har birining navigatsiya tarixi alohida saqlanadi.
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => MainShell(navigationShell: shell),
        branches: [
          StatefulShellBranch(routes: [
            GoRoute(path: Routes.home, builder: (_, _) => const HomeScreen()),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: Routes.catalog,
              builder: (_, _) => const CatalogScreen(),
              routes: [
                GoRoute(
                  path: ':categoryId',
                  builder: (_, state) => ProductListScreen(
                    // Bir xil ekran turli filtrlar bilan ochilganda holat aralashmasligi uchun.
                    key: ValueKey(state.uri.toString()),
                    categoryId: state.pathParameters['categoryId']!,
                    preset: state.uri.queryParameters['preset'],
                    brand: state.uri.queryParameters['brand'],
                  ),
                ),
              ],
            ),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: Routes.cart, builder: (_, _) => const CartScreen()),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: Routes.favorites, builder: (_, _) => const FavoritesScreen()),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: Routes.profile, builder: (_, _) => const ProfileScreen()),
          ]),
        ],
      ),

      // To'liq ekranli sahifalar (pastki menyu ustida ochiladi).
      GoRoute(
        path: '/product/:id',
        parentNavigatorKey: _rootKey,
        builder: (_, state) => ProductDetailScreen(productId: state.pathParameters['id']!),
      ),
      GoRoute(path: Routes.search, parentNavigatorKey: _rootKey, builder: (_, _) => const SearchScreen()),
      GoRoute(path: Routes.checkout, parentNavigatorKey: _rootKey, builder: (_, _) => const CheckoutScreen()),
      GoRoute(
        path: '/order-success/:id',
        parentNavigatorKey: _rootKey,
        builder: (_, state) => OrderSuccessScreen(orderId: state.pathParameters['id']!),
      ),
      GoRoute(
        path: Routes.login,
        parentNavigatorKey: _rootKey,
        pageBuilder: (_, _) => const MaterialPage(fullscreenDialog: true, child: LoginScreen()),
      ),
      GoRoute(
        path: Routes.orders,
        parentNavigatorKey: _rootKey,
        builder: (_, _) => const OrdersScreen(),
        routes: [
          GoRoute(
            path: ':id',
            parentNavigatorKey: _rootKey,
            builder: (_, state) => OrderDetailScreen(orderId: state.pathParameters['id']!),
          ),
        ],
      ),
      GoRoute(path: Routes.about, parentNavigatorKey: _rootKey, builder: (_, _) => const AboutScreen()),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});
