import { z } from "zod";

function requiredText(message: string) {
  return z.string().refine((value) => value.trim().length > 0, message);
}

function parseAmount(value: string): number {
  return Number.parseFloat(value.replace(/,/g, ""));
}

export const receiptSchema = z.object({
  referenceNumber: requiredText("Reference number is required"),
  transactionAt: z.string(),
  transactionType: z.string(),
  amount: z.string().refine((value) => {
    const amount = parseAmount(value);
    return Number.isFinite(amount) && amount > 0;
  }, "Enter a valid amount"),
  currency: requiredText("Currency is required"),
  fromAccount: z.string(),
  toAccount: z.string(),
  status: z.string(),
  recipientName: z.string(),
  comment: z.string(),
  rawText: z.string(),
});

export const watchlistSchema = z.object({
  name: requiredText("Enter a name"),
  amount: z.string().refine((value) => {
    if (value.trim() === "") return true;
    const amount = parseAmount(value);
    return Number.isFinite(amount) && amount >= 0;
  }, "Enter a valid amount"),
});

export type WatchlistFormValues = z.infer<typeof watchlistSchema>;
