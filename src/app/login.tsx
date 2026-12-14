import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { useAuth } from '@/contexts/AuthContext';
import { getErrorMessage } from '@/lib/http';
import { isEmailValid } from '@/lib/format';
import { useToast } from '@/components/ui/Toast';

type FieldErrors = {
  email?: string;
  password?: string;
};

export default function LoginScreen() {
  const router = useRouter();
  const { status, signIn } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated') {
    return <Redirect href="/assets" />;
  }

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (email.trim().length === 0) {
      next.email = 'Informe seu e-mail.';
    } else if (!isEmailValid(email)) {
      next.email = 'Informe um e-mail válido.';
    }
    if (password.length === 0) {
      next.password = 'Informe sua senha.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await signIn(email, password);
      router.replace('/assets');
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen contentStyle={styles.content}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <IconButton
          accessibilityLabel="Voltar"
          onPress={() => router.replace('/')}
          style={styles.back}
          icon={<Feather name="chevron-left" size={26} color={colors.textPrimary} />}
        />

        <View style={styles.heading}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>TI</Text>
          </View>
          <Text style={styles.title}>Bem-vindo de volta</Text>
          <Text style={styles.subtitle}>
            Acesse o inventário com sua conta institucional.
          </Text>
        </View>

        <View style={styles.card}>
          <Input
            label="E-mail"
            placeholder="seu.nome@tijuca.com"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            leftIcon={<Feather name="mail" size={18} color={colors.textSecondary} />}
          />

          <PasswordInput
            label="Senha"
            placeholder="Digite sua senha"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            leftIcon={<Feather name="lock" size={18} color={colors.textSecondary} />}
            onSubmitEditing={handleSubmit}
            returnKeyType="go"
          />

          {formError ? (
            <View style={styles.errorBox}>
              <Feather name="alert-circle" size={16} color={colors.errorText} />
              <Text style={styles.errorText}>{formError}</Text>
            </View>
          ) : null}

          <Button label="Entrar" onPress={handleSubmit} loading={submitting} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Esqueci minha senha"
            onPress={() =>
              showToast(
                'A recuperação de senha ainda não está disponível. Fale com um administrador.',
                'info',
              )
            }
            style={styles.forgot}
          >
            <Text style={styles.forgotText}>Esqueci minha senha</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Primeiro acesso?</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Criar conta"
            onPress={() => router.replace('/signup')}
          >
            <Text style={styles.footerLink}>Criar conta</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  keyboard: { width: '100%' },
  back: { alignSelf: 'flex-start', marginLeft: -spacing.sm, marginBottom: spacing.lg },
  heading: { marginBottom: spacing.xl, gap: spacing.sm },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  logoText: { fontFamily: fontFamily.title, fontSize: 18, color: colors.mint },
  title: {
    ...typography.titleLarge,
    fontFamily: fontFamily.title,
    color: colors.textPrimary,
  },
  subtitle: { ...typography.bodySmall, color: colors.textSecondary },
  card: {
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  errorText: {
    ...typography.label,
    color: colors.errorText,
    flex: 1,
  },
  forgot: { alignSelf: 'center' },
  forgotText: {
    ...typography.label,
    fontFamily: fontFamily.bodyMedium,
    color: colors.accentLabel,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  footerText: { ...typography.bodySmall, color: colors.textSecondary },
  footerLink: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.mint,
  },
});

