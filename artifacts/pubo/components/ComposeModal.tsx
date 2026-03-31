import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";
import {
  useCreatePost,
  useGetPost,
  useUpdatePost,
} from "@workspace/api-client-react";
import { PlatformBadge } from "./PlatformBadge";

const PLATFORMS = ["x", "linkedin", "bluesky"];
const MAX_CHARS = 280;

interface ComposeModalProps {
  visible: boolean;
  onClose: () => void;
  editingPostId?: number | null;
  onSuccess?: () => void;
}

export function ComposeModal({
  visible,
  onClose,
  editingPostId,
  onSuccess,
}: ComposeModalProps) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [content, setContent] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["x"]);
  const [status, setStatus] = useState<"draft" | "queued" | "posted">("draft");

  const { data: editPost, isLoading: editLoading } = useGetPost(
    editingPostId ?? 0,
    { query: { enabled: !!editingPostId } }
  );

  useEffect(() => {
    if (editPost && editingPostId) {
      setContent(editPost.content);
      setSelectedPlatforms(editPost.platforms as string[]);
      setStatus(editPost.status as "draft" | "queued" | "posted");
    } else if (!editingPostId) {
      setContent("");
      setSelectedPlatforms(["x"]);
      setStatus("draft");
    }
  }, [editPost, editingPostId]);

  const createMutation = useCreatePost();
  const updateMutation = useUpdatePost();

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const togglePlatform = (p: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const platformLabels: Record<string, string> = {
    x: "X (Twitter)",
    linkedin: "LinkedIn",
    bluesky: "Bluesky",
  };

  const handleSave = async (saveStatus: "draft" | "queued" | "posted") => {
    if (!content.trim() || selectedPlatforms.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      if (editingPostId) {
        await updateMutation.mutateAsync({
          id: editingPostId,
          data: { content: content.trim(), platforms: selectedPlatforms, status: saveStatus },
        });
      } else {
        await createMutation.mutateAsync({
          data: { content: content.trim(), platforms: selectedPlatforms, status: saveStatus },
        });
      }
      onSuccess?.();
      onClose();

      if (saveStatus === "posted") {
        const names = selectedPlatforms
          .map((p) => platformLabels[p] ?? p)
          .join(", ");
        Alert.alert(
          "Posted!",
          `Your post was sent to: ${names}. Check each platform to confirm it went through.`,
          [{ text: "OK" }]
        );
      }
    } catch (e) {
      Alert.alert("Error", "Failed to save post. Please try again.");
    }
  };

  const charsLeft = MAX_CHARS - content.length;
  const isOverLimit = charsLeft < 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[styles.container, { backgroundColor: c.background }]}
      >
        <View
          style={[
            styles.header,
            {
              borderBottomColor: c.border,
              paddingTop: Platform.OS === "web" ? 67 : insets.top + 12,
            },
          ]}
        >
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <Text style={[styles.cancelText, { color: c.mutedForeground }]}>
              Cancel
            </Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: c.foreground }]}>
            {editingPostId ? "Edit Post" : "New Post"}
          </Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={[
              styles.textInput,
              {
                color: c.foreground,
                borderColor: c.border,
                backgroundColor: c.card,
                borderRadius: colors.radius,
              },
            ]}
            placeholder="What's on your mind?"
            placeholderTextColor={c.mutedForeground}
            multiline
            autoFocus
            value={content}
            onChangeText={setContent}
            textAlignVertical="top"
          />

          <View style={styles.charCount}>
            <Text
              style={[
                styles.charText,
                { color: isOverLimit ? c.destructive : c.mutedForeground },
              ]}
            >
              {charsLeft}
            </Text>
            {isOverLimit && (
              <Text style={[styles.charWarning, { color: c.destructive }]}>
                Over limit
              </Text>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: c.mutedForeground }]}>
            POST TO
          </Text>
          <View style={styles.platforms}>
            {PLATFORMS.map((p) => (
              <PlatformBadge
                key={p}
                platform={p}
                selected={selectedPlatforms.includes(p)}
                onPress={() => togglePlatform(p)}
              />
            ))}
          </View>

          {selectedPlatforms.length === 0 && (
            <Text style={[styles.warning, { color: c.destructive }]}>
              Select at least one platform
            </Text>
          )}
        </ScrollView>

        <View
          style={[
            styles.actions,
            {
              borderTopColor: c.border,
              paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 12,
              backgroundColor: c.background,
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: c.secondary,
                borderRadius: colors.radius,
                flex: 1,
              },
            ]}
            onPress={() => handleSave("draft")}
            disabled={isLoading || !content.trim() || selectedPlatforms.length === 0}
            activeOpacity={0.7}
          >
            <Feather name="file-text" size={16} color={c.mutedForeground} />
            <Text style={[styles.actionText, { color: c.mutedForeground }]}>
              Draft
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: c.accent,
                borderRadius: colors.radius,
                flex: 1,
              },
            ]}
            onPress={() => handleSave("queued")}
            disabled={isLoading || !content.trim() || selectedPlatforms.length === 0}
            activeOpacity={0.7}
          >
            <Feather name="clock" size={16} color={c.accentForeground} />
            <Text style={[styles.actionText, { color: c.accentForeground }]}>
              Queue
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: isLoading || !content.trim() || isOverLimit || selectedPlatforms.length === 0
                  ? c.primary + "60"
                  : c.primary,
                borderRadius: colors.radius,
                flex: 1.2,
              },
            ]}
            onPress={() => handleSave("posted")}
            disabled={isLoading || !content.trim() || isOverLimit || selectedPlatforms.length === 0}
            activeOpacity={0.7}
          >
            {isLoading ? (
              <ActivityIndicator color={c.primaryForeground} size="small" />
            ) : (
              <>
                <Feather name="send" size={16} color={c.primaryForeground} />
                <Text style={[styles.actionText, { color: c.primaryForeground }]}>
                  Post
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerBtn: {
    width: 60,
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  cancelText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 16,
    gap: 16,
  },
  textInput: {
    minHeight: 140,
    padding: 14,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  charCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-end",
  },
  charText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  charWarning: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
  },
  platforms: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  warning: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
  },
  actionText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
