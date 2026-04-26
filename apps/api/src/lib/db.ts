import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DATABASE_URL?.replace('file:', '') || './dev.db';

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// Initialize schema
const schemaPath = join(__dirname, 'db-schema.sql');
try {
  const schema = readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
} catch {
  // Schema file may not exist, tables will be created manually
}

// Helper to parse JSON fields
export function parseJson<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function stringifyJson(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return JSON.stringify(value);
}
