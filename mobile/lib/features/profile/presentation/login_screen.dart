import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/utils/context_ext.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/phone_input_formatter.dart';
import '../../../data/repositories/auth_repository.dart';
import '../providers/auth_provider.dart';

/// Ikki bosqich: telefon raqam -> SMS-kod.
class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _phone = TextEditingController();
  final _code = TextEditingController();
  String? _sentTo;
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _phone.dispose();
    _code.dispose();
    super.dispose();
  }

  Future<void> _sendCode() async {
    final phone = phoneFromField(_phone.text);
    if (!isValidUzPhone(phone)) {
      setState(() => _error = context.l10n.invalidPhone);
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await ref.read(authProvider.notifier).requestCode(phone);
      if (mounted) setState(() => _sentTo = phone);
    } catch (_) {
      if (mounted) setState(() => _error = context.l10n.error);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _verify() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await ref.read(authProvider.notifier).verifyCode(_sentTo!, _code.text.trim());
      if (mounted) context.pop();
    } on InvalidCodeException {
      if (mounted) setState(() => _error = context.l10n.invalidCode);
    } catch (_) {
      if (mounted) setState(() => _error = context.l10n.error);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final codeStep = _sentTo != null;

    return Scaffold(
      appBar: AppBar(),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            Container(
              width: 72,
              height: 72,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: AppColors.red.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Icon(codeStep ? Icons.sms_outlined : Icons.phone_iphone_rounded, color: AppColors.red, size: 36),
            ),
            const SizedBox(height: 20),
            Text(l10n.loginTitle, style: context.text.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            Text(
              codeStep ? l10n.codeSentTo(formatPhone(_sentTo!)) : l10n.loginSubtitle,
              style: context.text.bodyMedium?.copyWith(color: context.colors.onSurface.withValues(alpha: 0.65)),
            ),
            const SizedBox(height: 28),
            if (!codeStep)
              TextField(
                controller: _phone,
                autofocus: true,
                keyboardType: TextInputType.phone,
                inputFormatters: [UzPhoneInputFormatter()],
                onSubmitted: (_) => _sendCode(),
                style: context.text.titleMedium?.copyWith(fontWeight: FontWeight.w700),
                decoration: InputDecoration(
                  labelText: l10n.phone,
                  prefixText: '+998 ',
                  hintText: '90 123 45 67',
                  errorText: _error,
                ),
              )
            else ...[
              TextField(
                controller: _code,
                autofocus: true,
                keyboardType: TextInputType.number,
                textAlign: TextAlign.center,
                inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(4)],
                onChanged: (v) {
                  if (v.length == 4) _verify();
                },
                style: context.text.headlineSmall?.copyWith(fontWeight: FontWeight.w800, letterSpacing: 12),
                decoration: InputDecoration(labelText: l10n.smsCode, errorText: _error, counterText: ''),
              ),
              const SizedBox(height: 8),
              Text(l10n.demoCodeHint, style: context.text.labelMedium?.copyWith(color: context.colors.outline)),
            ],
            const SizedBox(height: 24),
            FilledButton(
              onPressed: _busy ? null : (codeStep ? _verify : _sendCode),
              child: _busy
                  ? const SizedBox(
                      width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.4, color: Colors.white))
                  : Text(codeStep ? l10n.verify : l10n.sendCode),
            ),
            if (codeStep)
              TextButton(
                onPressed: _busy
                    ? null
                    : () => setState(() {
                          _sentTo = null;
                          _code.clear();
                          _error = null;
                        }),
                child: Text(l10n.changePhone),
              ),
          ],
        ),
      ),
    );
  }
}
