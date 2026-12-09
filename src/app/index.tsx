import { StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { colors, fontFamily, spacing, typography } from "@/theme";

export default function LandingScreen() {
  return (
    <Screen>
      {/* Cabeçalho */}
      <View style={styles.brandHeader}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>TI</Text>
        </View>
        <View>
          <Text style={styles.brandTitle}>Inventário Tijuca</Text>
          <Text style={styles.brandSubtitle}>Controle de ativos de TI</Text>
        </View>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>
          Cada equipamento da empresa, <Text style={styles.heroHighlight}>com dono, local e histórico.</Text>
        </Text>
        <Text style={styles.heroDescription}>
          Consulte o patrimônio e acompanhe cada movimentação em um só lugar.
        </Text>

        <View style={styles.actionButtons}>
          <Link href="/assets" asChild>
            <Button label="Ver Equipamentos" />
          </Link>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontFamily: fontFamily.title,
    fontSize: 18,
    color: colors.mint,
  },
  brandTitle: {
    ...typography.bodySmall,
    fontFamily: fontFamily.title,
    color: colors.textPrimary,
  },
  brandSubtitle: {
    ...typography.label,
    color: colors.textSecondary,
  },
  hero: {
    marginBottom: spacing.xxl,
  },
  heroTitle: {
    fontFamily: fontFamily.title,
    fontSize: 32,
    lineHeight: 40,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  heroHighlight: {
    color: colors.accentTitle,
  },
  heroDescription: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  actionButtons: {
    gap: spacing.md,
  },
});
