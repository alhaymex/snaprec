import { type OcrLine, type OcrRegion, type OcrResult, recognize } from "react-native-glyph-ocr";

/**
 * Crops out the Bankak app header and bottom action bar before OCR runs,
 * keeping generous vertical padding for different screen aspect ratios.
 */
export const BANKAK_TABLE_ROI: OcrRegion = {
  x: 0,
  y: 0.12,
  width: 1,
  height: 0.6,
  unit: "normalized",
};

export interface ParsedBankakReceipt {
  referenceNumber: string;
  transactionAt: string;
  transactionType: string;
  amount: number;
  currency: string;
  fromAccount: string;
  toAccount: string;
  status: string;
  recipientName: string;
  comment: string | null;
  rawText: string;
}

type BankakField =
  | "referenceNumber"
  | "transactionAt"
  | "transactionType"
  | "amount"
  | "fromAccount"
  | "toAccount"
  | "status"
  | "recipientName"
  | "comment";

const FIELD_ORDER: readonly BankakField[] = [
  "referenceNumber",
  "transactionAt",
  "transactionType",
  "amount",
  "fromAccount",
  "toAccount",
  "status",
  "recipientName",
  "comment",
];

const LABEL_SPLIT_X = 0.58;
const ROW_Y_TOLERANCE = 0.025;

function lineCenterY(line: OcrLine): number {
  return line.boundingBox.y + line.boundingBox.height / 2;
}

function lineCenterX(line: OcrLine): number {
  return line.boundingBox.x + line.boundingBox.width / 2;
}

function matchLabelToField(label: string): BankakField | null {
  const normalized = label.replace(/\s+/g, " ").trim();
  if (normalized.includes("رقم")) return "referenceNumber";
  if (normalized.includes("التاريخ") || normalized.includes("الوقت")) return "transactionAt";
  if (normalized.includes("نوع")) return "transactionType";
  if (normalized.includes("المبلغ")) return "amount";
  if (normalized.includes("المرسل") || normalized.includes("المستفيد")) return "recipientName";
  if (normalized.includes("الحالة")) return "status";
  if (normalized.includes("التعليق")) return "comment";
  if (normalized === "من" || normalized.startsWith("من ")) return "fromAccount";
  if (normalized === "إلى" || normalized === "الى" || normalized.includes("إلى")) {
    return "toAccount";
  }
  return null;
}

function groupLinesIntoRows(lines: readonly OcrLine[]): OcrLine[][] {
  const sorted = [...lines].sort((a, b) => lineCenterY(a) - lineCenterY(b));
  const rows: OcrLine[][] = [];

  for (const line of sorted) {
    const y = lineCenterY(line);
    const currentRow = rows[rows.length - 1];
    if (currentRow) {
      const rowY = currentRow.reduce((sum, item) => sum + lineCenterY(item), 0) / currentRow.length;
      if (Math.abs(y - rowY) <= ROW_Y_TOLERANCE) {
        currentRow.push(line);
        continue;
      }
    }
    rows.push([line]);
  }

  return rows;
}

function parseAmount(raw: string): number {
  const cleaned = raw.replace(/,/g, "").replace(/[^\d.]/g, "");
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function parseBankakOcrResult(result: OcrResult): ParsedBankakReceipt {
  const lines = result.blocks.flatMap((block) => block.lines);
  const rows = groupLinesIntoRows(lines);
  const fields: Partial<Record<BankakField, string>> = {};
  const unmatchedValues: string[] = [];

  for (const row of rows) {
    const sortedX = [...row].sort((a, b) => lineCenterX(a) - lineCenterX(b));
    const labelText = sortedX
      .filter((line) => lineCenterX(line) >= LABEL_SPLIT_X)
      .map((line) => line.text.trim())
      .join(" ")
      .trim();
    const valueText = sortedX
      .filter((line) => lineCenterX(line) < LABEL_SPLIT_X)
      .map((line) => line.text.trim())
      .join(" ")
      .trim();

    if (!valueText) continue;

    const matched = labelText ? matchLabelToField(labelText) : null;
    if (matched && !fields[matched]) {
      fields[matched] = valueText;
    } else {
      unmatchedValues.push(valueText);
    }
  }

  // Fallback by top-to-bottom row order if any Arabic label had an OCR miss
  for (const field of FIELD_ORDER) {
    if (!fields[field] && unmatchedValues.length > 0) {
      fields[field] = unmatchedValues.shift();
    }
  }

  const rawComment = fields.comment?.trim() ?? "";
  const comment = !rawComment || rawComment.toUpperCase() === "N/A" ? null : rawComment;

  return {
    referenceNumber: fields.referenceNumber ?? "",
    transactionAt: fields.transactionAt ?? "",
    transactionType: fields.transactionType ?? "",
    amount: parseAmount(fields.amount ?? ""),
    currency: "SDG",
    fromAccount: fields.fromAccount ?? "",
    toAccount: fields.toAccount ?? "",
    status: fields.status ?? "",
    recipientName: fields.recipientName ?? "",
    comment,
    rawText: result.text,
  };
}

const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

/**
 * Parses Bankak date strings like `"07-Dec-2026 21:40:37"` or `"2026-12-07 21:40:37"`
 * into a `Date` without relying on engine-specific `Date.parse` behavior.
 */
export function parseBankakDate(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const dmyMatch = trimmed.match(
    /^(\d{1,2})[-\s/]([a-zA-Z]{3})[-\s/](\d{4})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (dmyMatch) {
    const [, dayStr, monStr, yearStr, hourStr = "0", minStr = "0", secStr = "0"] = dmyMatch;
    const month = MONTHS[monStr.toLowerCase()];
    if (month !== undefined) {
      return new Date(
        Number(yearStr),
        month,
        Number(dayStr),
        Number(hourStr),
        Number(minStr),
        Number(secStr),
      );
    }
  }

  const ymdMatch = trimmed.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (ymdMatch) {
    const [, yearStr, monStr, dayStr, hourStr = "0", minStr = "0", secStr = "0"] = ymdMatch;
    return new Date(
      Number(yearStr),
      Number(monStr) - 1,
      Number(dayStr),
      Number(hourStr),
      Number(minStr),
      Number(secStr),
    );
  }

  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function formatTransactionDateInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export async function extractBankakReceipt(source: string): Promise<ParsedBankakReceipt> {
  const result = await recognize(source, {
    languages: ["ar", "en"],
    output: "lines",
    roi: BANKAK_TABLE_ROI,
  });
  return parseBankakOcrResult(result);
}
