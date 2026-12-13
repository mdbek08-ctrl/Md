import '../models/app_user.dart';

abstract interface class AuthRepository {
  /// Saqlangan sessiya bo'yicha joriy foydalanuvchi (yo'q bo'lsa null).
  Future<AppUser?> currentUser();

  /// Telefon raqamga SMS-kod yuborish.
  Future<void> requestCode(String phone);

  /// Kodni tekshirish. Noto'g'ri bo'lsa [InvalidCodeException].
  Future<AppUser> verifyCode(String phone, String code);

  Future<AppUser> updateName(String name);

  Future<void> logout();
}

class InvalidCodeException implements Exception {
  const InvalidCodeException();
}
