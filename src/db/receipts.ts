import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { type NewReceipt, receipts } from "./schema";

export function listReceipts() {
  return db.select().from(receipts).orderBy(desc(receipts.createdAt));
}

export async function getReceipt(id: string) {
  const rows = await db.select().from(receipts).where(eq(receipts.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getReceiptByReferenceNumber(referenceNumber: string) {
  const trimmed = referenceNumber.trim();
  if (!trimmed) return null;
  const rows = await db
    .select()
    .from(receipts)
    .where(eq(receipts.referenceNumber, trimmed))
    .limit(1);
  return rows[0] ?? null;
}

export async function addReceipt(values: NewReceipt) {
  await db.insert(receipts).values(values);
}

export async function updateReceipt(id: string, values: Partial<NewReceipt>) {
  await db
    .update(receipts)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(receipts.id, id));
}

export async function removeReceipt(id: string) {
  await db.delete(receipts).where(eq(receipts.id, id));
}
