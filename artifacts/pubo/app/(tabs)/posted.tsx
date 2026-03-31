import React from "react";
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useGetPosts } from "@workspace/api-client-react";
import { PostCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";

export default function PostedScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();

  const { data: posts, isLoading, refetch } = useGetPosts(
    { status: "posted" },
    { query: { refetchInterval: 15000 } }
  );

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: c.background }]}>
      <FlatList
        data={posts ?? []}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PostCard post={item as any} />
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
              icon="send"
              title="Nothing posted yet"
              subtitle="Posts you publish will appear here for reference"
            />
          ) : null
        }
        scrollEnabled={!!(posts && posts.length > 0)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  list: {
    paddingBottom: 80,
  },
  listEmpty: {
    flex: 1,
  },
});
