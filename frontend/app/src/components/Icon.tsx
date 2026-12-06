// Tiny UI icons drawn with Views, so no icon font and no emoji in the interface (DESIGN.md).
import { View } from "react-native";

export type IconName = "search" | "close" | "chevron-start" | "chevron-end" | "info";

/** Physical arrows: "left" and "right" never flip with the language (swipe direction is fixed). */
export type PhysicalIcon = "chevron-left" | "chevron-right";

export function Icon({ name, color, size = 22 }: { name: IconName | PhysicalIcon; color: string; size?: number }) {
  const stroke = Math.max(2, Math.round(size / 10));
  if (name === "search") {
    const ring = size * 0.68;
    return (
      <View style={{ width: size, height: size }}>
        <View style={{ width: ring, height: ring, borderRadius: ring, borderWidth: stroke, borderColor: color }} />
        <View
          style={{
            position: "absolute",
            width: size * 0.4,
            height: stroke,
            borderRadius: stroke,
            backgroundColor: color,
            bottom: size * 0.1,
            end: 0,
            transform: [{ rotate: "45deg" }],
          }}
        />
      </View>
    );
  }
  if (name === "close") {
    const bar = { position: "absolute" as const, width: size, height: stroke, borderRadius: stroke, backgroundColor: color, top: size / 2 - stroke / 2 };
    return (
      <View style={{ width: size, height: size }}>
        <View style={[bar, { transform: [{ rotate: "45deg" }] }]} />
        <View style={[bar, { transform: [{ rotate: "-45deg" }] }]} />
      </View>
    );
  }
  if (name === "chevron-left" || name === "chevron-right") {
    const side = size * 0.55;
    const pointsRight = name === "chevron-right";
    return (
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center", direction: "ltr" }}>
        <View
          style={{
            width: side,
            height: side,
            borderTopWidth: stroke,
            borderEndWidth: stroke,
            borderColor: color,
            transform: [{ rotate: pointsRight ? "45deg" : "-135deg" }],
          }}
        />
      </View>
    );
  }
  return null;
}
