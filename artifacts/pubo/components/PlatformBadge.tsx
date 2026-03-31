import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";

interface PlatformBadgeProps {
  platform: string;
  selected?: boolean;
  onPress?: () => void;
  size?: "sm" | "md";
}

const PLATFORMS: Record<string, { label: string; icon: string; color: string }> = {
  x: { label: "X", icon: "twitter", color: "#000000" },
  linkedin: { label: "LinkedIn", icon: "linkedin", color: "#0A66C2" },
  bluesky: { label: "Bluesky", icon: "cloud", color: "#0085FF" },
};

export function PlatformBadge({ platform, selected = false, onPress, size = "md" }: PlatformBadgeProps) {
  const c = useColors();
  const info = PLATFORMS[platform] || { label: platform, icon: "globe", color: c.primary };
  const isSmall = size === "sm";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.badge,
        {
          backgroundColor: selected ? info.color + "20" : c.secondary,
          borderColor: selected ? info.color : c.border,
          paddingHorizontal: isSmall ? 8 : 12,
          paddingVertical: isSmall ? 4 : 8,
          borderRadius: colors.radius,
        },
      ]}
      activeOpacity={0.7}
    >
      <Feather name={info.icon as any} size={isSmall ? 12 : 16} color={selected ? info.color : c.mutedForeground} />
      {!isSmall && (
        <Text style={[styles.label, { color: selected ? info.color : c.mutedForeground }]}>
          {info.label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
