import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react-native";
import { Text, View } from "react-native";
import { formatAmount, formatShortMonth } from "../lib/format";
import { useThemeColors } from "../lib/theme";

type PayrollSummaryCardProps = {
  total: number;
  currency: string;
  payments: number;
  peopleCount: number;
  previousTotal: number;
  previousMonth: Date;
};

export function PayrollSummaryCard({
  total,
  currency,
  payments,
  peopleCount,
  previousTotal,
  previousMonth,
}: PayrollSummaryCardProps) {
  const { foreground, muted } = useThemeColors();
  const hasComparison = total > 0 && previousTotal > 0;
  const delta = hasComparison ? (total - previousTotal) / previousTotal : 0;
  const spentMore = delta >= 0;

  return (
    <View className="overflow-hidden rounded-3xl border border-border bg-card p-5">
      <View className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-primary/10" />

      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1.5">
          <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Total paid
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}
            className="text-4xl font-bold tracking-tight text-foreground"
          >
            {formatAmount(total, currency)}
          </Text>
        </View>

        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary/15">
          <Wallet size={20} color={foreground} strokeWidth={1.75} />
        </View>
      </View>

      <View className="mt-3 flex-row items-center gap-2">
        <Text className="text-sm text-muted-foreground">
          {payments} {payments === 1 ? "payment" : "payments"}
        </Text>
        <View className="h-1 w-1 rounded-full bg-muted-foreground/50" />
        <Text className="text-sm text-muted-foreground">
          {peopleCount} {peopleCount === 1 ? "person" : "people"}
        </Text>
      </View>

      {hasComparison ? (
        <View className="mt-4 flex-row items-center gap-1.5 self-start rounded-full bg-secondary px-2.5 py-1">
          {spentMore ? (
            <ArrowUpRight size={13} color={muted} strokeWidth={2} />
          ) : (
            <ArrowDownRight size={13} color={muted} strokeWidth={2} />
          )}
          <Text className="text-xs font-medium text-secondary-foreground">
            {Math.abs(Math.round(delta * 100))}% vs {formatShortMonth(previousMonth)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
