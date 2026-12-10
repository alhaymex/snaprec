import type { ReceiptListItem } from "../hooks/use-receipts";

export function receiptDate(receipt: ReceiptListItem): Date {
  return receipt.transactionAt ?? receipt.createdAt;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function receiptsInMonth(receipts: ReceiptListItem[], month: Date): ReceiptListItem[] {
  const target = monthKey(month);
  return receipts.filter((receipt) => monthKey(receiptDate(receipt)) === target);
}

export function sumAmount(receipts: ReceiptListItem[]): number {
  return receipts.reduce((total, receipt) => total + receipt.amount, 0);
}

export interface PersonGroup {
  key: string;
  name: string;
  account: string;
  currency: string;
  total: number;
  receipts: ReceiptListItem[];
}

/**
 * Groups a month's payments by recipient. The Bankak account is the strongest
 * identity; recipient name is the fallback when no account was captured.
 */
export function groupByPerson(receipts: ReceiptListItem[]): PersonGroup[] {
  const groups = new Map<string, PersonGroup>();

  for (const receipt of receipts) {
    const account = receipt.toAccount.trim();
    const name = receipt.recipientName.trim() || "Unknown recipient";
    const key = account || name.toLowerCase();

    const existing = groups.get(key);
    if (existing) {
      existing.receipts.push(receipt);
      existing.total += receipt.amount;
    } else {
      groups.set(key, {
        key,
        name,
        account,
        currency: receipt.currency,
        total: receipt.amount,
        receipts: [receipt],
      });
    }
  }

  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      receipts: [...group.receipts].sort(
        (a, b) => receiptDate(b).getTime() - receiptDate(a).getTime(),
      ),
    }))
    .sort((a, b) => receiptDate(b.receipts[0]).getTime() - receiptDate(a.receipts[0]).getTime());
}

export function personInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join(".");
}

export function maskAccount(account: string): string {
  const digits = account.replace(/\D/g, "");
  if (digits.length < 4) return "";
  return `••${digits.slice(-4)}`;
}
