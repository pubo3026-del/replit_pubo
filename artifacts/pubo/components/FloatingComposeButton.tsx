import React from "react";
import { TouchableOpacity, StyleSheet, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";

interface FloatingComposeButtonProps {
  onPress: () => void;
}

export function FloatingComposeButton({ onPress }: FloatingComposeButtonProps) {
  const c = useColors();
  const insets = useSafeAreaInsets();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: c.primary,
          bottom: (Platform.OS === "web" ? 34 : insets.bottom) + 70,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <Feather name="plus" size={26} color={c.primaryForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
