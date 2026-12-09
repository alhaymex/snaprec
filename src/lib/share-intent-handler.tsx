import { useRouter } from "expo-router";
import { useShareIntent } from "expo-share-intent";
import { useEffect } from "react";

export function ShareIntentHandler() {
  const router = useRouter();

  const { hasShareIntent, shareIntent, resetShareIntent, error } =
    useShareIntent();

  useEffect(() => {
    if (!hasShareIntent || !shareIntent) return;

    const images = shareIntent.files;

    if (!images?.length) {
      resetShareIntent();
      return;
    }

    router.push({
      pathname: "/new",
      params: {
        image: JSON.stringify(images[0]),
      },
    });
  }, [hasShareIntent, shareIntent]);

  return null;
}
