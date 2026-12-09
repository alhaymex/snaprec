import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";

export type Receipt = {
  id: string;
  merchant: string;
  date: string;
  total: number;
  currency: string;
  category: string;
  itemCount: number;
  image: string;
};

type ReceiptCardProps = {
  receipt: Receipt;
  onPress?: () => void;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function ReceiptCard({ receipt, onPress }: ReceiptCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reduced = useReducedMotion();

  function handlePress() {
    if (!onPress) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  }

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={4}
      pressRetentionOffset={16}
    >
      <Animated.View
        className="flex-row gap-3 rounded-2xl border border-border bg-card p-3"
        style={[styles.pressable, pressed && !reduced && styles.pressed]}
      >
        <View className="h-24 w-20 overflow-hidden rounded-xl bg-muted">
          {imageFailed ? (
            <View className="h-full w-full items-center justify-center">
              <Text className="text-2xl">🧾</Text>
            </View>
          ) : (
            <Image
              source={{ uri: receipt.image }}
              className="h-full w-full"
              contentFit="cover"
              transition={200}
              onError={() => setImageFailed(true)}
            />
          )}
        </View>

        <View className="flex-1 justify-between py-0.5">
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1">
              <Text numberOfLines={1} className="text-base font-semibold text-card-foreground">
                {receipt.merchant}
              </Text>
              <Text className="mt-0.5 text-xs text-muted-foreground">
                {formatDate(receipt.date)}
              </Text>
            </View>
            <Text className="text-base font-bold text-card-foreground">
              {formatAmount(receipt.total, receipt.currency)}
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <View className="rounded-full bg-secondary px-2 py-0.5">
              <Text className="text-xs font-medium text-secondary-foreground">
                {receipt.category}
              </Text>
            </View>
            <Text className="text-xs text-muted-foreground">{receipt.itemCount} items</Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    transform: [{ scale: 1 }],
    transitionProperty: "transform",
    transitionDuration: "120ms",
    transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1) as unknown as string,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
