import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ReceiptListItem } from "../hooks/use-receipts";

export interface MonthReceiptsGroup {
  key: string;
  label: string;
  receipts: ReceiptListItem[];
}

function formatDate(value: Date) {
  return value.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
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

function ReceiptRowItem({
  receipt,
  isFirst,
  onPress,
}: {
  receipt: ReceiptListItem;
  isFirst: boolean;
  onPress?: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  function handlePress() {
    if (!onPress) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  }

  return (
    <Pressable
      onPress={handlePress}
      className={
        isFirst
          ? "flex-row items-center gap-3.5 px-4 py-3.5 active:bg-secondary/40"
          : "flex-row items-center gap-3.5 border-t border-border px-4 py-3.5 active:bg-secondary/40"
      }
    >
      <View className="h-16 w-12 overflow-hidden rounded-lg bg-muted">
        {imageFailed ? (
          <View className="h-full w-full items-center justify-center">
            <Text className="text-lg">🧾</Text>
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

      <View className="flex-1 gap-1.5">
        <View className="gap-0.5">
          <Text numberOfLines={1} className="text-base font-semibold text-card-foreground">
            {receipt.recipientName || receipt.transactionType || "Receipt"}
          </Text>
          <Text className="text-sm font-bold text-card-foreground">
            {formatAmount(receipt.amount, receipt.currency)}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          <Text className="text-xs text-muted-foreground">
            {formatDate(receipt.transactionAt ?? receipt.createdAt)}
          </Text>
          {receipt.status ? (
            <View className="rounded-full bg-secondary px-2 py-0.5">
              <Text className="text-xs font-medium text-secondary-foreground">
                {receipt.status}
              </Text>
            </View>
          ) : null}
          {receipt.referenceNumber ? (
            <Text numberOfLines={1} className="flex-1 text-right text-xs text-muted-foreground">
              #{receipt.referenceNumber}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export function MonthReceiptsCard({
  group,
  onPressReceipt,
}: {
  group: MonthReceiptsGroup;
  onPressReceipt?: (receipt: ReceiptListItem) => void;
}) {
  const totalAmount = group.receipts.reduce((sum, item) => sum + item.amount, 0);
  const currency = group.receipts[0]?.currency ?? "SDG";

  return (
    <View className="overflow-hidden rounded-2xl border border-border bg-card">
      <View className="flex-row items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
        <Text className="text-sm font-bold tracking-wide text-foreground">{group.label}</Text>
        <Text className="text-xs font-medium text-muted-foreground">
          {group.receipts.length} · {formatAmount(totalAmount, currency)}
        </Text>
      </View>

      <View>
        {group.receipts.map((receipt, index) => (
          <ReceiptRowItem
            key={receipt.id}
            receipt={receipt}
            isFirst={index === 0}
            onPress={onPressReceipt ? () => onPressReceipt(receipt) : undefined}
          />
        ))}
      </View>
    </View>
  );
}
