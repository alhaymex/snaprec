import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { type ColorValue, Pressable, useColorScheme, View } from "react-native";

const SIZE = 44;
const hasLiquidGlass = isLiquidGlassAvailable();

type Props = {
  symbol: SymbolViewProps["name"]; // 'trash' or { ios: 'trash', android: 'delete' }
  label: string;
  tint: ColorValue;
  onPress: () => void;
  disabled?: boolean;
};

export function ClearGlassButton({ symbol, label, tint, onPress, disabled }: Props) {
  const isDark = useColorScheme() === "dark";

  const icon = <SymbolView name={symbol} size={20} tintColor={tint} />;

  if (hasLiquidGlass) {
    return (
      <GlassView
        glassEffectStyle="clear"
        isInteractive
        style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, overflow: "hidden" }}
      >
        <Pressable
          onPress={onPress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          {icon}
        </Pressable>
      </GlassView>
    );
  }

  // Android + iOS < 26: translucent circle with native press feedback
  return (
    <View
      style={{
        width: SIZE,
        height: SIZE,
        borderRadius: SIZE / 2,
        overflow: "hidden",
        backgroundColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)",
      }}
    >
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        android_ripple={{ color: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.12)" }}
        style={({ pressed }) => ({
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          opacity: process.env.EXPO_OS === "ios" && pressed ? 0.6 : 1,
        })}
      >
        {icon}
      </Pressable>
    </View>
  );
}
