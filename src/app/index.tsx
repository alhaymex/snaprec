import { useRouter } from "expo-router";
import { useShareIntentContext } from "expo-share-intent";
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const router = useRouter();
  const { hasShareIntent } = useShareIntentContext();

  useEffect(() => {
    if (hasShareIntent) {
      router.push("/shareintent");
    }
  }, [hasShareIntent, router]);

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <View className="flex-1 items-center justify-center gap-8 px-6">
        <View className="items-center gap-3">
          <View className="size-20 items-center justify-center rounded-3xl bg-violet-600">
            <Text className="text-4xl">🎬</Text>
          </View>
          <Text className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            SnapRec
          </Text>
          <Text className="max-w-xs text-center text-base leading-relaxed text-neutral-500 dark:text-neutral-400">
            Capture, recognize, and organize text from your screenshots.
          </Text>
        </View>

        <View className="w-full gap-3">
          <Pressable className="items-center rounded-2xl bg-violet-600 px-6 py-4 active:bg-violet-700">
            <Text className="text-base font-semibold text-white">Get started</Text>
          </Pressable>
          <Pressable className="items-center rounded-2xl border border-neutral-200 px-6 py-4 active:bg-neutral-100 dark:border-neutral-800 dark:active:bg-neutral-900">
            <Text className="text-base font-semibold text-neutral-900 dark:text-white">
              Import a screenshot
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
