import { useState, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';

export type InputProps = TextInputProps & {
  label?: string;
  error?: string | null;
  required?: boolean;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

export function Input({
  label,
  error,
  required = false,
  leftIcon,
  rightSlot,
  containerStyle,
  onFocus,
  onBlur,
  style,
  editable = true,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={containerStyle}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      <View
        style={[
          styles.box,
          focused && styles.boxFocused,
          !!error && styles.boxError,
          !editable && styles.boxDisabled,
        ]}
      >
        {leftIcon ? <View style={styles.left}>{leftIcon}</View> : null}
        <TextInput
          {...rest}
          editable={editable}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, style]}
        />
        {rightSlot ? <View style={styles.right}>{rightSlot}</View> : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  required: { color: colors.errorText },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
  },
  boxFocused: { borderColor: colors.focusRing },
  boxError: { borderColor: colors.errorBorder },
  boxDisabled: { opacity: 0.6 },
  left: { alignItems: 'center', justifyContent: 'center' },
  right: { alignItems: 'center', justifyContent: 'center' },
  input: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  error: {
    ...typography.label,
    color: colors.errorText,
    marginTop: spacing.xs,
  },
});
