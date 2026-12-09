import { Image } from "expo-image";
import { Stack, useLocalSearchParams, usePreventRemove, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  PlatformColor,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ClearGlassButton } from "@/components/glass-button";
import {
  EMPTY_RECEIPT_FORM,
  ReceiptForm,
  type ReceiptFormValues,
} from "../../components/receipt-form";
import { useReceipt, useRemoveReceipt, useUpdateReceipt } from "../../hooks/use-receipts";
import { formatTransactionDateInput } from "../../lib/bankak-ocr";

export default function ReceiptDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isDark = useColorScheme() === "dark";

  const { data: receipt, isLoading } = useReceipt(id);
  const updateReceipt = useUpdateReceipt();
  const removeReceipt = useRemoveReceipt();

  const [initialForm, setInitialForm] = useState<ReceiptFormValues>(EMPTY_RECEIPT_FORM);
  const [form, setForm] = useState<ReceiptFormValues>(EMPTY_RECEIPT_FORM);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const isDirty = useMemo(
    () =>
      form.referenceNumber !== initialForm.referenceNumber ||
      form.transactionAt !== initialForm.transactionAt ||
      form.transactionType !== initialForm.transactionType ||
      form.amount !== initialForm.amount ||
      form.currency !== initialForm.currency ||
      form.fromAccount !== initialForm.fromAccount ||
      form.toAccount !== initialForm.toAccount ||
      form.status !== initialForm.status ||
      form.recipientName !== initialForm.recipientName ||
      form.comment !== initialForm.comment,
    [form, initialForm],
  );

  useEffect(() => {
    if (!receipt) return;
    const loaded: ReceiptFormValues = {
      referenceNumber: receipt.referenceNumber,
      transactionAt: receipt.transactionAt ? formatTransactionDateInput(receipt.transactionAt) : "",
      transactionType: receipt.transactionType,
      amount: String(receipt.amount),
      currency: receipt.currency,
      fromAccount: receipt.fromAccount,
      toAccount: receipt.toAccount,
      status: receipt.status,
      recipientName: receipt.recipientName,
      comment: receipt.comment ?? "",
      rawText: receipt.rawText,
    };
    setInitialForm(loaded);
    setForm(loaded);
  }, [receipt]);

  usePreventRemove(isDirty && !isClosing, ({ repeat }) => {
    Alert.alert("Unsaved changes", "You have unsaved changes. Discard them?", [
      { text: "Keep editing", style: "cancel" },
      {
        text: "Discard",
        style: "destructive",
        onPress: () => repeat(),
      },
    ]);
  });

  useEffect(() => {
    if (!isClosing) return;
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }, [isClosing, router]);

  function updateField<K extends keyof ReceiptFormValues>(key: K, value: ReceiptFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  async function save() {
    if (!receipt || !isDirty || updateReceipt.isPending) return;
    try {
      await updateReceipt.mutateAsync({ id: receipt.id, form });
      setIsClosing(true);
    } catch (err) {
      Alert.alert(
        "Could not update receipt",
        err instanceof Error ? err.message : "Failed to save changes",
      );
    }
  }

  function confirmDelete() {
    if (!receipt) return;
    Alert.alert("Delete receipt?", "This will permanently remove the receipt and its image.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await removeReceipt.mutateAsync({
              id: receipt.id,
              imageFilename: receipt.imageFilename,
            });
            setIsClosing(true);
          } catch (err) {
            Alert.alert(
              "Could not delete receipt",
              err instanceof Error ? err.message : "Failed to delete receipt",
            );
          }
        },
      },
    ]);
  }

  if (isLoading) {
    return (
      <View
        className="flex-1 items-center justify-center bg-background"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  if (!receipt) {
    return (
      <View
        className="flex-1 items-center justify-center gap-4 bg-background px-6"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <Text className="text-base text-muted-foreground">Receipt not found.</Text>
        <Pressable onPress={goBack} className="rounded-2xl bg-primary px-6 py-3 active:opacity-80">
          <Text className="font-semibold text-primary-foreground">Go back</Text>
        </Pressable>
      </View>
    );
  }

  const iconTint = isDark ? "#fafafa" : "#0a0a0a";

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
      <Stack.Screen options={{ headerBackVisible: false }} />

      <Stack.Toolbar placement="left">
        <Stack.Toolbar.View hidesSharedBackground>
          <ClearGlassButton symbol="arrow.backward" label="Back" tint={iconTint} onPress={goBack} />
        </Stack.Toolbar.View>
      </Stack.Toolbar>

      <Stack.Toolbar placement="right">
        <Stack.Toolbar.View hidesSharedBackground>
          <ClearGlassButton
            symbol="trash"
            label="Delete"
            tint={PlatformColor("systemRed")}
            onPress={confirmDelete}
          />
        </Stack.Toolbar.View>
        <Stack.Toolbar.View hidesSharedBackground>
          <ClearGlassButton
            symbol="checkmark"
            label="Save"
            tint={isDirty ? iconTint : "#8e8e93"}
            disabled={!isDirty || updateReceipt.isPending}
            onPress={save}
          />
        </Stack.Toolbar.View>
      </Stack.Toolbar>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 px-4 py-4"
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
        >
          <Pressable
            onPress={() => setViewerOpen(true)}
            className="w-72 self-center overflow-hidden rounded-2xl border border-border bg-muted active:opacity-90"
            style={{ aspectRatio: 9 / 16 }}
          >
            <Image
              source={{ uri: receipt.imageUri }}
              style={{ width: "100%", height: "100%" }}
              contentFit="contain"
            />
          </Pressable>
          <Text className="text-center text-xs text-muted-foreground">
            Tap image to view full screen
          </Text>

          <ReceiptForm values={form} onChange={updateField} />
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={viewerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerOpen(false)}
      >
        <View
          className="flex-1 bg-black"
          style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
        >
          <View className="flex-row justify-end px-4 py-3">
            <Pressable
              onPress={() => setViewerOpen(false)}
              hitSlop={10}
              className="rounded-full bg-white/15 px-4 py-2 active:opacity-80"
            >
              <Text className="font-semibold text-white">Close</Text>
            </Pressable>
          </View>
          <View className="flex-1 px-2 pb-4">
            <Image
              source={{ uri: receipt.imageUri }}
              style={{ width: "100%", height: "100%" }}
              contentFit="contain"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
