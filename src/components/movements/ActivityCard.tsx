import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { FeatherName } from '@/lib/assetVisuals';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';

type ActivityCardProps = {
  icon: FeatherName;
  title: string;
  description?: string | null;
  meta?: string;
  timestamp: string;
  badge?: ReactNode;
  tone?: 'neutral' | 'mint' | 'amber' | 'blue';
  children?: ReactNode;
};

const TONE_STYLES = {
  neutral: {
    container: { backgroundColor: colors.equipmentIconBg, borderColor: colors.equipmentIconBorder },
    icon: colors.accentIcon,
  },
  mint: {
    container: { backgroundColor: colors.badgeInUseBg, borderColor: colors.badgeInUseBg },
    icon: colors.badgeInUseText,
  },
  amber: {
    container: { backgroundColor: colors.badgeMaintenanceBg, borderColor: colors.badgeMaintenanceBg },
    icon: colors.badgeMaintenanceText,
  },
  blue: {
    container: { backgroundColor: colors.badgeInStockBg, borderColor: colors.badgeInStockBg },
    icon: colors.badgeInStockText,
  },
} as const;

export function ActivityCard({
  icon,
  title,
  description,
  meta,
  timestamp,
  badge,
  tone = 'neutral',
  children,
}: ActivityCardProps) {
  const palette = TONE_STYLES[tone];

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.iconBox, palette.container]}>
          <Feather name={icon} size={18} color={palette.icon} />
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>
              {title}
            </Text>
            {badge ? <View style={styles.badge}>{badge}</View> : null}
          </View>

          {description ? (
            <Text style={styles.description} numberOfLines={3}>
              {description}
            </Text>
          ) : null}

          {meta ? (
            <View style={styles.metaRow}>
              <Feather name="user" size={11} color={colors.textSecondary} />
              <Text style={styles.meta} numberOfLines={1}>
                {meta}
              </Text>
            </View>
          ) : null}

          <Text style={styles.timestamp}>{timestamp}</Text>
        </View>
      </View>

      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, gap: 2 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  title: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  badge: { marginLeft: 'auto' },
  description: {
    ...typography.label,
    color: colors.textSecondary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.xs,
  },
  meta: {
    ...typography.label,
    color: colors.textSecondary,
    flex: 1,
  },
  timestamp: {
    ...typography.label,
    color: colors.timeline,
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
});
