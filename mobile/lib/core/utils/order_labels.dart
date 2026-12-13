import 'package:material_ui/material_ui.dart';

import '../../data/models/order.dart';
import '../../l10n/app_localizations.dart';
import '../theme/app_colors.dart';

extension DeliveryMethodL10n on DeliveryMethod {
  String label(AppLocalizations l10n) => switch (this) {
        DeliveryMethod.courier => l10n.deliveryCourier,
        DeliveryMethod.pickup => l10n.deliveryPickup,
        DeliveryMethod.regions => l10n.deliveryRegions,
      };

  String hint(AppLocalizations l10n) => switch (this) {
        DeliveryMethod.courier => l10n.deliveryCourierHint,
        DeliveryMethod.pickup => l10n.deliveryPickupHint,
        DeliveryMethod.regions => l10n.deliveryRegionsHint,
      };

  IconData get icon => switch (this) {
        DeliveryMethod.courier => Icons.delivery_dining_rounded,
        DeliveryMethod.pickup => Icons.storefront_rounded,
        DeliveryMethod.regions => Icons.local_shipping_rounded,
      };

  bool get needsAddress => this != DeliveryMethod.pickup;
}

extension PaymentMethodL10n on PaymentMethod {
  String label(AppLocalizations l10n) => switch (this) {
        PaymentMethod.cash => l10n.paymentCash,
        PaymentMethod.card => l10n.paymentCard,
        PaymentMethod.click => l10n.paymentClick,
        PaymentMethod.payme => l10n.paymentPayme,
      };

  IconData get icon => switch (this) {
        PaymentMethod.cash => Icons.payments_outlined,
        PaymentMethod.card => Icons.credit_card_rounded,
        PaymentMethod.click => Icons.touch_app_outlined,
        PaymentMethod.payme => Icons.account_balance_wallet_outlined,
      };
}

extension OrderStatusL10n on OrderStatus {
  String label(AppLocalizations l10n) => switch (this) {
        OrderStatus.created => l10n.statusNew,
        OrderStatus.confirmed => l10n.statusConfirmed,
        OrderStatus.delivering => l10n.statusDelivering,
        OrderStatus.completed => l10n.statusCompleted,
        OrderStatus.cancelled => l10n.statusCancelled,
      };

  Color get color => switch (this) {
        OrderStatus.created => const Color(0xFF2563EB),
        OrderStatus.confirmed => AppColors.warning,
        OrderStatus.delivering => const Color(0xFF7C3AED),
        OrderStatus.completed => AppColors.success,
        OrderStatus.cancelled => AppColors.muted,
      };
}
