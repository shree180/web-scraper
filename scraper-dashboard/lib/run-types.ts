import type { ProductRow } from "./brightdata";
import type { QualityReport } from "./quality";

export type RunStatus = "building" | "ready" | "error";

/**
 * Single source of truth for a scrape run, shared by the client provider
 * and the server-side database. Persisted as JSON in `.data/runs.json`.
 */
export interface RunRecord {
  id: string;
  keyword: string;
  inputUrl: string;
  status: RunStatus;
  products: ProductRow[];
  quality: QualityReport | null;
  typeErrors: number;
  error?: string;
  startedAt: string;
  finishedAt?: string;
}
