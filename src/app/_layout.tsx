import { QueryClientProvider } from "@tanstack/react-query";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { Stack, useRouter } from "expo-router";
import { ShareIntentProvider } from "expo-share-intent";
import { Text, View } from "react-native";
import migrations from "../../drizzle/migrations";
import { db } from "../db";
import { queryClient } from "../lib/query-client";
import "../global.css";

export default function RootLayout() {
  const router = useRouter();
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-background p-6">
        <Text className="text-center text-destructive">
          Database migration failed: {error.message}
        </Text>
      </View>
    );
  }

  if (!success) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ShareIntentProvider
        options={{
          resetOnBackground: true,
          onResetShareIntent: () => router.replace("/"),
        }}
      >
        <Stack>
          <Stack.Screen name="new" options={{ presentation: "modal", headerShown: false }} />
        </Stack>
      </ShareIntentProvider>
    </QueryClientProvider>
  );
}
