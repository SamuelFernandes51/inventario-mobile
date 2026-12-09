import { useState } from "react";
import { StyleSheet, Text, TextInput, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Screen } from "@/components/ui/Screen";
import { AssetCard, Asset, AssetStatus } from "@/components/assets/AssetCard";
import { colors, fontFamily, radius, spacing, typography } from "@/theme";

const MOCK_ASSETS: Asset[] = [
  { id: "1", name: "Notebook Dell Latitude", patrimony: "00412", location: "Sala de projetos", status: "in_use", type: "laptop" },
  { id: "2", name: "Monitor LG UltraWide", patrimony: "00386", location: "Bancada de TI", status: "maintenance", type: "monitor" },
  { id: "3", name: "Teclado Logitech K380", patrimony: "00507", location: "Almoxarifado", status: "in_stock", type: "periphery" },
  { id: "4", name: "Notebook Lenovo ThinkPad", patrimony: "00481", location: "Financeiro", status: "in_use", type: "laptop" },
  { id: "5", name: "Mouse Sem Fio Dell", patrimony: "00602", location: "Estoque Principal", status: "in_stock", type: "periphery" },
];

type FilterType = "all" | AssetStatus;

export default function AssetsScreen() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const counts = {
    all: MOCK_ASSETS.length,
    in_use: MOCK_ASSETS.filter(a => a.status === "in_use").length,
    maintenance: MOCK_ASSETS.filter(a => a.status === "maintenance").length,
    in_stock: MOCK_ASSETS.filter(a => a.status === "in_stock").length,
  };

  const filteredAssets = MOCK_ASSETS.filter(asset => {
    const matchesSearch = 
      asset.name.toLowerCase().includes(search.toLowerCase()) ||
      asset.patrimony.includes(search) ||
      asset.location.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = activeFilter === "all" || asset.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  return (
    <Screen>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.eyebrow}>INVENTÁRIO TIJUCA</Text>
        <Text style={styles.title}>Equipamentos</Text>
        <Text style={styles.subtitle}>Consulte os ativos e veja onde estão.</Text>
      </View>

      {/* Barra de Busca */}
      <View style={styles.searchContainer}>
        <Feather name="search" size={18} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Nome, patrimônio ou local"
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Filtros por Status */}
      <View style={styles.filtersGrid}>
        <FilterButton 
          label="Todos" 
          count={counts.all} 
          active={activeFilter === "all"} 
          onPress={() => setActiveFilter("all")} 
        />
        <FilterButton 
          label="Em uso" 
          count={counts.in_use} 
          active={activeFilter === "in_use"} 
          onPress={() => setActiveFilter("in_use")} 
        />
        <FilterButton 
          label="Manutenção" 
          count={counts.maintenance} 
          active={activeFilter === "maintenance"} 
          onPress={() => setActiveFilter("maintenance")} 
        />
        <FilterButton 
          label="Em estoque" 
          count={counts.in_stock} 
          active={activeFilter === "in_stock"} 
          onPress={() => setActiveFilter("in_stock")} 
        />
      </View>

      {/* Contador de resultados */}
      <Text style={styles.counterText}>
        {filteredAssets.length} equipamento{filteredAssets.length === 1 ? "" : "s"} encontrado{filteredAssets.length === 1 ? "" : "s"}
      </Text>

      {/* Lista de Cards */}
      <View style={styles.listContainer}>
        {filteredAssets.map(asset => (
          <AssetCard key={asset.id} asset={asset} />
        ))}
      </View>
    </Screen>
  );
}

function FilterButton({ label, count, active, onPress }: { label: string; count: number; active: boolean; onPress: () => void }) {
  return (
    <Pressable 
      style={[styles.filterButton, active && styles.filterButtonActive]} 
      onPress={onPress}
    >
      <Text style={[styles.filterLabel, active && styles.filterLabelActive]}>{label}</Text>
      <Text style={[styles.filterCount, active && styles.filterCountActive]}>{count}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    ...typography.label,
    fontFamily: fontFamily.bodyMedium,
    color: colors.accentLabel,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  title: {
    ...typography.titleLarge,
    fontFamily: fontFamily.title,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    height: 48,
    marginBottom: spacing.md,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.textPrimary,
    padding: 0,
  },
  filtersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  filterButton: {
    flex: 1,
    minWidth: "47%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  filterButtonActive: {
    backgroundColor: colors.filterActiveBg,
    borderColor: colors.accentIcon,
  },
  filterLabel: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  filterLabelActive: {
    fontFamily: fontFamily.bodyMedium,
  },
  filterCount: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  filterCountActive: {
    color: colors.textPrimary,
    fontFamily: fontFamily.bodyMedium,
  },
  counterText: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  listContainer: {
    gap: 0,
  },
});
