import { useColorScheme } from "react-native";

/**
 * Explicit icon colors for native SVG icons (lucide), which don't pick up
 * Tailwind classes. Values mirror the semantic tokens in global.css.
 */
export function useThemeColors() {
  const isDark = useColorScheme() === "dark";

  return {
    isDark,
    foreground: isDark ? "#fafafa" : "#0a0a0a",
    muted: isDark ? "#a1a1aa" : "#71717a",
    success: isDark ? "#34d399" : "#059669",
    destructive: isDark ? "#f87171" : "#dc2626",
  } as const;
}
