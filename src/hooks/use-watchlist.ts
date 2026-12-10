import { type WatchlistRow } from "@/db/schema";
import { listWatchlist } from "@/db/watchlist";
import { useQuery } from "@tanstack/react-query";

export const watchlistKeys = {
  all: ["watchlist"] as const,
  list: () => [...watchlistKeys.all, "list"] as const,
  detail: (id: string) => [...watchlistKeys.all, "detail", id] as const,
};

export function useWatchlist() {
  return useQuery({
    queryKey: watchlistKeys.list(),
    queryFn: async (): Promise<WatchlistRow[]> => {
      return await listWatchlist();
    },
  });
}
