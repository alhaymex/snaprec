import { QueryClientProvider } from "@tanstack/react-query";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { Stack, useRouter } from "expo-router";
import { ShareIntentProvider } from "expo-share-intent";
import { Text, useColorScheme, View } from "react-native";
import migrations from "../../drizzle/migrations";
import { db } from "../db";
import { queryClient } from "../lib/query-client";
import "../global.css";
import { ClearGlassButton } from "@/components/glass-button";

export default function RootLayout() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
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

  const iconTint = isDark ? "#fafafa" : "#0a0a0a";

  return (
    <QueryClientProvider client={queryClient}>
      <ShareIntentProvider
        options={{
          resetOnBackground: true,
        }}
      >
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: isDark ? "#0a0a0a" : "#ffffff" },
            headerTintColor: isDark ? "#fafafa" : "#0a0a0a",
            headerTitleStyle: { color: isDark ? "#fafafa" : "#0a0a0a" },
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              title: "SnapRec",
              headerLargeTitle: true,
              headerLargeTitleShadowVisible: false,
              headerLargeStyle: {
                backgroundColor: isDark ? "#0a0a0a" : "#ffffff",
              },
              headerLargeTitleStyle: { color: isDark ? "#fafafa" : "#0a0a0a" },
            }}
          >
            <Stack.Toolbar placement="right">
              <Stack.Toolbar.View hidesSharedBackground>
                <ClearGlassButton
                  symbol={{ ios: "line.3.horizontal", android: "more_vert" }}
                  label="Menu"
                  tint={iconTint}
                  onPress={() => router.push("/")}
                />
              </Stack.Toolbar.View>
            </Stack.Toolbar>
          </Stack.Screen>
          <Stack.Screen name="new" options={{ presentation: "modal", headerShown: false }} />
          <Stack.Screen
            name="receipt/[id]"
            options={{
              presentation: "modal",
              title: "Receipt details",
              headerTransparent: false,
            }}
          />
        </Stack>
      </ShareIntentProvider>
    </QueryClientProvider>
  );
}
