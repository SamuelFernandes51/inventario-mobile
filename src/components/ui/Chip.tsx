import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';

type ChipProps = {
  label: string;
  count?: number;
  active?: boolean;
  onPress?: () => void;
};

export function Chip({ label, count, active = false, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={
        typeof count === 'number' ? `${label}, ${count} itens` : label
      }
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active && styles.active,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
      {typeof count === 'number' ? (
        <View style={[styles.counter, active && styles.counterActive]}>
          <Text style={[styles.count, active && styles.countActive]}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexGrow: 0,
    flexShrink: 0,
    gap: spacing.sm,
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  active: {
    backgroundColor: colors.filterActiveBg,
    borderColor: colors.accentIcon,
  },
  pressed: { opacity: 0.85 },
  label: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  labelActive: {
    fontFamily: fontFamily.bodyMedium,
  },
  counter: {
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  counterActive: { backgroundColor: colors.primaryFill },
  count: {
    ...typography.label,
    color: colors.textSecondary,
  },
  countActive: {
    color: colors.textOnColor,
    fontFamily: fontFamily.bodyMedium,
  },
});
