import { StyleSheet, Text, View } from 'react-native';
import { colors, fontFamily, radius, spacing } from '@/theme';
import type { AssetStatus, MovementType, ServiceOrderStatus } from '@/types/api';

export type BadgeTone = 'green' | 'amber' | 'blue' | 'red' | 'neutral';

const TONES: Record<BadgeTone, { bg: string; text: string }> = {
  green: { bg: colors.badgeInUseBg, text: colors.badgeInUseText },
  amber: { bg: colors.badgeMaintenanceBg, text: colors.badgeMaintenanceText },
  blue: { bg: colors.badgeInStockBg, text: colors.badgeInStockText },
  red: { bg: colors.errorBg, text: colors.errorText },
  neutral: { bg: colors.surface, text: colors.textSecondary },
};

export function StatusBadge({ label, tone }: { label: string; tone: BadgeTone }) {
  const palette = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const ASSET_STATUS: Record<AssetStatus, { label: string; tone: BadgeTone }> = {
  available: { label: 'Em estoque', tone: 'blue' },
  in_use: { label: 'Em uso', tone: 'green' },
  maintenance: { label: 'Em manutenção', tone: 'amber' },
  discarded: { label: 'Descartado', tone: 'red' },
};

const ORDER_STATUS: Record<ServiceOrderStatus, { label: string; tone: BadgeTone }> = {
  open: { label: 'Aberta', tone: 'blue' },
  in_progress: { label: 'Em andamento', tone: 'amber' },
  finished: { label: 'Concluída', tone: 'green' },
  canceled: { label: 'Cancelada', tone: 'red' },
};

const MOVEMENT_LABEL: Record<MovementType, { label: string; tone: BadgeTone }> = {
  delivery: { label: 'Entrega', tone: 'green' },
  return: { label: 'Devolução', tone: 'blue' },
  transfer: { label: 'Transferência', tone: 'blue' },
  disposal: { label: 'Descarte', tone: 'red' },
};

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  const config = ASSET_STATUS[status];
  return <StatusBadge label={config.label} tone={config.tone} />;
}

export function ServiceOrderStatusBadge({ status }: { status: ServiceOrderStatus }) {
  const config = ORDER_STATUS[status];
  return <StatusBadge label={config.label} tone={config.tone} />;
}

export function MovementTypeBadge({ type }: { type: MovementType }) {
  const config = MOVEMENT_LABEL[type];
  return <StatusBadge label={config.label} tone={config.tone} />;
}

export function movementTypeLabel(type: MovementType): string {
  return MOVEMENT_LABEL[type].label;
}

export function serviceOrderStatusLabel(status: ServiceOrderStatus): string {
  return ORDER_STATUS[status].label;
}

export function assetStatusLabel(status: AssetStatus): string {
  return ASSET_STATUS[status].label;
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  text: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: fontFamily.bodyMedium,
  },
});
