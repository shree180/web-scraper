"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import type { ProductRow } from "@/lib/brightdata";
import { computeQuality, countTypeErrors } from "@/lib/quality";
import type { RunRecord, RunStatus } from "@/lib/run-types";

interface LiveScrapeContextValue {
  runs: RunRecord[];
  latest: RunRecord | null;
  isRunning: boolean;
  runScrape: (keyword: string) => Promise<void>;
}

const LiveScrapeContext = createContext<LiveScrapeContextValue | null>(null);

const DEFAULT_KEYWORD = "laptop";
const POLL_INTERVAL = 5000;
const MAX_WAIT_MS = 150000;

function buildAmazonUrl(keyword: string): string {
  return `https://www.amazon.com/s?k=${encodeURIComponent(keyword.trim())}`;
}

export function LiveScrapeProvider({ children }: { children: ReactNode }) {
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setInterval> | null>>({});
  const didInit = useRef(false);

  const updateRun = useCallback((id: string, patch: Partial<RunRecord>) => {
    setRuns((prev) =>
      prev.map((r) => (r.id === id ? ({ ...r, ...patch } as RunRecord) : r)),
    );
  }, []);

  const poll = useCallback(
    async (id: string) => {
      const started = Date.now();
      const interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/status?id=${encodeURIComponent(id)}`, {
            cache: "no-store",
          });
          const data = await res.json();
          if (!res.ok) {
            updateRun(id, {
              status: "error",
              error: data?.error ?? "Status check failed",
              finishedAt: new Date().toISOString(),
            });
            if (timers.current[id]) clearInterval(timers.current[id]!);
            setIsRunning(false);
            return;
          }
          if (data.ready === true && data.run) {
            updateRun(id, data.run as RunRecord);
            if (timers.current[id]) clearInterval(timers.current[id]!);
            setIsRunning(false);
          } else if (Date.now() - started > MAX_WAIT_MS) {
            updateRun(id, {
              status: "error",
              error: "Timed out waiting for results",
              finishedAt: new Date().toISOString(),
            });
            if (timers.current[id]) clearInterval(timers.current[id]!);
            setIsRunning(false);
          }
        } catch (e) {
          updateRun(id, {
            status: "error",
            error: e instanceof Error ? e.message : "Network error",
            finishedAt: new Date().toISOString(),
          });
          if (timers.current[id]) clearInterval(timers.current[id]!);
          setIsRunning(false);
        }
      }, POLL_INTERVAL);
      timers.current[id] = interval;
    },
    [updateRun],
  );

  const runScrape = useCallback(
    async (keyword: string) => {
      const kw = keyword.trim() || DEFAULT_KEYWORD;
      const url = buildAmazonUrl(kw);
      setIsRunning(true);
      try {
        const res = await fetch("/api/trigger", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        const data = await res.json();
        if (!res.ok || !data?.id) {
          throw new Error(data?.error ?? "Trigger failed");
        }
        const record: RunRecord = {
          id: data.id,
          keyword: data.keyword ?? kw,
          inputUrl: url,
          status: "building",
          products: [],
          quality: null,
          typeErrors: 0,
          startedAt: new Date().toISOString(),
        };
        setRuns((prev) => [record, ...prev]);
        await poll(data.id);
      } catch (e) {
        setIsRunning(false);
        const record: RunRecord = {
          id: `err_${Date.now()}`,
          keyword: kw,
          inputUrl: url,
          status: "error",
          products: [],
          quality: null,
          typeErrors: 0,
          error: e instanceof Error ? e.message : "Trigger failed",
          startedAt: new Date().toISOString(),
        };
        setRuns((prev) => [record, ...prev]);
      }
    },
    [poll],
  );

  // Load persisted history, and trigger a demo run only if none exists.
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    (async () => {
      let loadedCount = 0;
      try {
        const res = await fetch("/api/runs", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const list: RunRecord[] = (data.runs ?? []).map((r: RunRecord) => ({
            ...r,
            status: r.status as RunStatus,
            products: [],
            quality: null,
          }));
          loadedCount = list.length;
          setRuns(list);
        }
      } catch {
        /* offline — start fresh */
      }

      if (loadedCount === 0) {
        void runScrape(DEFAULT_KEYWORD);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const active = timers.current;
    return () => {
      Object.values(active).forEach((t) => t && clearInterval(t));
    };
  }, []);

  const latest = runs[0] ?? null;

  return (
    <LiveScrapeContext.Provider value={{ runs, latest, isRunning, runScrape }}>
      {children}
    </LiveScrapeContext.Provider>
  );
}

export function useLiveScrape() {
  const ctx = useContext(LiveScrapeContext);
  if (!ctx) throw new Error("useLiveScrape must be used within LiveScrapeProvider");
  return ctx;
}

// Re-exported for components that need them without importing server libs.
export { computeQuality, countTypeErrors };
export type { ProductRow };
