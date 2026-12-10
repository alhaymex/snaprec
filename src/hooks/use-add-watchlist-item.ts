import { useMutation, useQueryClient } from "@tanstack/react-query";
import { watchlistKeys } from "./use-watchlist";
import { NewWatchlistRow } from "@/db/schema";
import { addWatchlistRecord } from "@/db/watchlist";
import { randomUUID } from "expo-crypto";

type createWatchlistValues = Omit<NewWatchlistRow, "id">;

export function useAddWatchlistItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: createWatchlistValues) => {
      const newId = randomUUID();

      await addWatchlistRecord({
        id: newId,
        name: values.name,
        amount: values.amount,
        checkedMonth: null,
      });

      return newId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: watchlistKeys.all,
      });
    },
  });
}
