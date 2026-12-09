import { Directory, File, Paths } from "expo-file-system";

const receiptsDirectory = new Directory(Paths.document, "receipts");

function ensureDirectory() {
  if (!receiptsDirectory.exists) {
    receiptsDirectory.create({ intermediates: true, idempotent: true });
  }
}

export function saveReceiptImage(sourceUri: string): string {
  ensureDirectory();

  const source = new File(sourceUri);
  const extension = source.extension || ".png";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extension}`;

  source.copySync(new File(receiptsDirectory, filename));

  return filename;
}

export function getReceiptImageUri(filename: string): string {
  return new File(receiptsDirectory, filename).uri;
}

export function deleteReceiptImage(filename: string): void {
  const file = new File(receiptsDirectory, filename);
  if (file.exists) {
    file.delete();
  }
}
