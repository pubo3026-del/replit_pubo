import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";
import { useGetQuote } from "@workspace/api-client-react";

export function QuoteCard() {
  const c = useColors();
  const { data: quote, isLoading } = useGetQuote({
    query: { refetchInterval: 120000 },
  });

  const opacity = useSharedValue(0);
  const [displayQuote, setDisplayQuote] = useState(quote);

  useEffect(() => {
    if (!quote) return;
    opacity.value = withTiming(0, { duration: 300 });
    const t = setTimeout(() => {
      setDisplayQuote(quote);
      opacity.value = withTiming(1, { duration: 300 });
    }, 300);
    return () => clearTimeout(t);
  }, [quote]);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 400 });
  }, []);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (isLoading) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: c.card, borderColor: c.border, borderRadius: colors.radius },
        ]}
      >
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  if (!displayQuote) return null;

  return (
    <Animated.View
      style={[
        styles.card,
        animStyle,
        {
          backgroundColor: c.card,
          borderColor: c.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <Text style={[styles.quote, { color: c.foreground }]}>
        "{displayQuote.text}"
      </Text>
      <Text style={[styles.author, { color: c.mutedForeground }]}>
        — {displayQuote.author}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginHorizontal: 16,
    borderWidth: 1,
    gap: 10,
    minHeight: 80,
    justifyContent: "center",
  },
  quote: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    textAlign: "center",
  },
  author: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
});
