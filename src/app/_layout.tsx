import { Stack, useRouter } from "expo-router";
import { ShareIntentProvider } from "expo-share-intent";
import "../global.css";

export default function RootLayout() {
  const router = useRouter();

  return (
    <ShareIntentProvider
      options={{
        resetOnBackground: true,
        onResetShareIntent: () => router.replace("/"),
      }}
    >
      <Stack />
    </ShareIntentProvider>
  );
}
