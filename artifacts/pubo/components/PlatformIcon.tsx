import React from "react";
import { FontAwesome5, Feather } from "@expo/vector-icons";

interface PlatformIconProps {
  platform: string;
  size?: number;
  color?: string;
}

export function PlatformIcon({ platform, size = 20, color }: PlatformIconProps) {
  if (platform === "x") {
    return <FontAwesome5 name="twitter" size={size} color={color ?? "#000"} />;
  }
  if (platform === "linkedin") {
    return <FontAwesome5 name="linkedin" size={size} color={color ?? "#0A66C2"} />;
  }
  if (platform === "bluesky") {
    return <FontAwesome5 name="cloud" size={size} color={color ?? "#0085FF"} />;
  }
  return <Feather name="globe" size={size} color={color ?? "#888"} />;
}
