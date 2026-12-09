import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useShareIntentContext } from "expo-share-intent";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  EMPTY_RECEIPT_FORM,
  ReceiptForm,
  type ReceiptFormValues,
} from "../components/receipt-form";
import { useSaveReceipt } from "../db/queries";
import { extractBankakReceipt } from "../lib/bankak-ocr";

function resolveImagePath(
  routePath: string | undefined,
  routeImage: string | undefined,
  shareIntentPath: string | undefined,
): string | null {
  if (routePath) return routePath;
  if (routeImage) {
    try {
      const parsed = JSON.parse(routeImage) as { path?: string };
      if (parsed?.path) return parsed.path;
    } catch {
      // Ignore malformed JSON param and fall back to shareIntent context
    }
  }
  return shareIntentPath ?? null;
}

function toImageUri(path: string): string {
  return path.startsWith("/") ? `file://${path}` : path;
}

export default function NewReceiptScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shareIntent, resetShareIntent } = useShareIntentContext();
  const { path: routePath, image: routeImage } = useLocalSearchParams<{
    path?: string;
    image?: string;
  }>();

  const path = resolveImagePath(routePath, routeImage, shareIntent.files?.[0]?.path);

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [form, setForm] = useState<ReceiptFormValues>(EMPTY_RECEIPT_FORM);
  const [error, setError] = useState<string | null>(null);
  const saveReceipt = useSaveReceipt();

  useEffect(() => {
    if (!path) return;

    let cancelled = false;

    async function run(imagePath: string) {
      setStatus("loading");
      setError(null);
      try {
        const receipt = await extractBankakReceipt(imagePath);
        if (!cancelled) {
          setForm({
            referenceNumber: receipt.referenceNumber,
            transactionAt: receipt.transactionAt,
            transactionType: receipt.transactionType,
            amount: receipt.amount > 0 ? String(receipt.amount) : "",
            currency: receipt.currency,
            fromAccount: receipt.fromAccount,
            toAccount: receipt.toAccount,
            status: receipt.status,
            recipientName: receipt.recipientName,
            comment: receipt.comment ?? "",
            rawText: receipt.rawText,
          });
          setStatus("ready");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Text recognition failed");
          setStatus("error");
        }
      }
    }

    run(path);

    return () => {
      cancelled = true;
    };
  }, [path]);

  function updateField<K extends keyof ReceiptFormValues>(key: K, value: ReceiptFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function finish() {
    resetShareIntent(true);
    router.replace("/");
  }

  async function confirm() {
    if (!path) return;
    const parsedAmount = Number.parseFloat(form.amount.replace(/,/g, ""));
    try {
      await saveReceipt.mutateAsync({
        sourceImageUri: path,
        referenceNumber: form.referenceNumber.trim(),
        transactionAt: form.transactionAt.trim(),
        transactionType: form.transactionType.trim(),
        amount: Number.isFinite(parsedAmount) ? parsedAmount : 0,
        currency: form.currency.trim() || "SDG",
        fromAccount: form.fromAccount.trim(),
        toAccount: form.toAccount.trim(),
        status: form.status.trim(),
        recipientName: form.recipientName.trim(),
        comment: form.comment.trim() || null,
        rawText: form.rawText,
      });
      finish();
    } catch (err) {
      Alert.alert(
        "Could not save receipt",
        err instanceof Error ? err.message : "Failed to save receipt",
      );
    }
  }

  if (!path) {
    return (
      <View
        className="flex-1 items-center justify-center gap-4 bg-background px-6"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <Text className="text-center text-base text-muted-foreground">No image selected.</Text>
        <Pressable onPress={finish} className="rounded-2xl bg-primary px-6 py-3 active:opacity-80">
          <Text className="font-semibold text-primary-foreground">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 px-4 py-4"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
        >
          <Text className="text-2xl font-bold tracking-tight text-foreground">Review receipt</Text>

          <View
            className="w-56 self-center overflow-hidden rounded-2xl border border-border bg-muted"
            style={{ aspectRatio: 9 / 16 }}
          >
            <Image
              source={{ uri: toImageUri(path) }}
              style={{ width: "100%", height: "100%" }}
              contentFit="contain"
            />
          </View>

          {status === "loading" ? (
            <View className="flex-row items-center gap-3 rounded-2xl border border-border p-4">
              <ActivityIndicator />
              <Text className="text-muted-foreground">Recognizing receipt fields…</Text>
            </View>
          ) : null}

          {status === "error" ? (
            <View className="gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 p-4">
              <Text className="font-semibold text-destructive">Could not read the receipt</Text>
              <Text className="text-sm text-destructive">{error}</Text>
            </View>
          ) : null}

          {status === "ready" ? (
            <>
              <ReceiptForm values={form} onChange={updateField} />

              <View className="flex-row gap-3 pt-2">
                <Pressable
                  onPress={finish}
                  disabled={saveReceipt.isPending}
                  className="flex-1 items-center rounded-2xl border border-border px-6 py-4 active:bg-secondary"
                >
                  <Text className="font-semibold text-foreground">Discard</Text>
                </Pressable>
                <Pressable
                  onPress={confirm}
                  disabled={saveReceipt.isPending}
                  className="flex-1 items-center rounded-2xl bg-primary px-6 py-4 active:opacity-80"
                >
                  <Text className="font-semibold text-primary-foreground">
                    {saveReceipt.isPending ? "Saving…" : "Confirm"}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
