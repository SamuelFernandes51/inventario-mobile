import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Sheet } from '@/components/ui/Sheet';
import { StatusBadge, AssetStatusBadge, MovementTypeBadge } from '@/components/ui/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useToast } from '@/components/ui/Toast';
import { useAsync } from '@/hooks/useAsync';
import { usePermissions } from '@/hooks/usePermissions';
import { getAsset, getPublicAsset } from '@/services/assets';
import { listUsers } from '@/services/users';
import { createMovement } from '@/services/movements';
import { createServiceOrder } from '@/services/serviceOrders';
import { getErrorMessage, resolveMediaUrl } from '@/lib/http';
import { allowedMovementTypes, MOVEMENT_RULES } from '@/lib/assetRules';
import { categoryIcon } from '@/lib/assetVisuals';
import { formatCurrency, formatDate } from '@/lib/format';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import type {
  AssetStatus,
  MovementType,
  PublicAsset,
  UserListItem,
} from '@/types/api';

type AssetView = {
  assetId: number;
  name: string;
  assetTag: string | null;
  serialNumber: string;
  model: string;
  description: string;
  categoryName: string;
  location: string;
  currentSector: string;
  pictureUrl: string | null;
  status: AssetStatus;
  ownerName: string | null;
  ownerId: number | null;
  purchaseDate: string | null;
  warrantyDate: string | null;
  purchaseValue: number | null;
  hasActiveServiceOrder: boolean;
};

function fromPrivate(
  asset: Awaited<ReturnType<typeof getAsset>>,
  users: UserListItem[],
): AssetView {
  const owner = asset.ownerId === null ? null : users.find((user) => user.userId === asset.ownerId);
  return {
    assetId: asset.assetId,
    name: asset.name,
    assetTag: asset.assetTag,
    serialNumber: asset.serialNumber,
    model: asset.model,
    description: asset.description,
    categoryName: asset.category?.name ?? '—',
    location: asset.location,
    currentSector: asset.currentSector,
    pictureUrl: asset.pictureUrl,
    status: asset.status,
    ownerName: owner?.username ?? null,
    ownerId: asset.ownerId,
    purchaseDate: asset.purchaseDate,
    warrantyDate: asset.warrantyDate,
    purchaseValue: asset.purchaseValue,
    hasActiveServiceOrder: asset.hasActiveServiceOrder,
  };
}

function fromPublic(asset: PublicAsset): AssetView {
  return {
    assetId: 0,
    name: asset.name,
    assetTag: null,
    serialNumber: asset.serialNumber,
    model: asset.model,
    description: asset.description,
    categoryName: asset.category?.name ?? '—',
    location: asset.location,
    currentSector: asset.currentSector,
    pictureUrl: asset.pictureUrl,
    status: asset.status,
    ownerName: asset.owner?.username ?? null,
    ownerId: null,
    purchaseDate: asset.purchaseDate,
    warrantyDate: asset.warrantyDate,
    purchaseValue: asset.purchaseValue,
    hasActiveServiceOrder: false,
  };
}

