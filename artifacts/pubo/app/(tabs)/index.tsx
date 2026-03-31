import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";
import { useGetPostStats } from "@workspace/api-client-react";
import { HeatmapGrid } from "@/components/HeatmapGrid";
import { QuoteCard } from "@/components/QuoteCard";
import { ComposeModal } from "@/components/ComposeModal";
import { FloatingComposeButton } from "@/components/FloatingComposeButton";

export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [composeVisible, setComposeVisible] = useState(false);

  const { data: stats, refetch } = useGetPostStats({
    query: { refetchInterval: 30000 },
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: c.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: topPad + 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.appName, { color: c.primary }]}>Pubo</Text>
            <Text style={[styles.tagline, { color: c.mutedForeground }]}>
              Cross-platform posting
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.composeBtn, { backgroundColor: c.primary }]}
            onPress={() => setComposeVisible(true)}
            activeOpacity={0.8}
          >
            <Feather name="edit-3" size={18} color={c.primaryForeground} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Posted" value={stats?.totalPosts ?? 0} icon="send" color={c.success} c={c} />
          <StatCard label="Queued" value={stats?.totalQueued ?? 0} icon="clock" color={c.primary} c={c} />
          <StatCard label="Drafts" value={stats?.totalDrafts ?? 0} icon="file-text" color={c.mutedForeground} c={c} />
        </View>

        <View style={[styles.section, { backgroundColor: c.card, borderColor: c.border, borderRadius: colors.radius }]}>
          <Text style={[styles.sectionTitle, { color: c.foreground }]}>
            Activity
          </Text>
          <HeatmapGrid activityDates={stats?.activityDates ?? []} />
        </View>

        <QuoteCard />

        <View style={{ height: 120 }} />
      </ScrollView>

      <FloatingComposeButton onPress={() => setComposeVisible(true)} />

      <ComposeModal
        visible={composeVisible}
        onClose={() => setComposeVisible(false)}
        onSuccess={() => refetch()}
      />
    </View>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  c,
}: {
  label: string;
  value: number;
  icon: string;
  color: string;
  c: any;
}) {
  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: c.card,
          borderColor: c.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <Feather name={icon as any} size={18} color={color} />
      <Text style={[styles.statValue, { color: c.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: c.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    gap: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 4,
  },
  appName: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  composeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  section: {
    padding: 16,
    borderWidth: 1,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
