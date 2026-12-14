import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { AssetStatusBadge } from '@/components/ui/StatusBadge';
import { resolveMediaUrl } from '@/lib/http';
import { categoryIcon } from '@/lib/assetVisuals';
import type { Asset } from '@/types/api';

type AssetCardProps = {
  asset: Asset;
  onPress?: () => void;
};

export function AssetCard({ asset, onPress }: AssetCardProps) {
  const picture = resolveMediaUrl(asset.pictureUrl);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${asset.name}, ${asset.currentSector}, patrimônio ${asset.assetTag}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.iconContainer}>
        {picture ? (
          <Image
            source={{ uri: picture }}
            style={styles.picture}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <Feather
            name={categoryIcon(asset.category?.name)}
            size={20}
            color={colors.accentIcon}
          />
        )}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {asset.name}
        </Text>
        <Text style={styles.patrimony} numberOfLines={1}>
          Patrimônio {asset.assetTag}
        </Text>

        <View style={styles.locationRow}>
          <Feather name="map-pin" size={12} color={colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>
            {asset.location}
          </Text>
        </View>

        <View style={styles.badgeRow}>
          <AssetStatusBadge status={asset.status} />
          {asset.hasActiveServiceOrder ? (
            <View style={styles.osBadge}>
              <Feather name="tool" size={10} color={colors.badgeMaintenanceText} />
              <Text style={styles.osText}>OS aberta</Text>
            </View>
          ) : null}
        </View>
      </View>

      <Feather name="chevron-right" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  pressed: { backgroundColor: colors.surfaceHover },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.equipmentIconBg,
    borderWidth: 1,
    borderColor: colors.equipmentIconBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  picture: { width: '100%', height: '100%' },
  infoContainer: { flex: 1, gap: 2 },
  name: {
    ...typography.bodySmall,
    fontFamily: fontFamily.bodySemiBold,
    color: colors.textPrimary,
  },
  patrimony: {
    ...typography.label,
    color: colors.textSecondary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  location: {
    ...typography.label,
    color: colors.textSecondary,
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
    flexWrap: 'wrap',
  },
  osBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.badgeMaintenanceBg,
  },
  osText: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: fontFamily.bodyMedium,
    color: colors.badgeMaintenanceText,
  },
});
