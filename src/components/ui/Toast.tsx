import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';

type ToastKind = 'error' | 'success' | 'info';

type ToastState = {
  id: number;
  message: string;
  kind: ToastKind;
};

type ToastContextValue = {
  showToast: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION = 4000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counterRef = useRef(0);
  const insets = useSafeAreaInsets();

  const showToast = useCallback((message: string, kind: ToastKind = 'error') => {
    counterRef.current += 1;
    setToast({ id: counterRef.current, message, kind });
  }, []);

  useEffect(() => {
    if (!toast) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setToast(null), TOAST_DURATION);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [toast]);

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View pointerEvents="none" style={[styles.wrapper, { top: insets.top + spacing.sm }]}>
          <View
            style={[
              styles.toast,
              toast.kind === 'error' && styles.error,
              toast.kind === 'success' && styles.success,
              toast.kind === 'info' && styles.info,
            ]}
          >
            <Text style={styles.message}>{toast.message}</Text>
          </View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast deve ser usado dentro de ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    zIndex: 1000,
  },
  toast: {
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  error: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  success: {
    backgroundColor: colors.badgeInUseBg,
    borderColor: colors.badgeInUseText,
  },
  info: {
    backgroundColor: colors.filterActiveBg,
    borderColor: colors.accentIcon,
  },
  message: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textPrimary,
  },
});
