import { CircleCheck, UserPlus } from "lucide-react-native";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { formatAmount } from "../lib/format";
import { useThemeColors } from "../lib/theme";
import { useWatchlist } from "../hooks/use-watchlist";

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function WatchlistSection() {
  const { foreground, muted, success } = useThemeColors();
  const { data: items = [], isLoading, error: err, refetch } = useWatchlist();

  const currentMonth = getCurrentMonth();

  const paidIds = new Set(
    items
      .filter((item) => item.checkedMonth === currentMonth)
      .map((item) => item.id),
  );

  const remaining = items.length - paidIds.size;

  if (isLoading) {
    return (
      <View className="items-center justify-center rounded-2xl border border-border bg-card py-8">
        <ActivityIndicator color={foreground} />
        <Text className="mt-2 text-xs text-muted-foreground">
          Loading watchlist...
        </Text>
      </View>
    );
  }

  if (err) {
    console.log(err);
    return (
      <View className="items-center gap-2 rounded-2xl border border-border bg-card px-4 py-6">
        <Text className="text-sm font-medium text-foreground">
          Couldn't load your watchlist
        </Text>
        <Pressable onPress={() => refetch()} className="px-3 py-2">
          <Text className="text-sm font-semibold text-primary">Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <Pressable onPress={() => console.log("New person!")} className="flex-row items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-4 py-3.5">
        <View className="h-9 w-9 items-center justify-center rounded-full">
          <UserPlus size={17} color={foreground} strokeWidth={1.75} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="text-sm font-semibold text-foreground">
            Your watchlist is empty
          </Text>
          <Text className="text-xs text-muted-foreground">
            Keep track of who's left to pay
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <View className="overflow-hidden rounded-2xl border border-border bg-card">
      <View className="flex-row items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
        <View className="flex-row items-center gap-2">
          <Text className="text-sm font-bold text-foreground">To pay</Text>
          <View className="rounded-full bg-primary/15 px-2 py-0.5">
            <Text className="text-xs font-semibold text-foreground">
              {remaining} left
            </Text>
          </View>
        </View>
      </View>

      {items.map((item, index) => {
        const paid = paidIds.has(item.id);

        return (
          <View
            key={item.id}
            className={
              index === 0
                ? "flex-row items-center gap-3 px-4 py-3"
                : "flex-row items-center gap-3 border-t border-border px-4 py-3"
            }
          >
            {paid ? (
              <CircleCheck size={18} color={success} strokeWidth={2} />
            ) : (
              <View className="h-4 w-4 rounded-full border-2 border-border" />
            )}

            <Text
              numberOfLines={1}
              className={
                paid
                  ? "flex-1 text-sm text-muted-foreground line-through"
                  : "flex-1 text-sm font-medium text-foreground"
              }
            >
              {item.name}
            </Text>

            {item.amount !== null && (
              <Text
                className={
                  paid
                    ? "text-sm text-muted-foreground line-through"
                    : "text-sm font-semibold text-foreground"
                }
              >
                {formatAmount(item.amount)}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}
