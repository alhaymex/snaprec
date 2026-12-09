import { recognizeText } from "@infinitered/react-native-mlkit-text-recognition";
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
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ShareIntent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shareIntent, resetShareIntent } = useShareIntentContext();
  const { path: routePath } = useLocalSearchParams<{ path?: string }>();

  const path = routePath ?? shareIntent.files?.[0]?.path ?? null;

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [recognized, setRecognized] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!path) {
      return;
    }

    let cancelled = false;

    async function run(path: string) {
      setStatus("loading");
      setError(null);
      try {
        const { text } = await recognizeText(path);
        if (!cancelled) {
          setRecognized(text);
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

  function finish() {
    resetShareIntent(true);
    router.replace("/");
  }

  function confirm() {
    Alert.alert("Receipt confirmed", "", [{ text: "Done", onPress: finish }]);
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
        >
          <Text className="text-2xl font-bold tracking-tight text-foreground">Review receipt</Text>

          <View className="h-80 w-full overflow-hidden rounded-2xl border border-border bg-muted">
            <Image source={{ uri: path }} className="h-full w-full" contentFit="contain" />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Extracted text
            </Text>

            {status === "loading" ? (
              <View className="flex-row items-center gap-3 rounded-2xl border border-border p-4">
                <ActivityIndicator />
                <Text className="text-muted-foreground">Recognizing text…</Text>
              </View>
            ) : null}

            {status === "error" ? (
              <View className="gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 p-4">
                <Text className="font-semibold text-destructive">Could not read the receipt</Text>
                <Text className="text-sm text-destructive">{error}</Text>
              </View>
            ) : null}

            {status === "ready" ? (
              <TextInput
                multiline
                value={recognized}
                onChangeText={setRecognized}
                className="min-h-40 rounded-2xl border border-input bg-card p-4 text-base leading-relaxed text-foreground"
                placeholder="Recognized text will appear here"
                placeholderTextColor="#9ca3af"
                textAlignVertical="top"
              />
            ) : null}
          </View>
        </ScrollView>

        {status === "ready" ? (
          <View className="flex-row gap-3 px-4 pb-4">
            <Pressable
              onPress={finish}
              className="flex-1 items-center rounded-2xl border border-border px-6 py-4 active:bg-secondary"
            >
              <Text className="font-semibold text-foreground">Discard</Text>
            </Pressable>
            <Pressable
              onPress={confirm}
              className="flex-1 items-center rounded-2xl bg-primary px-6 py-4 active:opacity-80"
            >
              <Text className="font-semibold text-primary-foreground">Confirm</Text>
            </Pressable>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}
