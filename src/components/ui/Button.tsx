import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, fontFamily, radius, spacing, typography } from "@/theme";

export type ButtonVariant = "primary" | "success" | "outline" | "ghost" | "danger";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: "md" | "sm";
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const tone = VARIANTS[variant];
  const isSmall = size === "sm";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isSmall && styles.small,
        tone.container,
        pressed && !isDisabled && tone.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={tone.spinner} />
      ) : (
        <>
          {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
          <Text style={[styles.label, isSmall && styles.labelSmall, tone.label]}>{label}</Text>
          {rightIcon ? <View style={styles.icon}>{rightIcon}</View> : null}
        </>
      )}
    </Pressable>
  );
}

const VARIANTS: Record<
  ButtonVariant,
  { container: ViewStyle; pressed: ViewStyle; label: { color: string }; spinner: string }
> = {
  primary: {
    container: { backgroundColor: colors.primaryFill, borderColor: colors.primaryFill },
    pressed: { backgroundColor: colors.primaryFill, opacity: 0.82 },
    label: { color: colors.textOnColor },
    spinner: colors.textOnColor,
  },
  success: {
    container: { backgroundColor: colors.mint, borderColor: colors.mint },
    pressed: { backgroundColor: colors.mintHover, borderColor: colors.mintHover },
    label: { color: colors.mintText },
    spinner: colors.mintText,
  },
  outline: {
    container: { backgroundColor: "transparent", borderColor: colors.borderStrong },
    pressed: { backgroundColor: colors.secondaryButtonHover },
    label: { color: colors.textPrimary },
    spinner: colors.textPrimary,
  },
  ghost: {
    container: { backgroundColor: "transparent", borderColor: "transparent" },
    pressed: { backgroundColor: colors.secondaryButtonHover },
    label: { color: colors.accentTitle },
    spinner: colors.accentTitle,
  },
  danger: {
    container: { backgroundColor: colors.errorBg, borderColor: colors.errorBorder },
    pressed: { backgroundColor: colors.errorBg, opacity: 0.82 },
    label: { color: colors.errorText },
    spinner: colors.errorText,
  },
};

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  small: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  disabled: { opacity: 0.5 },
  label: {
    ...typography.body,
    fontFamily: fontFamily.bodySemiBold,
  },
  labelSmall: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodySemiBold,
  },
  icon: { marginTop: 1 },
});
