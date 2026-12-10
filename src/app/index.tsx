import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fab } from "../components/fab";
import { MonthReceiptsCard, type MonthReceiptsGroup } from "../components/month-receipts-card";
import { type ReceiptListItem, useReceipts } from "../hooks/use-receipts";

const DAY = 24 * 60 * 60 * 1000;

const FILTERS = ["All", "This week", "This month"] as const;
type Filter = (typeof FILTERS)[number];

function matchesFilter(receipt: ReceiptListItem, filter: Filter) {
  if (filter === "All") {
    return true;
  }
  const windowDays = filter === "This week" ? 7 : 30;
  const date = receipt.transactionAt ?? receipt.createdAt;
  return Date.now() - date.getTime() <= windowDays * DAY;
}

function groupByMonth(receipts: ReceiptListItem[]): MonthReceiptsGroup[] {
  const groups = new Map<string, MonthReceiptsGroup>();

  const sorted = [...receipts].sort((a, b) => {
    const aTime = (a.transactionAt ?? a.createdAt).getTime();
    const bTime = (b.transactionAt ?? b.createdAt).getTime();
    return bTime - aTime;
  });

  for (const receipt of sorted) {
    const date = receipt.transactionAt ?? receipt.createdAt;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const existing = groups.get(key);
    if (existing) {
      existing.receipts.push(receipt);
    } else {
      const label = date.toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      });
      groups.set(key, { key, label, receipts: [receipt] });
    }
  }

  return Array.from(groups.values());
}

export default function Index() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>("All");
  const { data = [], isLoading } = useReceipts();

  const filtered = useMemo(
    () => data.filter((receipt) => matchesFilter(receipt, filter)),
    [data, filter],
  );
  const monthGroups = useMemo(() => groupByMonth(filtered), [filtered]);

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

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="gap-3 pb-3 pt-2">
        <View className="px-4">
          {/*<Text className="text-3xl font-bold tracking-tight text-foreground">Receipts</Text>*/}
          <Text className="text-sm text-muted-foreground">{filtered.length} saved</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-4"
        >
          {FILTERS.map((item) => {
            const active = item === filter;
            return (
              <Pressable
                key={item}
                onPress={() => {
                  if (item !== filter) {
                    Haptics.selectionAsync().catch(() => {});
                    setFilter(item);
                  }
                }}
                className={
                  active
                    ? "rounded-full bg-primary px-4 py-2"
                    : "rounded-full border border-border px-4 py-2"
                }
              >
                <Text
                  className={
                    active
                      ? "text-sm font-semibold text-primary-foreground"
                      : "text-sm font-medium text-muted-foreground"
                  }
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={monthGroups}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <MonthReceiptsCard
            group={item}
            onPressReceipt={(receipt) =>
              router.push({ pathname: "/receipt/[id]", params: { id: receipt.id } })
            }
          />
        )}
        contentContainerClassName="gap-4 px-4 pb-24"
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        ListEmptyComponent={
          <View className="items-center py-20">
            {isLoading ? (
              <ActivityIndicator />
            ) : (
              <Text className="text-muted-foreground">No receipts yet</Text>
            )}
          </View>
        }
      />

      <Fab onPress={addReceipt} />
    </View>
  );
}
