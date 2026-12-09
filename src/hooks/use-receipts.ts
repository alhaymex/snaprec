import { useQuery } from "@tanstack/react-query";
import { receiptKeys } from "../db/queries";
import { listReceipts } from "../db/receipts";
import type { ReceiptRow } from "../db/schema";
import { getReceiptImageUri } from "../lib/receipt-images";

export type ReceiptListItem = ReceiptRow & {
  imageUri: string;
};

/**
 * Fetches all saved receipts from SQLite ordered newest-first,
 * attaching each receipt's local image URI.
 */
export function useReceipts() {
  return useQuery({
    queryKey: receiptKeys.list(),
    queryFn: async (): Promise<ReceiptListItem[]> => {
      const rows = await listReceipts();
      return rows.map((row) => ({
        ...row,
        imageUri: getReceiptImageUri(row.imageFilename),
      }));
    },
  });
}
