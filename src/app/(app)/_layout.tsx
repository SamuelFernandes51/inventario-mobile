import { Redirect, Stack } from 'expo-router';
import { colors } from '@/theme';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingState } from '@/components/ui/StateViews';
import { Screen } from '@/components/ui/Screen';

export default function AppLayout() {
  const { status } = useAuth();

  if (status === 'restoring') {
    return (
      <Screen scroll={false} contentStyle={{ justifyContent: 'center' }}>
        <LoadingState label="Carregando sua sessão..." />
      </Screen>
    );
  }

  if (status === 'unauthenticated') {
    return <Redirect href="/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="asset/[id]" />
    </Stack>
  );
}
