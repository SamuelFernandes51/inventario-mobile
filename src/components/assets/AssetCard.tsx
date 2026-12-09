import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors, fontFamily, radius, spacing, typography } from "@/theme";

export type AssetStatus = "in_use" | "maintenance" | "in_stock";

export type Asset = {
  id: string;
  name: string;
  patrimony: string;
  location: string;
  status: AssetStatus;
  type: "laptop" | "monitor" | "desktop" | "periphery";
};

type AssetCardProps = {
  asset: Asset;
};

const statusConfig: Record<AssetStatus, { label: string; bg: string; text: string }> = {
  in_use: { label: "Em uso", bg: colors.badgeInUseBg, text: colors.badgeInUseText },
  maintenance: { label: "Manutenção", bg: colors.badgeMaintenanceBg, text: colors.badgeMaintenanceText },
  in_stock: { label: "Em estoque", bg: colors.badgeInStockBg, text: colors.badgeInStockText },
};

export function AssetCard({ asset }: AssetCardProps) {
  const statusInfo = statusConfig[asset.status];

  return (
    <View style={styles.card}>
      <View style={styles.leftContent}>
        <View style={styles.iconContainer}>
          <Feather name="monitor" size={20} color={colors.accentIcon} />
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.name} numberOfLines={1}>{asset.name}</Text>
          <Text style={styles.patrimony}>Patrimônio {asset.patrimony}</Text>
          
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={12} color={colors.textSecondary} />
            <Text style={styles.location} numberOfLines={1}>{asset.location}</Text>
          </View>

          <View style={[styles.badge, { backgroundColor: statusInfo.bg }]}>
            <Text style={[styles.badgeText, { color: statusInfo.text }]}>{statusInfo.label}</Text>
          </View>
        </View>
      </View>

      <Feather name="arrow-right" size={18} color={colors.textSecondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  leftContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    flex: 1,
    marginRight: spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.equipmentIconBg,
    borderWidth: 1,
    borderColor: colors.equipmentIconBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  infoContainer: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.bodySmall,
    fontFamily: fontFamily.mediumBody,
    color: colors.textPrimary,
  },
  patrimony: {
    ...typography.label,
    fontFamily: fontFamily.body,
    color: colors.textSecondary,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  location: {
    ...typography.label,
    color: colors.textSecondary,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
    marginTop: spacing.xs,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: fontFamily.mediumBody,
  },
});
