import * as Haptics from "expo-haptics";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { formatMonthLabel } from "../lib/format";
import { useThemeColors } from "../lib/theme";

type MonthSwitcherProps = {
  month: Date;
  canGoNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
};

export function MonthSwitcher({ month, canGoNext, onPrev, onNext, onToday }: MonthSwitcherProps) {
  const { foreground } = useThemeColors();

  function prev() {
    Haptics.selectionAsync().catch(() => {});
    onPrev();
  }

  function next() {
    if (!canGoNext) return;
    Haptics.selectionAsync().catch(() => {});
    onNext();
  }

  return (
    <View className="flex-row items-center gap-0.5 rounded-full border border-border bg-card p-1">
      <Pressable
        onPress={prev}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        className="h-8 w-8 items-center justify-center rounded-full active:bg-secondary"
      >
        <ChevronLeft size={18} color={foreground} strokeWidth={2} />
      </Pressable>

      <Pressable
        onPress={onToday}
        accessibilityRole="button"
        accessibilityLabel="Jump to current month"
        className="px-1.5 active:opacity-60"
      >
        <Text className="text-base font-semibold text-foreground">{formatMonthLabel(month)}</Text>
      </Pressable>

      <Pressable
        onPress={next}
        disabled={!canGoNext}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Next month"
        className={
          canGoNext
            ? "h-8 w-8 items-center justify-center rounded-full active:bg-secondary"
            : "h-8 w-8 items-center justify-center rounded-full opacity-30"
        }
      >
        <ChevronRight size={18} color={foreground} strokeWidth={2} />
      </Pressable>
    </View>
  );
}
