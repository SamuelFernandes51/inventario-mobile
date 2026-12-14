import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/StateViews';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { useAuth } from '@/contexts/AuthContext';

const HIGHLIGHTS: { icon: 'box' | 'repeat' | 'tool'; text: string }[] = [
  { icon: 'box', text: 'Catálogo completo dos equipamentos de TI' },
  { icon: 'repeat', text: 'Entregas, devoluções e transferências registradas' },
  { icon: 'tool', text: 'Ordens de serviço abertas e acompanhadas' },
];

export default function LandingScreen() {
  const router = useRouter();
  const { status } = useAuth();

  if (status === 'restoring') {
    return (
      <Screen scroll={false} contentStyle={styles.centered}>
        <LoadingState label="Carregando..." />
      </Screen>
    );
  }

  if (status === 'authenticated') {
    return <Redirect href="/assets" />;
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.brandHeader}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>TI</Text>
        </View>
        <View>
          <Text style={styles.brandTitle}>Inventário Tijuca</Text>
          <Text style={styles.brandSubtitle}>Controle de ativos de TI</Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>GESTÃO DE PATRIMÔNIO</Text>
        <Text style={styles.heroTitle}>
          Todo o patrimônio de TI{'\n'}
          <Text style={styles.heroHighlight}>em um só lugar.</Text>
        </Text>
        <Text style={styles.heroDescription}>
          Consulte equipamentos, acompanhe responsáveis e registre movimentações com
          segurança.
        </Text>

        <View style={styles.highlights}>
          {HIGHLIGHTS.map((item) => (
            <View key={item.text} style={styles.highlightRow}>
              <View style={styles.highlightIcon}>
                <Feather name={item.icon} size={14} color={colors.accentIcon} />
              </View>
              <Text style={styles.highlightText}>{item.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <Button label="Entrar" onPress={() => router.push('/login')} />
        <Button
          label="Criar conta"
          variant="outline"
          onPress={() => router.push('/signup')}
        />
        <Button
          label="Ver equipamentos"
          variant="ghost"
          onPress={() => router.push('/assets')}
          rightIcon={<Feather name="arrow-right" size={16} color={colors.accentTitle} />}
        />
      </View>

      <Text style={styles.footer}>Acesso restrito à equipe de TI da Tijuca.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  centered: { justifyContent: 'center' },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: fontFamily.title,
    fontSize: 18,
    color: colors.mint,
  },
  brandTitle: {
    ...typography.bodySmall,
    fontFamily: fontFamily.title,
    color: colors.textPrimary,
  },
  brandSubtitle: {
    ...typography.label,
    color: colors.textSecondary,
  },
  hero: { marginBottom: spacing.xl },
  eyebrow: {
    ...typography.label,
    fontFamily: fontFamily.bodyMedium,
    color: colors.accentLabel,
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  heroTitle: {
    ...typography.titleLarge,
    fontFamily: fontFamily.title,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  heroHighlight: { color: colors.accentTitle },
  heroDescription: {
    ...typography.body,
    color: colors.textSecondary,
  },
  highlights: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  highlightIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.equipmentIconBg,
    borderWidth: 1,
    borderColor: colors.equipmentIconBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  actions: { gap: spacing.sm },
  footer: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
