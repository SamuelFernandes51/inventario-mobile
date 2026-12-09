import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { colors, fontFamily, radius, spacing, typography } from "@/theme";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  rightIcon?: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  rightIcon,
  disabled = false,
  style,
}: ButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        pressed && !disabled && (isPrimary ? styles.primaryPressed : styles.secondaryPressed),
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          isPrimary ? styles.labelPrimary : styles.labelSecondary,
        ]}
      >
        {label}
      </Text>
      {rightIcon ? <View style={styles.icon}>{rightIcon}</View> : null}
    </Pressable>
  );
}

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
  primary: {
    backgroundColor: colors.mint,
    borderColor: colors.mint,
  },
  primaryPressed: {
    backgroundColor: colors.mintHover,
    borderColor: colors.mintHover,
  },
  secondary: {
    backgroundColor: "transparent",
    borderColor: colors.borderStrong,
  },
  secondaryPressed: {
    backgroundColor: colors.secondaryButtonHover,
  },
  disabled: { opacity: 0.5 },
  label: {
    ...typography.body,
    fontFamily: fontFamily.bodySemiBold,
  },
  labelPrimary: { color: colors.mintText },
  labelSecondary: { color: colors.textPrimary },
  icon: { marginTop: 1 },
});