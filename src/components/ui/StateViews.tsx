import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { Button } from '@/components/ui/Button';

export function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accentIcon} />
      <Text style={styles.description}>{label}</Text>
    </View>
  );
}

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        {icon ?? <Feather name="inbox" size={22} color={colors.accentIcon} />}
      </View>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="outline"
          size="sm"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

type ErrorStateProps = {
  message: string;
  onRetry?: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <View style={[styles.card, styles.errorCard]}>
      <View style={[styles.iconBox, styles.errorIconBox]}>
        <Feather name="alert-triangle" size={22} color={colors.errorText} />
      </View>
      <Text style={[styles.title, styles.errorTitle]}>Não foi possível carregar</Text>
      <Text style={styles.description}>{message}</Text>
      {onRetry ? (
        <Button
          label="Tentar novamente"
          onPress={onRetry}
          variant="outline"
          size="sm"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  card: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  errorCard: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.equipmentIconBg,
    borderWidth: 1,
    borderColor: colors.equipmentIconBorder,
    marginBottom: spacing.xs,
  },
  errorIconBox: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  title: {
    ...typography.body,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  errorTitle: {
    color: colors.errorText,
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  action: { marginTop: spacing.sm },
});
