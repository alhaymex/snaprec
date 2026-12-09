import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fab } from "../components/fab";
import { type Receipt, ReceiptCard } from "../components/receipt-card";

const DAY = 24 * 60 * 60 * 1000;

const RECEIPTS: Receipt[] = [];

const FILTERS = ["All", "This week", "This month"] as const;
type Filter = (typeof FILTERS)[number];

function matchesFilter(receipt: Receipt, filter: Filter) {
  if (filter === "All") {
    return true;
  }
  const windowDays = filter === "This week" ? 7 : 30;
  return Date.now() - new Date(receipt.date).getTime() <= windowDays * DAY;
}

export default function Index() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>("All");
  const receipts = RECEIPTS.filter((receipt) => matchesFilter(receipt, filter));

  async function addReceipt() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      router.push({
        pathname: "/shareintent",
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
          <Text className="text-3xl font-bold tracking-tight text-foreground">Receipts</Text>
          <Text className="text-sm text-muted-foreground">{receipts.length} saved</Text>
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
        data={receipts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ReceiptCard receipt={item} />}
        contentContainerClassName="gap-3 px-4 pb-24"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="items-center py-20">
            <Text className="text-muted-foreground">No receipts yet</Text>
          </View>
        }
      />

      <Fab onPress={addReceipt} />
    </View>
  );
}
