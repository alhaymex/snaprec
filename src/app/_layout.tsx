import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { Stack } from "expo-router";
import { ShareIntentProvider } from "expo-share-intent";
import { Text, useColorScheme, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import migrations from "../../drizzle/migrations";
import { db } from "../db";
import { queryClient } from "../lib/query-client";
import "../global.css";

export default function RootLayout() {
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

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ShareIntentProvider
          options={{
            resetOnBackground: true,
          }}
        >
          <BottomSheetModalProvider>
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
                  title: "Payroll",
                  headerLargeTitle: true,
                  headerLargeTitleShadowVisible: false,
                  headerLargeStyle: {
                    backgroundColor: isDark ? "#0a0a0a" : "#ffffff",
                  },
                  headerLargeTitleStyle: { color: isDark ? "#fafafa" : "#0a0a0a" },
                }}
              />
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
          </BottomSheetModalProvider>
        </ShareIntentProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
