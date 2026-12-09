import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";

type FabProps = {
  onPress: () => void;
  accessibilityLabel?: string;
};

export function Fab({ onPress, accessibilityLabel = "Add receipt" }: FabProps) {
  const [pressed, setPressed] = useState(false);
  const reduced = useReducedMotion();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        onPress();
      }}
      className="absolute bottom-6 right-6"
    >
      <Animated.View
        className="h-14 w-14 items-center justify-center rounded-full bg-primary shadow-lg"
        style={[styles.button, pressed && !reduced && styles.pressed]}
      >
        <View className="h-5 w-5 items-center justify-center">
          <View className="absolute h-0.5 w-5 rounded-full bg-primary-foreground" />
          <View className="absolute h-5 w-0.5 rounded-full bg-primary-foreground" />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    transform: [{ scale: 1 }],
    transitionProperty: "transform",
    transitionDuration: "120ms",
    transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1) as unknown as string,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
});
