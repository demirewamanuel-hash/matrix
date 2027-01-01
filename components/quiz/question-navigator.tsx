import { cn } from "@/lib/utils/cn";

export type NavigatorItem = {
  questionId: string;
  answered: boolean;
  marked: boolean;
};

type QuestionNavigatorProps = {
  items: NavigatorItem[];
  currentIndex: number;
  onJump: (index: number) => void;
};

function statusLabel(item: NavigatorItem): string {
  if (item.marked) return "Marked for review";
  return item.answered ? "Answered" : "Not answered";
}

export function QuestionNavigator({
  items,
  currentIndex,
  onJump,
}: QuestionNavigatorProps) {
  const answeredCount = items.filter((item) => item.answered).length;
  const markedCount = items.filter((item) => item.marked).length;
  const unansweredCount = items.filter((item) => !item.answered).length;

  return (
    <nav aria-label="Question navigator" className="space-y-4">
      {/* Progress summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">Questions</p>

        <p className="text-xs tabular-nums text-muted">
          {answeredCount} of {items.length} answered
        </p>
      </div>

      {/* Question grid */}
      <ol className="grid grid-cols-5 gap-2 sm:grid-cols-6">
        {items.map((item, index) => {
          const isCurrent = index === currentIndex;

          return (
            <li key={item.questionId}>
              <button
                type="button"
                onClick={() => onJump(index)}
                aria-label={`Question ${index + 1}: ${statusLabel(item)}`}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "relative flex aspect-square w-full items-center justify-center rounded-lg border text-sm font-semibold tabular-nums transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  "active:scale-95",

                  item.marked
                    ? "border-warning/50 bg-warning-soft text-warning hover:bg-warning-soft"
                    : item.answered
                      ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border-border bg-surface text-muted hover:bg-background hover:text-foreground",

                  isCurrent &&
                    "z-10 ring-2 ring-accent ring-offset-2 ring-offset-surface",
                )}
              >
                {index + 1}
              </button>
            </li>
          );
        })}
      </ol>

      {/* Status legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3">
        <LegendItem color="bg-primary" label="Answered" count={answeredCount} />

        <LegendItem
          color="bg-warning-soft border border-warning/50"
          label="Review"
          count={markedCount}
        />

        <LegendItem
          color="bg-surface border border-border"
          label="Unanswered"
          count={unansweredCount}
        />
      </div>
    </nav>
  );
}

function LegendItem({
  color,
  label,
  count,
}: {
  color: string;
  label: string;
  count: number;
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted">
      <span
        aria-hidden="true"
        className={cn("size-2.5 shrink-0 rounded-sm", color)}
      />

      <span>
        {label}
        <span className="ml-1 tabular-nums">({count})</span>
      </span>
    </div>
  );
}
