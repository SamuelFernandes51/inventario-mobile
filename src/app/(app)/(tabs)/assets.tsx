import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/input';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateViews';
import { AssetCard } from '@/components/assets/AssetCard';
import { AssetCreateForm } from '@/components/assets/AssetCreateForm';
import { Sheet } from '@/components/ui/Sheet';
import { useAsync } from '@/hooks/useAsync';
import { usePermissions } from '@/hooks/usePermissions';
import { listAssets } from '@/services/assets';
import { colors, fontFamily, spacing, typography } from '@/theme';
import type { AssetStatus } from '@/types/api';

type FilterKey = 'all' | AssetStatus;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'available', label: 'Em estoque' },
  { key: 'in_use', label: 'Em uso' },
  { key: 'maintenance', label: 'Manutenção' },
  { key: 'discarded', label: 'Descartados' },
];

export default function AssetsScreen() {
  const router = useRouter();
  const { canManageAssets } = usePermissions();
  const { data, loading, error, reload } = useAsync(listAssets, 'assets');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [createOpen, setCreateOpen] = useState(false);

  const assets = useMemo(() => data ?? [], [data]);

  const counts = useMemo(() => {
    const base: Record<FilterKey, number> = {
      all: assets.length,
      available: 0,
      in_use: 0,
      maintenance: 0,
      discarded: 0,
    };
    for (const asset of assets) {
      base[asset.status] += 1;
    }
    return base;
  }, [assets]);

  const visibleAssets = useMemo(() => {
    const term = search.trim().toLowerCase();
    return assets.filter((asset) => {
      if (filter !== 'all' && asset.status !== filter) return false;
      if (term.length === 0) return true;
      return [asset.name, asset.assetTag, asset.serialNumber, asset.model, asset.location, asset.currentSector, asset.category?.name]
        .filter((value): value is string => typeof value === 'string')
        .some((value) => value.toLowerCase().includes(term));
    });
  }, [assets, filter, search]);

  const isFiltering = search.trim().length > 0 || filter !== 'all';

  return (
    <Screen
      edges={['top']}
      refreshing={loading && data !== null}
      onRefresh={reload}
      contentStyle={styles.content}
    >
      <ScreenHeader
        eyebrow="INVENTÁRIO"
        title="Equipamentos"
        subtitle={
          data
            ? `${counts.all} ${counts.all === 1 ? 'ativo cadastrado' : 'ativos cadastrados'}`
            : 'Carregando ativos...'
        }
        rightActions={
          canManageAssets ? (
            <IconButton
              accessibilityLabel="Cadastrar novo ativo"
              onPress={() => setCreateOpen(true)}
              icon={<Feather name="plus" size={22} color={colors.accentTitle} />}
              style={styles.addButton}
            />
          ) : null
        }
      />

      <Input
        placeholder="Buscar por nome, patrimônio ou série"
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        autoCorrect={false}
        leftIcon={<Feather name="search" size={18} color={colors.textSecondary} />}
        rightSlot={
          search.length > 0 ? (
            <IconButton
              accessibilityLabel="Limpar busca"
              onPress={() => setSearch('')}
              icon={<Feather name="x" size={16} color={colors.textSecondary} />}
              size={28}
            />
          ) : null
        }
      />

      <View style={styles.filtersWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((item) => (
            <Chip
              key={item.key}
              label={item.label}
              count={counts[item.key]}
              active={filter === item.key}
              onPress={() => setFilter(item.key)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Resultados</Text>
        <Text style={styles.listCount}>
          {visibleAssets.length}{' '}
          {visibleAssets.length === 1 ? 'equipamento' : 'equipamentos'}
        </Text>
      </View>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && data === null ? (
        <LoadingState label="Buscando equipamentos..." />
      ) : visibleAssets.length === 0 ? (
        <EmptyState
          icon={<Feather name={isFiltering ? 'search' : 'box'} size={22} color={colors.accentIcon} />}
          title={isFiltering ? 'Nenhum resultado encontrado' : 'Nenhum ativo cadastrado'}
          description={
            isFiltering
              ? 'Ajuste a busca ou os filtros para encontrar o equipamento.'
              : 'Cadastre o primeiro equipamento para começar o inventário.'
          }
          actionLabel={
            isFiltering ? 'Limpar filtros' : canManageAssets ? 'Cadastrar ativo' : undefined
          }
          onAction={
            isFiltering
              ? () => {
                  setSearch('');
                  setFilter('all');
                }
              : canManageAssets
                ? () => setCreateOpen(true)
                : undefined
          }
        />
      ) : (
        visibleAssets.map((asset) => (
          <AssetCard
            key={asset.assetId}
            asset={asset}
            onPress={() =>
              router.push({ pathname: '/asset/[id]', params: { id: String(asset.assetId) } })
            }
          />
        ))
      )}

      <Sheet
        visible={createOpen}
        title="Cadastrar ativo"
        onClose={() => setCreateOpen(false)}
      >
        {createOpen ? (
          <AssetCreateForm
            onSaved={() => {
              setCreateOpen(false);
              reload();
            }}
          />
        ) : null}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  addButton: {
    backgroundColor: colors.filterActiveBg,
    borderWidth: 1,
    borderColor: colors.accentIcon,
  },
  filtersWrapper: {
    height: spacing.xxl + spacing.md,
    flexGrow: 0,
    flexShrink: 0,
    justifyContent: 'center',
  },
  filtersScroll: { height: spacing.xxl + spacing.md, flexGrow: 0, flexShrink: 0 },
  filters: {
    alignItems: 'center',
    flexGrow: 0,
    gap: spacing.sm,
    paddingRight: spacing.xl,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  listTitle: {
    ...typography.body,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
  },
  listCount: {
    ...typography.label,
    color: colors.textSecondary,
  },
});

