import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteReceiptImage, saveReceiptImage } from "../lib/receipt-images";
import { addReceipt, listReceipts, removeReceipt } from "./receipts";
import type { NewReceipt } from "./schema";

export const receiptKeys = {
  all: ["receipts"] as const,
  list: () => [...receiptKeys.all, "list"] as const,
};

export function useReceipts() {
  return useQuery({
    queryKey: receiptKeys.list(),
    queryFn: async () => listReceipts(),
  });
}

export function useAddReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: NewReceipt) => addReceipt(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: receiptKeys.all }),
  });
}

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

type SaveReceiptInput = Omit<NewReceipt, "imageFilename"> & {
  sourceImageUri: string;
};

export function useSaveReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sourceImageUri, ...values }: SaveReceiptInput) => {
      const imageFilename = saveReceiptImage(sourceImageUri);
      try {
        await addReceipt({ ...values, imageFilename });
      } catch (error) {
        deleteReceiptImage(imageFilename);
        throw error;
      }
      return imageFilename;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: receiptKeys.all }),
  });
}
