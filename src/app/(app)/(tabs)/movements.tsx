import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Sheet } from '@/components/ui/Sheet';
import { ActivityCard } from '@/components/movements/ActivityCard';
import {
  MovementTypeBadge,
  ServiceOrderStatusBadge,
} from '@/components/ui/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useToast } from '@/components/ui/Toast';
import { useAsync } from '@/hooks/useAsync';
import { usePermissions } from '@/hooks/usePermissions';
import { listAllMovements } from '@/services/movements';
import {
  cancelServiceOrder,
  finishServiceOrder,
  listServiceOrders,
  takeServiceOrder,
  type FinishServiceOrderPayload,
} from '@/services/serviceOrders';
import { getErrorMessage } from '@/lib/http';
import { formatDateTime, parseCurrencyToNumber } from '@/lib/format';
import { MOVEMENT_RULES } from '@/lib/assetRules';
import { colors, radius, spacing, typography } from '@/theme';
import type { Movement, ServiceOrder } from '@/types/api';

type TabKey = 'recent' | 'pending' | 'done';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'recent', label: 'Recentes' },
  { key: 'pending', label: 'Pendentes' },
  { key: 'done', label: 'Concluídas' },
];

const DESTINATIONS: { value: FinishServiceOrderPayload['assetDestiny']; label: string }[] = [
  { value: 'available', label: 'Em estoque' },
  { value: 'in_use', label: 'Em uso' },
  { value: 'discarded', label: 'Descartado' },
];

const MOVEMENT_ICON: Record<Movement['movementType'], 'repeat' | 'download' | 'shuffle' | 'trash-2'> = {
  delivery: 'repeat',
  return: 'download',
  transfer: 'shuffle',
  disposal: 'trash-2',
};

const MOVEMENT_TONE: Record<Movement['movementType'], 'mint' | 'blue' | 'amber'> = {
  delivery: 'mint',
  return: 'blue',
  transfer: 'blue',
  disposal: 'amber',
};

