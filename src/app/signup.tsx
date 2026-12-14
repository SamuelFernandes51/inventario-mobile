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
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export default function SignupScreen() {
  const router = useRouter();
  const { status, signUp } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated') {
    return <Redirect href="/assets" />;
  }

  const validate = (): boolean => {
    const next: FieldErrors = {};

    if (username.trim().length < 3) {
      next.username = 'Informe um nome de usuário com pelo menos 3 caracteres.';
    }
    if (!isEmailValid(email)) {
      next.email = 'Informe um e-mail válido.';
    }
    if (password.length < 8) {
      next.password = 'A senha deve ter pelo menos 8 caracteres.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'As senhas não coincidem.';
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
      await signUp({ username: username.trim(), email: email.trim(), password });
      showToast('Conta criada com sucesso.', 'success');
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
          onPress={() => router.replace('/login')}
          style={styles.back}
          icon={<Feather name="chevron-left" size={26} color={colors.textPrimary} />}
        />

        <View style={styles.heading}>
          <Text style={styles.eyebrow}>CRIAR ACESSO</Text>
          <Text style={styles.title}>Cadastre-se</Text>
          <Text style={styles.subtitle}>
            Crie sua conta para consultar e movimentar os ativos.
          </Text>
        </View>

        <View style={styles.card}>
          <Input
            label="Nome de usuário"
            placeholder="ex.: joao.silva"
            value={username}
            onChangeText={setUsername}
            error={errors.username}
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon={<Feather name="user" size={18} color={colors.textSecondary} />}
          />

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
            placeholder="Mínimo de 8 caracteres"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            leftIcon={<Feather name="lock" size={18} color={colors.textSecondary} />}
          />

          <PasswordInput
            label="Confirmar senha"
            placeholder="Repita a senha"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
            leftIcon={
              <Feather name="check-circle" size={18} color={colors.textSecondary} />
            }
            onSubmitEditing={handleSubmit}
            returnKeyType="go"
          />

          {formError ? (
            <View style={styles.errorBox}>
              <Feather name="alert-circle" size={16} color={colors.errorText} />
              <Text style={styles.errorText}>{formError}</Text>
            </View>
          ) : null}

          <Button label="Criar conta" onPress={handleSubmit} loading={submitting} />

          <Text style={styles.note}>
            Novas contas são criadas com perfil de visualização. Um administrador pode
            ajustar suas permissões depois.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Já tem uma conta?</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fazer login"
            onPress={() => router.replace('/login')}
          >
            <Text style={styles.footerLink}>Entrar</Text>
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
  heading: { marginBottom: spacing.xl, gap: spacing.xs },
  eyebrow: {
    ...typography.label,
    fontFamily: fontFamily.bodyMedium,
    color: colors.accentLabel,
    letterSpacing: 1,
  },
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
  errorText: { ...typography.label, color: colors.errorText, flex: 1 },
  note: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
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

