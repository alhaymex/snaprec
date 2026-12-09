import { drizzle } from "drizzle-orm/expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";
import * as schema from "./schema";

const sqlite = openDatabaseSync("snaprec.db", { enableChangeListener: true });

sqlite.execSync("PRAGMA journal_mode = WAL;");

export const db = drizzle(sqlite, { schema });
