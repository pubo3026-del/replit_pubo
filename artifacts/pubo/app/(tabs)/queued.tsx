import React, { useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import {
  useGetPosts,
  useDeletePost,
  usePublishPost,
  getGetPostsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";
import { ComposeModal } from "@/components/ComposeModal";
import { FloatingComposeButton } from "@/components/FloatingComposeButton";

export default function QueuedScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [composeVisible, setComposeVisible] = useState(false);

  const { data: posts, isLoading, refetch } = useGetPosts(
    { status: "queued" },
    { query: { refetchInterval: 10000 } }
  );

  const deleteMutation = useDeletePost();
  const publishMutation = usePublishPost();

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey({ status: "queued" }) });
  };

  const handlePublish = async (id: number) => {
    await publishMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey({ status: "queued" }) });
    queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey({ status: "posted" }) });
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: c.background }]}>
      <FlatList
        data={posts ?? []}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PostCard
            post={item as any}
            onEdit={() => {
              setEditingId(item.id);
              setComposeVisible(true);
            }}
            onDelete={() => handleDelete(item.id)}
            onPublish={() => handlePublish(item.id)}
          />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingTop: topPad + 12 },
          (posts ?? []).length === 0 && styles.listEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetch}
            tintColor={c.primary}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="clock"
              title="Queue is empty"
              subtitle="Add posts to your queue to publish them in order"
              actionLabel="Add to queue"
              onAction={() => setComposeVisible(true)}
            />
          ) : null
        }
        scrollEnabled={!!(posts && posts.length > 0)}
      />

      <FloatingComposeButton onPress={() => { setEditingId(null); setComposeVisible(true); }} />

      <ComposeModal
        visible={composeVisible}
        onClose={() => { setComposeVisible(false); setEditingId(null); }}
        editingPostId={editingId}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey({ status: "queued" }) });
          queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey({ status: "posted" }) });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  list: {
    paddingBottom: 140,
  },
  listEmpty: {
    flex: 1,
  },
});
