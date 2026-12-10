import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Share2 } from "lucide-react-native";
import { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fab } from "../components/fab";
import { MonthSwitcher } from "../components/month-switcher";
import { PayrollSummaryCard } from "../components/payroll-summary-card";
import { PersonPayrollRow } from "../components/person-payroll-row";
import { type WatchlistItem, WatchlistSection } from "../components/watchlist-section";
import { useReceipts } from "../hooks/use-receipts";
import { addMonths, groupByPerson, receiptsInMonth, startOfMonth, sumAmount } from "../lib/payroll";
import { useThemeColors } from "../lib/theme";

export default function Index() {
  const insets = useSafeAreaInsets();
  const { foreground } = useThemeColors();
  const { data = [], isLoading } = useReceipts();
  const [monthOffset, setMonthOffset] = useState(0);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);

  const now = useMemo(() => new Date(), []);
  const month = useMemo(() => addMonths(startOfMonth(now), monthOffset), [now, monthOffset]);
  const previousMonth = useMemo(() => addMonths(month, -1), [month]);
  const monthReceipts = useMemo(() => receiptsInMonth(data, month), [data, month]);
  const previousTotal = useMemo(
    () => sumAmount(receiptsInMonth(data, previousMonth)),
    [data, previousMonth],
  );
  const people = useMemo(() => groupByPerson(monthReceipts), [monthReceipts]);
  const total = useMemo(() => sumAmount(monthReceipts), [monthReceipts]);
  const currency = monthReceipts[0]?.currency ?? "SDG";

  async function addReceipt() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      router.push({
        pathname: "/new",
        params: { path: result.assets[0].uri },
      });
    }
  }

  function exportPlaceholder() {
    Alert.alert("Export Excel", "Excel export is coming next.");
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-4 pb-28 pt-2"
      >
        <View className="flex-row items-center justify-between">
          <MonthSwitcher
            month={month}
            canGoNext={monthOffset < 0}
            onPrev={() => setMonthOffset((offset) => offset - 1)}
            onNext={() => setMonthOffset((offset) => Math.min(0, offset + 1))}
            onToday={() => setMonthOffset(0)}
          />
          <Pressable
            onPress={exportPlaceholder}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Export Excel"
            className="h-10 w-10 items-center justify-center rounded-full border border-border bg-card active:bg-secondary"
          >
            <Share2 size={18} color={foreground} strokeWidth={1.9} />
          </Pressable>
        </View>

        <PayrollSummaryCard
          total={total}
          currency={currency}
          payments={monthReceipts.length}
          peopleCount={people.length}
          previousTotal={previousTotal}
          previousMonth={previousMonth}
        />

        <WatchlistSection
          items={watchlist}
          monthReceipts={monthReceipts}
          onAdd={(item) => setWatchlist((prev) => [...prev, item])}
          onRemove={(id) => setWatchlist((prev) => prev.filter((item) => item.id !== id))}
        />

        <View className="gap-2">
          <View className="flex-row items-center justify-between px-1">
            <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Payments
            </Text>
            {people.length > 0 ? (
              <Text className="text-xs text-muted-foreground">
                {people.length} {people.length === 1 ? "person" : "people"}
              </Text>
            ) : null}
          </View>

          {isLoading ? (
            <View className="items-center py-16">
              <ActivityIndicator />
            </View>
          ) : people.length === 0 ? (
            <EmptyMonth />
          ) : (
            <View className="overflow-hidden rounded-2xl border border-border bg-card">
              {people.map((group, index) => (
                <PersonPayrollRow
                  key={group.key}
                  group={group}
                  isFirst={index === 0}
                  onPressReceipt={(receipt) =>
                    router.push({
                      pathname: "/receipt/[id]",
                      params: { id: receipt.id },
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Fab onPress={addReceipt} />
    </View>
  );
}

function EmptyMonth() {
  return (
    <View className="items-center gap-2 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12">
      <Text className="text-3xl">🧾</Text>
      <Text className="text-sm font-semibold text-foreground">No payments recorded</Text>
      <Text className="text-center text-xs text-muted-foreground">
        Share a Bankak receipt, or tap + to add one.
      </Text>
    </View>
  );
}
