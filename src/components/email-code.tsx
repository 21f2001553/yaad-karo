import { useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';

import { t } from '@/i18n';
import { checkEmailCode, sendEmailCode } from '@/lib/email-code';
import { isEmail } from '@/lib/family';
import { radius, space, useTheme } from '@/theme';
import { Button, T } from './ui';

/**
 * Two steps: send a code to the email, then type it in. Calls onVerified
 * once the service confirms the code.
 */
export function EmailCodeVerifier({
  email: fixedEmail,
  onVerified,
  sendLabel,
}: {
  /** When set, the address is fixed (a family member's); otherwise the person types it. */
  email?: string;
  onVerified: (email: string) => void;
  sendLabel?: string;
}) {
  const theme = useTheme();
  const [email, setEmail] = useState(fixedEmail ?? '');
  const [code, setCode] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = [styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.background }];

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const send = () =>
    run(async () => {
      if (!isEmail(email)) throw new Error(t('code.badEmail'));
      await sendEmailCode(email);
      setSentTo(email.trim());
      setCode('');
    });

  const check = () =>
    run(async () => {
      if (code.length !== 6) throw new Error(t('code.short'));
      await checkEmailCode(sentTo!, code);
      onVerified(sentTo!.toLowerCase());
    });

  return (
    <View style={{ gap: space.sm }}>
      {!sentTo ? (
        <>
          {fixedEmail ? null : (
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t('email.placeholder')}
              placeholderTextColor={theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              onSubmitEditing={send}
              style={input}
            />
          )}
          {busy ? <ActivityIndicator color={theme.primary} /> : <Button label={sendLabel ?? t('code.send')} icon="mail" variant="secondary" onPress={send} />}
        </>
      ) : (
        <>
          <T variant="small" style={{ color: theme.text }}>
            {t('code.sent', { email: sentTo })}
          </T>
          <TextInput
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
            placeholder="123456"
            placeholderTextColor={theme.textMuted}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            maxLength={6}
            onSubmitEditing={check}
            style={[input, styles.code]}
          />
          {busy ? (
            <ActivityIndicator color={theme.primary} />
          ) : (
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Button label={t('code.resend')} variant="ghost" onPress={send} style={{ paddingHorizontal: space.md }} />
              <Button label={t('code.verify')} icon="checkmark" onPress={check} style={{ flex: 1, opacity: code.length === 6 ? 1 : 0.5 }} />
            </View>
          )}
          {fixedEmail || busy ? null : (
            <T
              variant="small"
              accessibilityRole="button"
              style={{ color: theme.primary, textAlign: 'center', paddingVertical: 2 }}
              onPress={() => {
                setSentTo(null);
                setCode('');
                setError(null);
              }}>
              {t('code.change')}
            </T>
          )}
        </>
      )}
      {error ? (
        <T variant="small" style={{ color: theme.danger }}>
          {error}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: 12, fontSize: 16 },
  code: { fontSize: 24, letterSpacing: 8, textAlign: 'center', fontWeight: '700' },
});
