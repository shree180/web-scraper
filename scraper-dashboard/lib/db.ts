import { promises as fs } from "fs";
import path from "path";
import type { RunRecord } from "./run-types";

/**
 * Lightweight embedded store (JSON file). Swap `readAll`/`writeAll` for
 * Postgres/SQLite without touching the route handlers — the interface is
 * the same. Data lives in `.data/runs.json` (gitignored).
 */

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "runs.json");
const MAX_RUNS = 60;

async function readAll(): Promise<RunRecord[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RunRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeAll(runs: RunRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(runs.slice(0, MAX_RUNS), null, 2), "utf8");
}

export async function createRun(rec: RunRecord): Promise<void> {
  const runs = await readAll();
  runs.unshift(rec);
  await writeAll(runs);
}

export async function getRun(id: string): Promise<RunRecord | undefined> {
  const runs = await readAll();
  return runs.find((r) => r.id === id);
}

export async function updateRun(
  id: string,
  patch: Partial<RunRecord>,
): Promise<RunRecord | undefined> {
  const runs = await readAll();
  const idx = runs.findIndex((r) => r.id === id);
  if (idx === -1) return undefined;
  runs[idx] = { ...runs[idx], ...patch, id: runs[idx].id };
  await writeAll(runs);
  return runs[idx];
}

export async function listRuns(): Promise<RunRecord[]> {
  return readAll();
}
