import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

/**
 * A snapshot of what the bank printed. Never edited to follow watchlist
 * changes: toAccount and recipientName are facts, not references.
 */
export const receipts = sqliteTable("receipts", {
  id: text("id").primaryKey(),
  referenceNumber: text("reference_number").notNull().unique(),
  transactionAt: integer("transaction_at", { mode: "timestamp_ms" }),
  transactionType: text("transaction_type").notNull(),
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("SDG"),
  fromAccount: text("from_account").notNull(),
  toAccount: text("to_account").notNull(),
  status: text("status").notNull(),
  recipientName: text("recipient_name").notNull(),
  comment: text("comment"),
  rawText: text("raw_text").notNull().default(""),
  imageFilename: text("image_filename").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** People the user wants to pay. Persists month to month. */
export const watchlist = sqliteTable("watchlist", {
  id: text("id").primaryKey(),
  name: text().notNull(),
  amount: real("amount"),
  checkedMonth: text("checked_month"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type ReceiptRow = typeof receipts.$inferSelect;
export type NewReceipt = typeof receipts.$inferInsert;
export type WatchlistRow = typeof watchlist.$inferSelect;
export type NewWatchlistRow = typeof watchlist.$inferInsert;
