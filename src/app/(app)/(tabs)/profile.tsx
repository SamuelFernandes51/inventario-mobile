import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { usePermissions } from '@/hooks/usePermissions';
import { resolveMediaUrl } from '@/lib/http';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';

const ROLE_LABEL: Record<string, string> = {
  Admin: 'Administrador',
  SuperAdmin: 'Super administrador',
  Operador: 'Operador',
  Visualizador: 'Visualizador',
};

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { roles, isViewer, canManageAssets, canManageServiceOrders } = usePermissions();

  const picture = resolveMediaUrl(user?.pictureUrl ?? null);
  const initials = (user?.username ?? '?').slice(0, 2).toUpperCase();

  const confirmSignOut = () => {
    Alert.alert('Sair da conta', 'Deseja encerrar a sessão neste dispositivo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          void signOut().then(() => router.replace('/login'));
        },
      },
    ]);
  };

  return (
    <Screen edges={['top']} contentStyle={styles.content}>
      <ScreenHeader eyebrow="CONTA" title="Perfil" />

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          {picture ? (
            <Image source={{ uri: picture }} style={styles.avatarImage} contentFit="cover" />
          ) : (
            <Text style={styles.avatarText}>{initials}</Text>
          )}
        </View>

        <View style={styles.identity}>
          <Text style={styles.username} numberOfLines={1}>
            {user?.username ?? 'Usuário'}
          </Text>
          <Text style={styles.userId}>ID #{user?.sub ?? '—'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Perfis de acesso</Text>
        <View style={styles.badgeRow}>
          {roles.length === 0 ? (
            <StatusBadge label="Sem perfil" tone="neutral" />
          ) : (
            roles.map((role) => (
              <StatusBadge
                key={role}
                label={ROLE_LABEL[role] ?? role}
                tone={role === 'Visualizador' ? 'neutral' : role === 'Operador' ? 'blue' : 'green'}
              />
            ))
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>O que você pode fazer</Text>
        <View style={styles.permissionsCard}>
          <PermissionRow
            label="Consultar equipamentos"
            allowed
            description="Ver ativos, localização e responsáveis."
          />
          <PermissionRow
            label="Movimentar e cadastrar ativos"
            allowed={canManageAssets}
            description="Entregas, devoluções, transferências e novos cadastros."
            last={isViewer}
          />
          {!isViewer ? (
            <PermissionRow
              label="Gerenciar ordens de serviço"
              allowed={canManageServiceOrders}
              description="Assumir, concluir e cancelar OS."
              last
            />
          ) : null}
        </View>
      </View>

      {canManageAssets ? (
        <Button
          label="Cadastrar novo ativo"
          variant="outline"
          onPress={() => router.push('/new-asset')}
          leftIcon={<Feather name="plus" size={16} color={colors.textPrimary} />}
        />
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aplicativo</Text>
        <View style={styles.aboutCard}>
          <AboutRow icon="smartphone" label="Versão" value={Constants.expoConfig?.version ?? '1.0.0'} />
          <AboutRow icon="shield" label="Sessão" value="Token seguro no dispositivo" />
          <AboutRow icon="info" label="Inventário Tijuca" value="Gestão de ativos de TI" last />
        </View>
      </View>

      <Button
        label="Sair da conta"
        variant="danger"
        onPress={confirmSignOut}
        leftIcon={<Feather name="log-out" size={16} color={colors.errorText} />}
      />
    </Screen>
  );
}

function PermissionRow({
  label,
  description,
  allowed,
  last = false,
}: {
  label: string;
  description: string;
  allowed: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.permissionRow, !last && styles.rowBorder]}>
      <View style={[styles.permissionIcon, allowed ? styles.allowed : styles.denied]}>
        <Feather
          name={allowed ? 'check' : 'minus'}
          size={14}
          color={allowed ? colors.badgeInUseText : colors.textSecondary}
        />
      </View>
      <View style={styles.permissionText}>
        <Text style={styles.permissionLabel}>{label}</Text>
        <Text style={styles.permissionDescription}>{description}</Text>
      </View>
    </View>
  );
}

function AboutRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: 'smartphone' | 'shield' | 'info';
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.aboutRow, !last && styles.rowBorder]}>
      <Feather name={icon} size={16} color={colors.textSecondary} />
      <Text style={styles.aboutLabel}>{label}</Text>
      <Text style={styles.aboutValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl, gap: spacing.lg },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.equipmentIconBg,
    borderWidth: 1,
    borderColor: colors.equipmentIconBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: {
    fontFamily: fontFamily.title,
    fontSize: 22,
    color: colors.accentIcon,
  },
  identity: { flex: 1, gap: 2 },
  username: {
    ...typography.title,
    fontFamily: fontFamily.title,
    color: colors.textPrimary,
  },
  userId: { ...typography.label, color: colors.textSecondary },
  section: { gap: spacing.sm },
  sectionTitle: {
    ...typography.body,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  permissionsCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  permissionIcon: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  allowed: { backgroundColor: colors.badgeInUseBg },
  denied: { backgroundColor: colors.background },
  permissionText: { flex: 1, gap: 2 },
  permissionLabel: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textPrimary,
  },
  permissionDescription: { ...typography.label, color: colors.textSecondary },
  aboutCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  aboutLabel: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },
  aboutValue: {
    ...typography.label,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textPrimary,
    flexShrink: 1,
    textAlign: 'right',
  },
});
