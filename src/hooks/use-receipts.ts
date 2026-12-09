import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReceiptFormValues } from "../components/receipt-form";
import {
  getReceipt,
  getReceiptByReferenceNumber,
  listReceipts,
  removeReceipt,
  updateReceipt,
} from "../db/receipts";
import type { ReceiptRow } from "../db/schema";
import { parseBankakDate } from "../lib/bankak-ocr";
import { deleteReceiptImage, getReceiptImageUri } from "../lib/receipt-images";

export const receiptKeys = {
  all: ["receipts"] as const,
  list: () => [...receiptKeys.all, "list"] as const,
  detail: (id: string) => [...receiptKeys.all, "detail", id] as const,
  byReference: (ref: string) => [...receiptKeys.all, "reference", ref] as const,
};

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

/**
 * Fetches a single receipt by ID with its local image URI.
 */
export function useReceipt(id: string | undefined) {
  return useQuery({
    queryKey: receiptKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async (): Promise<ReceiptListItem | null> => {
      if (!id) return null;
      const row = await getReceipt(id);
      if (!row) return null;
      return {
        ...row,
        imageUri: getReceiptImageUri(row.imageFilename),
      };
    },
  });
}

/**
 * Looks up an existing receipt by its reference number (for duplicate checks).
 */
export function useReceiptByReference(referenceNumber: string) {
  const trimmed = referenceNumber.trim();
  return useQuery({
    queryKey: receiptKeys.byReference(trimmed),
    enabled: trimmed.length > 0,
    queryFn: () => getReceiptByReferenceNumber(trimmed),
  });
}

/**
 * Updates an existing receipt's editable fields in SQLite.
 */
export function useUpdateReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, form }: { id: string; form: ReceiptFormValues }) => {
      const parsedAmount = Number.parseFloat(form.amount.replace(/,/g, ""));
      await updateReceipt(id, {
        referenceNumber: form.referenceNumber.trim(),
        transactionAt: parseBankakDate(form.transactionAt),
        transactionType: form.transactionType.trim(),
        amount: Number.isFinite(parsedAmount) ? parsedAmount : 0,
        currency: form.currency.trim() || "SDG",
        fromAccount: form.fromAccount.trim(),
        toAccount: form.toAccount.trim(),
        status: form.status.trim(),
        recipientName: form.recipientName.trim(),
        comment: form.comment.trim() || null,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: receiptKeys.all }),
  });
}

/**
 * Deletes a receipt from SQLite and removes its stored image file.
 */
export function useRemoveReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (receipt: { id: string; imageFilename: string }) => {
      await removeReceipt(receipt.id);
      deleteReceiptImage(receipt.imageFilename);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: receiptKeys.all }),
  });
}
