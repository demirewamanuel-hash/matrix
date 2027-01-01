type ProgressBarProps = {
  value: number;
  label: string;
  size?: "sm" | "md";
};

export function ProgressBar({ value, label, size = "md" }: ProgressBarProps) {
  const clamped = Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.round(value)))
    : 0;

  const height = size === "sm" ? "h-1.5" : "h-2";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-foreground">{label}</span>

        <span className="tabular-nums text-muted">{clamped}%</span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${clamped}% complete`}
        className={`${height} w-full overflow-hidden rounded-full bg-border`}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
