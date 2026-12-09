import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";
import type { ReceiptListItem } from "../hooks/use-receipts";

type ReceiptCardProps = {
  receipt: ReceiptListItem;
  onPress?: () => void;
};

function formatDate(value: Date) {
  return value.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAmount(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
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
        className="flex-row items-center gap-3.5 rounded-2xl border border-border bg-card p-3.5"
        style={[styles.pressable, pressed && !reduced && styles.pressed]}
      >
        <View className="h-28 w-20 overflow-hidden rounded-xl bg-muted">
          {imageFailed ? (
            <View className="h-full w-full items-center justify-center">
              <Text className="text-2xl">🧾</Text>
            </View>
          ) : (
            <Image
              source={{ uri: receipt.imageUri }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={200}
              onError={() => setImageFailed(true)}
            />
          )}
        </View>

        <View className="flex-1 gap-3 py-1">
          <View className="gap-1.5">
            <Text numberOfLines={1} className="text-base font-semibold text-card-foreground">
              {receipt.recipientName || receipt.transactionType || "Receipt"}
            </Text>
            <Text className="text-base font-bold text-card-foreground">
              {formatAmount(receipt.amount, receipt.currency)}
            </Text>
            <Text numberOfLines={1} className="text-xs text-muted-foreground">
              {formatDate(receipt.transactionAt ?? receipt.createdAt)}
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            {receipt.status ? (
              <View className="rounded-full bg-secondary px-2 py-0.5">
                <Text className="text-xs font-medium text-secondary-foreground">
                  {receipt.status}
                </Text>
              </View>
            ) : null}
            {receipt.referenceNumber ? (
              <Text numberOfLines={1} className="flex-1 text-xs text-muted-foreground">
                #{receipt.referenceNumber}
              </Text>
            ) : null}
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
