import 'package:flutter/foundation.dart';

@immutable
class AppUser {
  const AppUser({required this.id, required this.phone, this.name = ''});

  final String id;

  /// "998901234567" ko'rinishida.
  final String phone;
  final String name;

  AppUser copyWith({String? name}) => AppUser(id: id, phone: phone, name: name ?? this.name);

  factory AppUser.fromJson(Map<String, dynamic> json) => AppUser(
        id: json['id'] as String,
        phone: json['phone'] as String,
        name: json['name'] as String? ?? '',
      );

  Map<String, dynamic> toJson() => {'id': id, 'phone': phone, 'name': name};
}
