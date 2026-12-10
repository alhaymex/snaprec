import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReceiptFormValues } from "../components/receipt-form";
import { addReceipt, getReceiptByReferenceNumber } from "../db/receipts";
import { parseBankakDate } from "../lib/bankak-ocr";
import { deleteReceiptImage, saveReceiptImage } from "../lib/receipt-images";
import { receiptKeys } from "./use-receipts";
import { randomUUID } from "expo-crypto";

export interface CreateReceiptInput {
  sourceImageUri: string;
  form: ReceiptFormValues;
}

function normalizeFileUri(uri: string): string {
  return uri.startsWith("/") ? `file://${uri}` : uri;
}

/**
 * Copies the receipt image into app document storage and inserts the parsed
 * receipt record into SQLite, rolling back the stored file if the insert fails.
 */
export function useCreateReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sourceImageUri, form }: CreateReceiptInput) => {
      const referenceNumber = form.referenceNumber.trim();
      if (referenceNumber) {
        const existing = await getReceiptByReferenceNumber(referenceNumber);
        if (existing) {
          throw new Error(`Receipt #${referenceNumber} is already saved.`);
        }
      }

      const imageFilename = saveReceiptImage(normalizeFileUri(sourceImageUri));
      const parsedAmount = Number.parseFloat(form.amount.replace(/,/g, ""));
      const transactionAt = parseBankakDate(form.transactionAt);

      const newId = randomUUID();

      try {
        await addReceipt({
          id: newId,
          referenceNumber,
          transactionAt,
          transactionType: form.transactionType.trim(),
          amount: Number.isFinite(parsedAmount) ? parsedAmount : 0,
          currency: form.currency.trim() || "SDG",
          fromAccount: form.fromAccount.trim(),
          toAccount: form.toAccount.trim(),
          status: form.status.trim(),
          recipientName: form.recipientName.trim(),
          comment: form.comment.trim() || null,
          rawText: form.rawText,
          imageFilename,
        });
      } catch (error) {
        deleteReceiptImage(imageFilename);
        throw error;
      }

      return imageFilename;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: receiptKeys.all }),
  });
}
