import * as Haptics from "expo-haptics";
import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ReceiptListItem } from "../hooks/use-receipts";
import { formatAmount, formatShortDate } from "../lib/format";
import { maskAccount, type PersonGroup, personInitials, receiptDate } from "../lib/payroll";
import { useThemeColors } from "../lib/theme";

type PersonPayrollRowProps = {
  group: PersonGroup;
  isFirst: boolean;
  onPressReceipt: (receipt: ReceiptListItem) => void;
};

export function PersonPayrollRow({ group, isFirst, onPressReceipt }: PersonPayrollRowProps) {
  const [expanded, setExpanded] = useState(false);
  const { muted } = useThemeColors();
  const account = maskAccount(group.account);
  const Chevron = expanded ? ChevronUp : ChevronDown;

  function toggle() {
    Haptics.selectionAsync().catch(() => {});
    setExpanded((value) => !value);
  }

  return (
    <View className={isFirst ? "" : "border-t border-border"}>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={`${group.name}, ${formatAmount(group.total, group.currency)}`}
        className="flex-row items-center gap-3.5 px-4 py-3.5 active:bg-secondary/40"
      >
        <View className="h-11 w-11 items-center justify-center rounded-full bg-primary/15">
          <Text className="text-sm font-bold text-foreground">{personInitials(group.name)}</Text>
        </View>

        <View className="flex-1 gap-1">
          <Text numberOfLines={1} className="text-base font-semibold text-card-foreground">
            {group.name}
          </Text>
          <Text numberOfLines={1} className="text-xs text-muted-foreground">
            {group.receipts.length} {group.receipts.length === 1 ? "payment" : "payments"}
            {account ? ` · ${account}` : ""}
          </Text>
        </View>

        <View className="items-end gap-1">
          <Text className="text-base font-bold text-card-foreground">
            {formatAmount(group.total, group.currency)}
          </Text>
          <Chevron size={16} color={muted} strokeWidth={2} />
        </View>
      </Pressable>

      {expanded
        ? group.receipts.map((receipt) => (
            <Pressable
              key={receipt.id}
              onPress={() => onPressReceipt(receipt)}
              accessibilityRole="button"
              accessibilityLabel={`Receipt ${receipt.referenceNumber}`}
              className="flex-row items-center gap-3 border-t border-border/70 py-2.5 pl-16 pr-4 active:bg-secondary/40"
            >
              <View className="flex-1 gap-0.5">
                <Text className="text-sm font-medium text-foreground">
                  {formatShortDate(receiptDate(receipt))}
                </Text>
                <Text className="text-xs text-muted-foreground">
                  #{receipt.referenceNumber || "—"}
                </Text>
              </View>
              <Text className="text-sm font-semibold text-foreground">
                {formatAmount(receipt.amount, receipt.currency)}
              </Text>
              <ChevronRight size={15} color={muted} strokeWidth={2} />
            </Pressable>
          ))
        : null}
    </View>
  );
}
