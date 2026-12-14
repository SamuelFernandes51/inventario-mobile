import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { colors, fontFamily, spacing, typography } from '@/theme';
import { IconButton } from '@/components/ui/IconButton';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightActions?: ReactNode;
  children?: ReactNode;
};

export function ScreenHeader({
  title,
  subtitle,
  eyebrow,
  showBack = false,
  onBack,
  rightActions,
  children,
}: ScreenHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/assets');
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {showBack ? (
          <IconButton
            accessibilityLabel="Voltar"
            onPress={handleBack}
            icon={
              <MaterialCommunityIcons
                name="chevron-left"
                size={26}
                color={colors.textPrimary}
              />
            }
            style={styles.back}
          />
        ) : null}

        <View style={styles.titles}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        {rightActions ? <View style={styles.actions}>{rightActions}</View> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  back: { marginLeft: -spacing.sm },
  titles: { flex: 1 },
  eyebrow: {
    ...typography.label,
    fontFamily: fontFamily.bodyMedium,
    color: colors.accentLabel,
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.titleLarge,
    fontFamily: fontFamily.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