export default function AssetDetailScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const assetId = Number(rawId);

  const { canManageAssets, canCreateMovement, canCreateServiceOrder } = usePermissions();
  const canSeePrivate = canManageAssets;

  const { data: asset, loading, error, reload } = useAsync<AssetView>(async () => {
    if (!Number.isFinite(assetId) || assetId <= 0) {
      throw new Error('Equipamento inválido.');
    }
    if (canSeePrivate) {
      const [detail, users] = await Promise.all([
        getAsset(assetId),
        listUsers().catch((): UserListItem[] => []),
      ]);
      return fromPrivate(detail, users);
    }
    const detail = await getPublicAsset(assetId);
    return { ...fromPublic(detail), assetId };
  }, `asset-${assetId}-${canSeePrivate ? 'private' : 'public'}`);

  const { data: users } = useAsync<UserListItem[]>(
    async () => (canSeePrivate ? listUsers() : Promise.resolve([])),
    `users-${canSeePrivate ? 'on' : 'off'}`,
  );

  const [movementOpen, setMovementOpen] = useState(false);
  const [movementType, setMovementType] = useState<MovementType>('delivery');
  const [ownerId, setOwnerId] = useState<number | null>(null);
  const [observation, setObservation] = useState('');
  const [movementError, setMovementError] = useState<string | null>(null);
  const [movementSubmitting, setMovementSubmitting] = useState(false);

  const [orderOpen, setOrderOpen] = useState(false);
  const [orderDescription, setOrderDescription] = useState('');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSubmitting, setOrderSubmitting] = useState(false);

  const allowedTypes = useMemo(
    () => (asset ? allowedMovementTypes(asset.status) : []),
    [asset],
  );

  const picture = resolveMediaUrl(asset?.pictureUrl ?? null);

  const openMovement = () => {
    if (!asset || allowedTypes.length === 0) return;
    setMovementType(allowedTypes[0]);
    setOwnerId(null);
    setObservation('');
    setMovementError(null);
    setMovementOpen(true);
  };

  const requiresOwner = MOVEMENT_RULES[movementType].needsOwner;

  const submitMovement = async () => {
    if (!asset || movementSubmitting) return;
    setMovementError(null);

    if (requiresOwner && ownerId === null) {
      setMovementError('Selecione o responsável pelo ativo.');
      return;
    }

    setMovementSubmitting(true);
    try {
      await createMovement({
        assetId: asset.assetId,
        typeOf: movementType,
        ownerId: requiresOwner ? ownerId : null,
        observation: observation.trim().length > 0 ? observation.trim() : undefined,
      });
      setMovementOpen(false);
      showToast('Movimentação registrada com sucesso.', 'success');
      reload();
    } catch (submitError) {
      setMovementError(getErrorMessage(submitError));
    } finally {
      setMovementSubmitting(false);
    }
  };

  const submitOrder = async () => {
    if (!asset || orderSubmitting) return;
    setOrderError(null);

    if (orderDescription.trim().length < 5) {
      setOrderError('Descreva o problema com pelo menos 5 caracteres.');
      return;
    }

    setOrderSubmitting(true);
    try {
      await createServiceOrder({
        assetId: asset.assetId,
        description: orderDescription.trim(),
      });
      setOrderOpen(false);
      setOrderDescription('');
      showToast('Ordem de serviço aberta com sucesso.', 'success');
      reload();
    } catch (submitError) {
      setOrderError(getErrorMessage(submitError));
    } finally {
      setOrderSubmitting(false);
    }
  };

  return (
    <Screen contentStyle={styles.content}>
      <ScreenHeader
        showBack
        onBack={() => router.back()}
        eyebrow="EQUIPAMENTO"
        title={asset?.name ?? 'Detalhes'}
        subtitle={asset?.assetTag ? `Patrimônio ${asset.assetTag}` : undefined}
      />

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !asset ? (
        <LoadingState label="Carregando equipamento..." />
      ) : !asset ? (
        <EmptyState title="Equipamento não encontrado" />
      ) : (
        <>
          <View style={styles.hero}>
            {picture ? (
              <Image
                source={{ uri: picture }}
                style={styles.heroImage}
                contentFit="cover"
                transition={200}
              />
            ) : (
              <View style={styles.heroPlaceholder}>
                <Feather
                  name={categoryIcon(asset.categoryName)}
                  size={40}
                  color={colors.accentIcon}
                />
              </View>
            )}

            <View style={styles.heroBadges}>
              <AssetStatusBadge status={asset.status} />
              {asset.hasActiveServiceOrder ? (
                <StatusBadge label="OS aberta" tone="amber" />
              ) : null}
              {asset.ownerName ? (
                <StatusBadge label={`Com ${asset.ownerName}`} tone="neutral" />
              ) : null}
            </View>
          </View>

          {asset.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Descrição</Text>
              <Text style={styles.paragraph}>{asset.description}</Text>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações</Text>
            <View style={styles.infoCard}>
              <InfoRow label="Categoria" value={asset.categoryName} />
              <InfoRow label="Modelo" value={asset.model} />
              <InfoRow label="Nº de série" value={asset.serialNumber} />
              <InfoRow label="Localização" value={asset.location} />
              <InfoRow label="Setor" value={asset.currentSector} />
              <InfoRow label="Responsável" value={asset.ownerName ?? 'Sem responsável'} />
              <InfoRow label="Data de aquisição" value={formatDate(asset.purchaseDate)} />
              <InfoRow label="Garantia até" value={formatDate(asset.warrantyDate)} />
              <InfoRow label="Valor de compra" value={formatCurrency(asset.purchaseValue)} last />
            </View>
          </View>

          <View style={styles.qrCard}>
            <View style={styles.qrIcon}>
              <Feather name="grid" size={18} color={colors.accentIcon} />
            </View>
            <View style={styles.qrText}>
              <Text style={styles.qrTitle}>Etiqueta QR</Text>
              <Text style={styles.qrDescription}>
                A etiqueta do patrimônio é gerada pelo sistema web do inventário.
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            {canCreateMovement && allowedTypes.length > 0 ? (
              <Button
                label="Movimentar ativo"
                onPress={openMovement}
                leftIcon={<Feather name="repeat" size={16} color={colors.textOnColor} />}
              />
            ) : null}

            {canCreateServiceOrder && asset.status !== 'discarded' && !asset.hasActiveServiceOrder ? (
              <Button
                label="Abrir ordem de serviço"
                variant="outline"
                onPress={() => {
                  setOrderError(null);
                  setOrderOpen(true);
                }}
                leftIcon={<Feather name="tool" size={16} color={colors.textPrimary} />}
              />
            ) : null}
          </View>
        </>
      )}

      <Sheet
        visible={movementOpen}
        title="Movimentar ativo"
        onClose={() => setMovementOpen(false)}
        footer={
          <Button
            label="Registrar movimentação"
            onPress={submitMovement}
            loading={movementSubmitting}
          />
        }
      >
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Tipo de movimentação</Text>
          <View style={styles.typeList}>
            {allowedTypes.map((type) => {
              const active = type === movementType;
              return (
                <Pressable
                  key={type}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={MOVEMENT_RULES[type].label}
                  onPress={() => {
                    setMovementType(type);
                    setMovementError(null);
                  }}
                  style={[styles.typeOption, active && styles.typeOptionActive]}
                >
                  <View style={styles.typeOptionHeader}>
                    <MovementTypeBadge type={type} />
                    {active ? (
                      <Feather name="check-circle" size={16} color={colors.mint} />
                    ) : null}
                  </View>
                  <Text style={styles.typeDescription}>
                    {MOVEMENT_RULES[type].description}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {requiresOwner ? (
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Novo responsável *</Text>
            {(users ?? []).length === 0 ? (
              <Text style={styles.hint}>Nenhum usuário disponível para seleção.</Text>
            ) : (
              <View style={styles.ownerList}>
                {(users ?? []).map((user) => {
                  const active = user.userId === ownerId;
                  return (
                    <Pressable
                      key={user.userId}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={user.username}
                      onPress={() => {
                        setOwnerId(user.userId);
                        setMovementError(null);
                      }}
                      style={[styles.ownerOption, active && styles.ownerOptionActive]}
                    >
                      <Feather
                        name={active ? 'check-circle' : 'circle'}
                        size={16}
                        color={active ? colors.mint : colors.textSecondary}
                      />
                      <Text style={styles.ownerName}>{user.username}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        ) : null}

        <Input
          label="Observação (opcional)"
          placeholder="Detalhe a movimentação"
          value={observation}
          onChangeText={setObservation}
          multiline
          numberOfLines={3}
          maxLength={500}
          style={styles.textArea}
        />

        {movementError ? <Text style={styles.formError}>{movementError}</Text> : null}
      </Sheet>

      <Sheet
        visible={orderOpen}
        title="Abrir ordem de serviço"
        onClose={() => setOrderOpen(false)}
        footer={
          <Button label="Abrir OS" onPress={submitOrder} loading={orderSubmitting} />
        }
      >
        <Text style={styles.hint}>
          Descreva o problema. O ativo passa para manutenção enquanto a OS estiver em
          andamento.
        </Text>
        <Input
          label="Descrição do problema *"
          placeholder="ex.: Notebook não liga após queda"
          value={orderDescription}
          onChangeText={setOrderDescription}
          multiline
          numberOfLines={4}
          maxLength={5000}
          style={styles.textArea}
        />
        {orderError ? <Text style={styles.formError}>{orderError}</Text> : null}
      </Sheet>
    </Screen>
  );
}

function InfoRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, !last && styles.infoRowBorder]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  hero: { gap: spacing.md, marginBottom: spacing.xl },
  heroImage: {
    width: '100%',
    height: 180,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  heroPlaceholder: {
    width: '100%',
    height: 140,
    borderRadius: radius.md,
    backgroundColor: colors.equipmentIconBg,
    borderWidth: 1,
    borderColor: colors.equipmentIconBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  section: { marginBottom: spacing.xl, gap: spacing.sm },
  sectionTitle: {
    ...typography.body,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
  },
  paragraph: { ...typography.bodySmall, color: colors.textSecondary },
  infoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.md,
  },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLabel: { ...typography.label, color: colors.textSecondary, flexShrink: 0 },
  infoValue: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
  qrCard: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  qrIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.equipmentIconBg,
    borderWidth: 1,
    borderColor: colors.equipmentIconBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrText: { flex: 1, gap: 2 },
  qrTitle: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
  },
  qrDescription: { ...typography.label, color: colors.textSecondary },
  actions: { gap: spacing.sm },
  fieldGroup: { gap: spacing.sm },
  fieldLabel: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodyMedium,
    color: colors.textSecondary,
  },
  typeList: { gap: spacing.sm },
  typeOption: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  typeOptionActive: {
    borderColor: colors.accentIcon,
    backgroundColor: colors.filterActiveBg,
  },
  typeOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeDescription: { ...typography.label, color: colors.textSecondary },
  ownerList: { gap: spacing.xs, maxHeight: 220 },
  ownerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  ownerOptionActive: {
    borderColor: colors.accentIcon,
    backgroundColor: colors.filterActiveBg,
  },
  ownerName: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    flex: 1,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  hint: { ...typography.label, color: colors.textSecondary },
  formError: {
    ...typography.label,
    color: colors.errorText,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
});

