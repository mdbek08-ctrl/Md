import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../data/models/app_user.dart';
import '../../../data/repositories/repository_providers.dart';

/// Joriy foydalanuvchi (null — mehmon).
class AuthNotifier extends AsyncNotifier<AppUser?> {
  @override
  Future<AppUser?> build() => ref.watch(authRepositoryProvider).currentUser();

  Future<void> requestCode(String phone) => ref.read(authRepositoryProvider).requestCode(phone);

  /// Xatoni chaqiruvchiga qaytaradi (masalan, InvalidCodeException) — UI ko'rsatadi.
  Future<void> verifyCode(String phone, String code) async {
    final user = await ref.read(authRepositoryProvider).verifyCode(phone, code);
    state = AsyncData(user);
  }

  Future<void> updateName(String name) async {
    final user = await ref.read(authRepositoryProvider).updateName(name);
    state = AsyncData(user);
  }

  Future<void> logout() async {
    await ref.read(authRepositoryProvider).logout();
    state = const AsyncData(null);
  }
}

final authProvider = AsyncNotifierProvider<AuthNotifier, AppUser?>(AuthNotifier.new);
