import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  Modal,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";
import {
  useGetPlatforms,
  useConnectPlatform,
  useDisconnectPlatform,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const PLATFORM_INFO: Record<
  string,
  { label: string; icon: string; color: string; description: string }
> = {
  x: {
    label: "X (Twitter)",
    icon: "twitter",
    color: "#000000",
    description: "Post to X with up to 280 characters",
  },
  linkedin: {
    label: "LinkedIn",
    icon: "linkedin",
    color: "#0A66C2",
    description: "Share professional updates on LinkedIn",
  },
  bluesky: {
    label: "Bluesky",
    icon: "cloud",
    color: "#0085FF",
    description: "Post to Bluesky, the open social network",
  },
};

interface ConnectSheetProps {
  platform: string;
  visible: boolean;
  onClose: () => void;
  onConnect: (username: string, token: string, secret?: string) => void;
  loading: boolean;
}

function ConnectSheet({
  platform,
  visible,
  onClose,
  onConnect,
  loading,
}: ConnectSheetProps) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("");
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const info = PLATFORM_INFO[platform];

  const handleSubmit = () => {
    if (!username.trim() || !token.trim()) return;
    onConnect(username.trim(), token.trim(), secret.trim() || undefined);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.sheetContainer, { backgroundColor: c.background }]}>
        <View
          style={[
            styles.sheetHeader,
            {
              borderBottomColor: c.border,
              paddingTop: Platform.OS === "web" ? 67 : insets.top + 12,
            },
          ]}
        >
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.cancelText, { color: c.mutedForeground }]}>
              Cancel
            </Text>
          </TouchableOpacity>
          <Text style={[styles.sheetTitle, { color: c.foreground }]}>
            Connect {info?.label}
          </Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.sheetBody,
            { paddingBottom: insets.bottom + 24 },
          ]}
        >
          <View
            style={[
              styles.platformBanner,
              { backgroundColor: info?.color + "15", borderRadius: colors.radius },
            ]}
          >
            <Feather name={info?.icon as any} size={32} color={info?.color} />
            <Text style={[styles.platformLabel, { color: info?.color }]}>
              {info?.label}
            </Text>
            <Text style={[styles.platformDesc, { color: c.mutedForeground }]}>
              {info?.description}
            </Text>
          </View>

          <Text style={[styles.fieldLabel, { color: c.mutedForeground }]}>
            Username / Handle
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: c.foreground,
                borderColor: c.border,
                backgroundColor: c.card,
                borderRadius: colors.radius,
              },
            ]}
            placeholder={platform === "x" ? "@username" : "username"}
            placeholderTextColor={c.mutedForeground}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={[styles.fieldLabel, { color: c.mutedForeground }]}>
            Access Token
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: c.foreground,
                borderColor: c.border,
                backgroundColor: c.card,
                borderRadius: colors.radius,
              },
            ]}
            placeholder="Paste your access token"
            placeholderTextColor={c.mutedForeground}
            value={token}
            onChangeText={setToken}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />

          {platform === "x" && (
            <>
              <Text style={[styles.fieldLabel, { color: c.mutedForeground }]}>
                Access Token Secret (OAuth 1.0a)
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: c.foreground,
                    borderColor: c.border,
                    backgroundColor: c.card,
                    borderRadius: colors.radius,
                  },
                ]}
                placeholder="Access token secret"
                placeholderTextColor={c.mutedForeground}
                value={secret}
                onChangeText={setSecret}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
              />
            </>
          )}

          <View
            style={[
              styles.infoBox,
              {
                backgroundColor: c.accent + "30",
                borderRadius: colors.radius,
                borderColor: c.accent,
              },
            ]}
          >
            <Feather name="info" size={14} color={c.accentForeground} />
            <Text style={[styles.infoText, { color: c.accentForeground }]}>
              Your credentials are stored securely and used only to post on your
              behalf.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.connectBtn,
              {
                backgroundColor:
                  !username || !token ? c.primary + "60" : info?.color,
                borderRadius: colors.radius,
              },
            ]}
            onPress={handleSubmit}
            disabled={!username || !token || loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.connectBtnText}>Connect {info?.label}</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function SettingsScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);

  const { data: platforms, refetch } = useGetPlatforms();
  const connectMutation = useConnectPlatform();
  const disconnectMutation = useDisconnectPlatform();

  const connectedMap: Record<string, any> = {};
  (platforms ?? []).forEach((p) => {
    if (p.connected) connectedMap[p.platform] = p;
  });

  const handleConnect = async (username: string, token: string, secret?: string) => {
    if (!connectingPlatform) return;
    try {
      await connectMutation.mutateAsync({
        data: {
          platform: connectingPlatform as any,
          username,
          accessToken: token,
          accessSecret: secret ?? null,
        },
      });
      queryClient.invalidateQueries();
      setConnectingPlatform(null);
    } catch {
      Alert.alert("Error", "Failed to connect platform. Please try again.");
    }
  };

  const handleDisconnect = (id: number, label: string) => {
    Alert.alert(
      `Disconnect ${label}`,
      "Are you sure you want to disconnect this platform?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Disconnect",
          style: "destructive",
          onPress: async () => {
            await disconnectMutation.mutateAsync({ id });
            queryClient.invalidateQueries();
          },
        },
      ]
    );
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: c.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPad + 12 }]}
      >
        <Text style={[styles.pageTitle, { color: c.foreground }]}>Settings</Text>

        <Text style={[styles.sectionHeader, { color: c.mutedForeground }]}>
          CONNECTED PLATFORMS
        </Text>

        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border, borderRadius: colors.radius }]}>
          {Object.entries(PLATFORM_INFO).map(([key, info], idx) => {
            const connected = connectedMap[key];
            return (
              <View key={key}>
                {idx > 0 && <View style={[styles.divider, { backgroundColor: c.border }]} />}
                <View style={styles.platformRow}>
                  <View style={[styles.platformIcon, { backgroundColor: info.color + "15" }]}>
                    <Feather name={info.icon as any} size={20} color={info.color} />
                  </View>
                  <View style={styles.platformInfo}>
                    <Text style={[styles.platformName, { color: c.foreground }]}>
                      {info.label}
                    </Text>
                    {connected ? (
                      <Text style={[styles.platformUser, { color: c.mutedForeground }]}>
                        @{connected.username}
                      </Text>
                    ) : (
                      <Text style={[styles.platformUser, { color: c.mutedForeground }]}>
                        Not connected
                      </Text>
                    )}
                  </View>
                  {connected ? (
                    <TouchableOpacity
                      onPress={() => handleDisconnect(connected.id, info.label)}
                      style={[styles.disconnectBtn, { borderColor: c.border }]}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.disconnectText, { color: c.destructive }]}>
                        Disconnect
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={() => setConnectingPlatform(key)}
                      style={[styles.connectPlatformBtn, { backgroundColor: info.color }]}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.connectPlatformText}>Connect</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <Text style={[styles.sectionHeader, { color: c.mutedForeground }]}>
          ABOUT
        </Text>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border, borderRadius: colors.radius }]}>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutLabel, { color: c.foreground }]}>Version</Text>
            <Text style={[styles.aboutValue, { color: c.mutedForeground }]}>1.0.0</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: c.border }]} />
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutLabel, { color: c.foreground }]}>Platforms</Text>
            <Text style={[styles.aboutValue, { color: c.mutedForeground }]}>X, LinkedIn, Bluesky</Text>
          </View>
        </View>

        <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 20 }} />
      </ScrollView>

      {connectingPlatform && (
        <ConnectSheet
          platform={connectingPlatform}
          visible={!!connectingPlatform}
          onClose={() => setConnectingPlatform(null)}
          onConnect={handleConnect}
          loading={connectMutation.isPending}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
  },
  sectionHeader: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginTop: 8,
  },
  card: {
    borderWidth: 1,
    overflow: "hidden",
  },
  platformRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  platformIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  platformInfo: {
    flex: 1,
    gap: 2,
  },
  platformName: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  platformUser: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  connectPlatformBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  connectPlatformText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  disconnectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  disconnectText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  aboutLabel: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  aboutValue: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  sheetContainer: {
    flex: 1,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  sheetTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  cancelText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  sheetBody: {
    padding: 20,
    gap: 12,
  },
  platformBanner: {
    padding: 20,
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  platformLabel: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  platformDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    marginTop: 4,
  },
  input: {
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  infoBox: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderWidth: 1,
    alignItems: "flex-start",
    marginTop: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  connectBtn: {
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  connectBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
