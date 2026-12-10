import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { type NewWatchlistRow, watchlist } from "./schema";

export function listWatchlist() {
  return db.select().from(watchlist).orderBy(desc(watchlist.createdAt));
}

export async function addWatchlistRecord(values: NewWatchlistRow) {
  await db.insert(watchlist).values(values);
}
