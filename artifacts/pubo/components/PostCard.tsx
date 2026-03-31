import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";
import { PlatformBadge } from "./PlatformBadge";

interface Post {
  id: number;
  content: string;
  status: string;
  platforms: string[];
  scheduledAt?: string | null;
  postedAt?: string | null;
  createdAt: string;
}

interface PostCardProps {
  post: Post;
  onEdit?: () => void;
  onDelete?: () => void;
  onPublish?: () => void;
}

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function PostCard({ post, onEdit, onDelete, onPublish }: PostCardProps) {
  const c = useColors();

  const handleDelete = () => {
    Alert.alert("Delete Post", "Are you sure you want to delete this post?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onDelete },
    ]);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: c.card,
          borderColor: c.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <Text style={[styles.content, { color: c.foreground }]} numberOfLines={3}>
        {post.content}
      </Text>

      <View style={styles.platforms}>
        {(post.platforms as string[]).map((p) => (
          <PlatformBadge key={p} platform={p} selected size="sm" />
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.meta, { color: c.mutedForeground }]}>
          {post.postedAt
            ? `Posted ${timeAgo(post.postedAt)}`
            : post.scheduledAt
            ? `Scheduled ${new Date(post.scheduledAt).toLocaleDateString()}`
            : timeAgo(post.createdAt)}
        </Text>

        <View style={styles.actions}>
          {onPublish && (
            <TouchableOpacity
              onPress={onPublish}
              style={[styles.actionBtn, { backgroundColor: c.primary + "15" }]}
              activeOpacity={0.7}
            >
              <Feather name="send" size={14} color={c.primary} />
            </TouchableOpacity>
          )}
          {onEdit && (
            <TouchableOpacity
              onPress={onEdit}
              style={[styles.actionBtn, { backgroundColor: c.secondary }]}
              activeOpacity={0.7}
            >
              <Feather name="edit-2" size={14} color={c.mutedForeground} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              onPress={handleDelete}
              style={[styles.actionBtn, { backgroundColor: c.destructive + "15" }]}
              activeOpacity={0.7}
            >
              <Feather name="trash-2" size={14} color={c.destructive} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    gap: 10,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
  platforms: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  meta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
});
