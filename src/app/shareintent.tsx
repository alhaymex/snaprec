import { recognizeText } from "@infinitered/react-native-mlkit-text-recognition";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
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
import { SafeAreaView } from "react-native-safe-area-context";

export default function ShareIntent() {
  const router = useRouter();
  const { shareIntent, resetShareIntent } = useShareIntentContext();

  const file = shareIntent.files?.[0] ?? null;

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [recognized, setRecognized] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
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

    run(file.path);

    return () => {
      cancelled = true;
    };
  }, [file]);

  function finish() {
    resetShareIntent(true);
    router.replace("/");
  }

  function confirm() {
    Alert.alert("Receipt confirmed", "", [{ text: "Done", onPress: finish }]);
  }

  if (!file) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center gap-4 bg-white px-6 dark:bg-neutral-950">
        <Text className="text-center text-base text-neutral-500 dark:text-neutral-400">
          No image was shared to SnapRec.
        </Text>
        <Pressable
          onPress={finish}
          className="rounded-2xl bg-violet-600 px-6 py-3 active:bg-violet-700"
        >
          <Text className="font-semibold text-white">Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 px-4 py-4"
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Review receipt
          </Text>

          <View className="h-80 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900">
            <Image source={{ uri: file.path }} className="h-full w-full" contentFit="contain" />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Extracted text
            </Text>

            {status === "loading" ? (
              <View className="flex-row items-center gap-3 rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
                <ActivityIndicator />
                <Text className="text-neutral-500 dark:text-neutral-400">Recognizing text…</Text>
              </View>
            ) : null}

            {status === "error" ? (
              <View className="gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
                <Text className="font-semibold text-red-700 dark:text-red-300">
                  Could not read the receipt
                </Text>
                <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>
              </View>
            ) : null}

            {status === "ready" ? (
              <TextInput
                multiline
                value={recognized}
                onChangeText={setRecognized}
                className="min-h-40 rounded-2xl border border-neutral-200 p-4 text-base leading-relaxed text-neutral-900 dark:border-neutral-800 dark:text-white"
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
              className="flex-1 items-center rounded-2xl border border-neutral-200 px-6 py-4 active:bg-neutral-100 dark:border-neutral-800 dark:active:bg-neutral-900"
            >
              <Text className="font-semibold text-neutral-900 dark:text-white">Discard</Text>
            </Pressable>
            <Pressable
              onPress={confirm}
              className="flex-1 items-center rounded-2xl bg-violet-600 px-6 py-4 active:bg-violet-700"
            >
              <Text className="font-semibold text-white">Confirm</Text>
            </Pressable>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
