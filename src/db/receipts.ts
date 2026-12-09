import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { type NewReceipt, receipts } from "./schema";

export function listReceipts() {
  return db.select().from(receipts).orderBy(desc(receipts.createdAt));
}

export async function addReceipt(values: NewReceipt) {
  await db.insert(receipts).values(values);
}

export async function removeReceipt(id: string) {
  await db.delete(receipts).where(eq(receipts.id, id));
}
