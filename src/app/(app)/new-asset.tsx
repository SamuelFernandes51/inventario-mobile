import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { AssetCreateForm } from '@/components/assets/AssetCreateForm';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePermissions } from '@/hooks/usePermissions';
import { colors, spacing, typography } from '@/theme';

export default function NewAssetScreen() {
  const router = useRouter();
  const { canManageAssets } = usePermissions();

  return (
    <Screen contentStyle={styles.content}>
      <ScreenHeader
        showBack
        eyebrow="CADASTRO"
        title="Novo equipamento"
        subtitle="Campos com * são obrigatórios."
        onBack={() => router.back()}
      />
      {canManageAssets ? (
        <AssetCreateForm onSaved={() => router.replace('/assets')} />
      ) : (
        <Text style={styles.permissionText}>
          Seu perfil não tem permissão para cadastrar equipamentos.
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl, gap: spacing.lg },
  permissionText: { ...typography.body, color: colors.textSecondary },
});
