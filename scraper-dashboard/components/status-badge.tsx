import { Loader2, Sparkles, ShieldCheck, AlertTriangle, CircleDot, CheckCircle2 } from "lucide-react";

export type StatusState =
  | "healthy"
  | "running"
  | "healing"
  | "broken"
  | "review"
  | "repaired";

const CONFIG: Record<
  StatusState,
  { label: string; color: string; pulse?: boolean; Icon: typeof ShieldCheck }
> = {
  healthy: { label: "HEALTHY", color: "var(--color-success)", Icon: ShieldCheck },
  running: { label: "RUNNING", color: "var(--color-warning)", pulse: true, Icon: Loader2 },
  healing: { label: "HEALING", color: "var(--color-info)", pulse: true, Icon: Sparkles },
  broken: { label: "BROKEN", color: "var(--color-danger)", Icon: AlertTriangle },
  review: { label: "REVIEW", color: "var(--color-warning)", Icon: CircleDot },
  repaired: { label: "REPAIRED", color: "var(--color-success)", Icon: CheckCircle2 },
};

export function StatusBadge({
  state,
  size = "md",
}: {
  state: StatusState;
  size?: "sm" | "md";
}) {
  const { label, color, pulse, Icon } = CONFIG[state];
  return (
    <span
      className="inline-flex items-center gap-2 font-mono font-medium tracking-wide"
      style={{ color, fontSize: size === "sm" ? 11 : 12 }}
    >
      <Icon className={pulse ? "animate-spin" : ""} style={{ width: size === "sm" ? 12 : 14, height: size === "sm" ? 12 : 14 }} />
      {label}
    </span>
  );
}
