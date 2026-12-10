import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Plus, UserPlus } from "lucide-react-native";
import { useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useWatchlist } from "../hooks/use-watchlist";
import { useAddWatchlistItem } from "../hooks/use-add-watchlist-item";
import { formatAmount } from "../lib/format";
import { type WatchlistFormValues, watchlistSchema } from "../lib/schemas";
import { useThemeColors } from "../lib/theme";

export function WatchlistSection() {
  const insets = useSafeAreaInsets();
  const { isDark, foreground, muted, success } = useThemeColors();

  const { data: items = [], isLoading, error: err, refetch } = useWatchlist();
  const addWatchlistItem = useAddWatchlistItem();

  const sheetRef = useRef<BottomSheetModal>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useForm<WatchlistFormValues>({
    defaultValues: { name: "", amount: "" },
    resolver: zodResolver(watchlistSchema),
    mode: "onChange",
  });

  const currentMonth = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  })();

  const paidIds = new Set(
    items
      .filter((item) => item.checkedMonth === currentMonth)
      .map((item) => item.id),
  );

  const remaining = items.length - paidIds.size;

  const inputStyle = {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: isDark ? "rgba(255,255,255,0.15)" : "#e4e4e7",
    backgroundColor: isDark ? "#171717" : "#ffffff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: isDark ? "#fafafa" : "#0a0a0a",
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.4}
      />
    ),
    [],
  );

  const openSheet = () => sheetRef.current?.present();
  const dismissSheet = () => sheetRef.current?.dismiss();

  const submit = async (values: WatchlistFormValues) => {
    try {
      await addWatchlistItem.mutateAsync({
        name: values.name.trim(),
        amount: values.amount.trim()
          ? Number(values.amount.replace(/,/g, ""))
          : null,
      });

      dismissSheet();
    } catch {
      console.error("Error");
    }
  };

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

  return (
    <>
      {items.length === 0 ? (
        <Pressable
          onPress={openSheet}
          accessibilityRole="button"
          accessibilityLabel="Add someone to your to-pay list"
          className="flex-row items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-4 py-3.5"
        >
          <View className="h-9 w-9 items-center justify-center rounded-full bg-primary/15">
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
          <Plus size={16} color={muted} strokeWidth={2} />
        </Pressable>
      ) : (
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

            <Pressable
              onPress={openSheet}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Add someone to pay"
              className="h-7 w-7 items-center justify-center rounded-full active:bg-secondary"
            >
              <Plus size={16} color={foreground} strokeWidth={2} />
            </Pressable>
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
      )}

      <BottomSheetModal
        ref={sheetRef}
        enableDynamicSizing
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        backdropComponent={renderBackdrop}
        onDismiss={() => {
          reset();
          addWatchlistItem.reset();
        }}
        backgroundStyle={{
          backgroundColor: isDark ? "#0a0a0a" : "#ffffff",
        }}
        handleIndicatorStyle={{ backgroundColor: muted }}
      >
        <BottomSheetView style={{ paddingBottom: insets.bottom + 20 }}>
          <View className="gap-3 px-5 pt-1">
            <Text className="text-lg font-bold text-foreground">
              Add someone to pay
            </Text>
            <Text className="text-sm text-muted-foreground">
              Optional — we'll check them off when their receipt arrives.
            </Text>

            <Controller
              control={control}
              name="name"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <View className="gap-1.5">
                  <BottomSheetTextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Name"
                    placeholderTextColor={muted}
                    autoFocus
                    style={
                      fieldState.error
                        ? { ...inputStyle, borderColor: "#ef4444" }
                        : inputStyle
                    }
                  />
                  {fieldState.error && (
                    <Text className="text-xs text-destructive">
                      {fieldState.error.message}
                    </Text>
                  )}
                </View>
              )}
            />

            <Controller
              control={control}
              name="amount"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <View className="gap-1.5">
                  <BottomSheetTextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Expected amount (optional)"
                    placeholderTextColor={muted}
                    keyboardType="decimal-pad"
                    style={
                      fieldState.error
                        ? { ...inputStyle, borderColor: "#ef4444" }
                        : inputStyle
                    }
                  />
                  {fieldState.error && (
                    <Text className="text-xs text-destructive">
                      {fieldState.error.message}
                    </Text>
                  )}
                </View>
              )}
            />

            {addWatchlistItem.isError && (
              <Text className="text-xs text-destructive">
                Couldn't add this person. Please try again.
              </Text>
            )}

            <View className="mt-2 flex-row gap-3">
              <Pressable
                onPress={dismissSheet}
                disabled={addWatchlistItem.isPending}
                className="flex-1 items-center rounded-2xl border border-border px-4 py-3.5 active:bg-secondary"
              >
                <Text className="font-semibold text-foreground">Cancel</Text>
              </Pressable>

              <Pressable
                onPress={() => handleSubmit(submit)()}
                disabled={!isValid || addWatchlistItem.isPending}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 active:opacity-80"
              >
                {addWatchlistItem.isPending && (
                  <ActivityIndicator size="small" color="#ffffff" />
                )}
                <Text className="font-semibold text-primary-foreground">
                  {addWatchlistItem.isPending ? "Adding..." : "Add"}
                </Text>
              </Pressable>
            </View>
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </>
  );
}
