import { cn } from "@/lib/utils/cn";

type MeterProps = {
  value: number;
  label: string;
  valueText?: string;
  tone?: "primary" | "success" | "subtle";
};

export function Meter({ value, label, valueText, tone = "primary" }: MeterProps) {
  const clamped = Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.round(value)))
    : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={valueText ?? `${clamped}% complete`}
      className="h-1.5 w-full overflow-hidden rounded-full bg-border"
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none",
          tone === "success"
            ? "bg-success"
            : tone === "subtle"
              ? "bg-primary/40"
              : "bg-primary",
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
