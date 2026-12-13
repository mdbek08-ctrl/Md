import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../models/app_user.dart';
import 'auth_repository.dart';

/// Demo avtorizatsiya: istalgan 4 xonali kod qabul qilinadi.
class MockAuthRepository implements AuthRepository {
  MockAuthRepository(this._prefs);

  static const _key = 'auth_user_v1';
  final SharedPreferences _prefs;

  @override
  Future<AppUser?> currentUser() async {
    final raw = _prefs.getString(_key);
    if (raw == null) return null;
    try {
      return AppUser.fromJson((jsonDecode(raw) as Map).cast<String, dynamic>());
    } catch (_) {
      return null;
    }
  }

  @override
  Future<void> requestCode(String phone) => Future<void>.delayed(const Duration(milliseconds: 700));

  @override
  Future<AppUser> verifyCode(String phone, String code) async {
    await Future<void>.delayed(const Duration(milliseconds: 700));
    if (!RegExp(r'^\d{4}$').hasMatch(code)) throw const InvalidCodeException();
    final user = AppUser(id: 'u_$phone', phone: phone);
    await _prefs.setString(_key, jsonEncode(user.toJson()));
    return user;
  }

  @override
  Future<AppUser> updateName(String name) async {
    final user = await currentUser();
    if (user == null) throw StateError('Not logged in');
    final updated = user.copyWith(name: name.trim());
    await _prefs.setString(_key, jsonEncode(updated.toJson()));
    return updated;
  }

  @override
  Future<void> logout() => _prefs.remove(_key);
}