export default function MovementsScreen() {
  const { showToast } = useToast();
  const { canManageServiceOrders } = usePermissions();

  const movements = useAsync(listAllMovements, 'movements');
  const orders = useAsync(() => listServiceOrders('ALL'), 'service-orders');

  const [tab, setTab] = useState<TabKey>('recent');

  const recent = movements.data ?? [];
  const allOrders = useMemo(() => orders.data ?? [], [orders.data]);

  const pendingOrders = useMemo(
    () => allOrders.filter((order) => order.status === 'open' || order.status === 'in_progress'),
    [allOrders],
  );

  const doneOrders = useMemo(
    () =>
      allOrders
        .filter((order) => order.status === 'finished' || order.status === 'canceled')
        .sort((a, b) => {
          const dateA = new Date(a.finishedAt ?? a.createdAt).getTime();
          const dateB = new Date(b.finishedAt ?? b.createdAt).getTime();
          return dateB - dateA;
        }),
    [allOrders],
  );

  const [busyId, setBusyId] = useState<number | null>(null);

  const [finishTarget, setFinishTarget] = useState<ServiceOrder | null>(null);
  const [destination, setDestination] =
    useState<FinishServiceOrderPayload['assetDestiny']>('available');
  const [finishObservation, setFinishObservation] = useState('');
  const [finishCost, setFinishCost] = useState('');
  const [finishError, setFinishError] = useState<string | null>(null);

  const [cancelTarget, setCancelTarget] = useState<ServiceOrder | null>(null);
  const [cancelDescription, setCancelDescription] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);

  const reloadAll = () => {
    movements.reload();
    orders.reload();
  };

  const handleTake = async (order: ServiceOrder) => {
    if (busyId !== null) return;
    setBusyId(order.id);
    try {
      await takeServiceOrder(order.id);
      showToast('Ordem de serviço assumida.', 'success');
      reloadAll();
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const openFinish = (order: ServiceOrder) => {
    setFinishTarget(order);
    setDestination('available');
    setFinishObservation('');
    setFinishCost('');
    setFinishError(null);
  };

  const submitFinish = async () => {
    if (!finishTarget || busyId !== null) return;
    setFinishError(null);

    const cost = finishCost.trim().length > 0 ? parseCurrencyToNumber(finishCost) : null;
    if (finishCost.trim().length > 0 && cost === null) {
      setFinishError('Custo inválido. Use o formato 150,00.');
      return;
    }

    setBusyId(finishTarget.id);
    try {
      await finishServiceOrder(finishTarget.id, {
        assetDestiny: destination,
        observation: finishObservation.trim().length > 0 ? finishObservation.trim() : undefined,
        cost: cost ?? undefined,
      });
      setFinishTarget(null);
      showToast('Ordem de serviço concluída.', 'success');
      reloadAll();
    } catch (error) {
      setFinishError(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const submitCancel = async () => {
    if (!cancelTarget || busyId !== null) return;
    setCancelError(null);

    if (cancelDescription.trim().length < 5) {
      setCancelError('Descreva o motivo do cancelamento.');
      return;
    }

    setBusyId(cancelTarget.id);
    try {
      await cancelServiceOrder(cancelTarget.id, cancelDescription.trim());
      setCancelTarget(null);
      showToast('Ordem de serviço cancelada.', 'success');
      reloadAll();
    } catch (error) {
      setCancelError(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const loading = movements.loading || orders.loading;
  const error = movements.error ?? orders.error;

  const counts: Record<TabKey, number> = {
    recent: recent.length,
    pending: pendingOrders.length,
    done: doneOrders.length,
  };

  return (
    <Screen
      edges={['top']}
      refreshing={loading && (movements.data !== null || orders.data !== null)}
      onRefresh={reloadAll}
      contentStyle={styles.content}
    >
      <ScreenHeader
        eyebrow="ATIVIDADES"
        title="Movimentações"
        subtitle="Histórico de movimentações e ordens de serviço"
      />

      <View style={styles.tabs}>
        {TABS.map((item) => (
          <Chip
            key={item.key}
            label={item.label}
            count={counts[item.key]}
            active={tab === item.key}
            onPress={() => setTab(item.key)}
          />
        ))}
      </View>

      {error ? (
        <ErrorState message={error} onRetry={reloadAll} />
      ) : loading && movements.data === null && orders.data === null ? (
        <LoadingState label="Carregando atividades..." />
      ) : tab === 'recent' ? (
        recent.length === 0 ? (
          <EmptyState
            icon={<Feather name="activity" size={22} color={colors.accentIcon} />}
            title="Nenhuma movimentação registrada"
            description="As entregas, devoluções e transferências aparecerão aqui."
          />
        ) : (
          recent.map((movement) => (
            <ActivityCard
              key={movement.id}
              icon={MOVEMENT_ICON[movement.movementType]}
              tone={MOVEMENT_TONE[movement.movementType]}
              title={`${MOVEMENT_RULES[movement.movementType].label} · ${movement.asset.name}`}
              description={movement.observation}
              meta={
                movement.owner
                  ? `${movement.operator.username} → ${movement.owner.username}`
                  : movement.operator.username
              }
              timestamp={formatDateTime(movement.createdAt)}
              badge={<MovementTypeBadge type={movement.movementType} />}
            />
          ))
        )
      ) : tab === 'pending' ? (
        pendingOrders.length === 0 ? (
          <EmptyState
            icon={<Feather name="check-circle" size={22} color={colors.accentIcon} />}
            title="Nenhuma OS pendente"
            description="Não há ordens de serviço abertas ou em andamento."
          />
        ) : (
          pendingOrders.map((order) => (
            <ActivityCard
              key={order.id}
              icon="tool"
              tone={order.status === 'in_progress' ? 'amber' : 'blue'}
              title={order.asset.name}
              description={order.description}
              meta={order.requester ? `Solicitante: ${order.requester.nome}` : undefined}
              timestamp={`Aberta em ${formatDateTime(order.createdAt)}`}
              badge={<ServiceOrderStatusBadge status={order.status} />}
            >
              {canManageServiceOrders && order.status === 'open' ? (
                <Button
                  label="Assumir OS"
                  size="sm"
                  variant="outline"
                  loading={busyId === order.id}
                  onPress={() => handleTake(order)}
                />
              ) : null}

              {canManageServiceOrders && order.status === 'in_progress' ? (
                <>
                  <Button
                    label="Concluir"
                    size="sm"
                    variant="success"
                    onPress={() => openFinish(order)}
                  />
                  <Button
                    label="Cancelar"
                    size="sm"
                    variant="danger"
                    onPress={() => {
                      setCancelTarget(order);
                      setCancelDescription('');
                      setCancelError(null);
                    }}
                  />
                </>
              ) : null}
            </ActivityCard>
          ))
        )
      ) : doneOrders.length === 0 ? (
        <EmptyState
          icon={<Feather name="archive" size={22} color={colors.accentIcon} />}
          title="Nenhuma OS concluída"
          description="Ordens finalizadas ou canceladas aparecerão aqui."
        />
      ) : (
        doneOrders.map((order) => (
          <ActivityCard
            key={order.id}
            icon={order.status === 'finished' ? 'check' : 'x'}
            tone={order.status === 'finished' ? 'mint' : 'neutral'}
            title={order.asset.name}
            description={order.finishObservation ?? order.cancelDescription ?? order.description}
            meta={
              order.fechadoPor
                ? `Finalizada por ${order.fechadoPor.nome}`
                : order.tech
                  ? `Técnico: ${order.tech.nome}`
                  : undefined
            }
            timestamp={formatDateTime(order.finishedAt ?? order.createdAt)}
            badge={<ServiceOrderStatusBadge status={order.status} />}
          />
        ))
      )}

      <Sheet
        visible={finishTarget !== null}
        title="Concluir ordem de serviço"
        onClose={() => setFinishTarget(null)}
        footer={
          <Button
            label="Concluir OS"
            onPress={submitFinish}
            loading={busyId !== null && finishTarget !== null && busyId === finishTarget.id}
          />
        }
      >
        <Text style={styles.hint}>
          Escolha o destino do ativo depois da manutenção.
        </Text>

        <View style={styles.destinationRow}>
          {DESTINATIONS.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              active={destination === item.value}
              onPress={() => setDestination(item.value)}
            />
          ))}
        </View>

        <Input
          label="Observação (opcional)"
          placeholder="Descreva o serviço realizado"
          value={finishObservation}
          onChangeText={setFinishObservation}
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />

        <Input
          label="Custo (opcional)"
          placeholder="ex.: 150,00"
          value={finishCost}
          onChangeText={setFinishCost}
          keyboardType="numeric"
        />

        {finishError ? <Text style={styles.formError}>{finishError}</Text> : null}
      </Sheet>

      <Sheet
        visible={cancelTarget !== null}
        title="Cancelar ordem de serviço"
        onClose={() => setCancelTarget(null)}
        footer={
          <Button
            label="Cancelar OS"
            variant="danger"
            onPress={submitCancel}
            loading={busyId !== null && cancelTarget !== null && busyId === cancelTarget.id}
          />
        }
      >
        <Input
          label="Motivo do cancelamento *"
          placeholder="Explique por que a OS está sendo cancelada"
          value={cancelDescription}
          onChangeText={setCancelDescription}
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />
        {cancelError ? <Text style={styles.formError}>{cancelError}</Text> : null}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  hint: { ...typography.bodySmall, color: colors.textSecondary },
  destinationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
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

