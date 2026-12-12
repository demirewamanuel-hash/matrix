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
  if (item.marked) return "marked for review";
  return item.answered ? "answered" : "not answered";
}

export function QuestionNavigator({ items, currentIndex, onJump }: QuestionNavigatorProps) {
  return (
    <nav aria-label="Questions">
      <ol className="grid grid-cols-5 gap-2">
        {items.map((item, index) => {
          const isCurrent = index === currentIndex;
          return (
            <li key={item.questionId}>
              <button
                type="button"
                onClick={() => onJump(index)}
                aria-label={`Question ${index + 1}, ${statusLabel(item)}`}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex size-10 w-full items-center justify-center rounded-lg border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  item.marked
                    ? "border-warning bg-warning-soft text-foreground"
                    : item.answered
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface text-foreground hover:bg-background",
                  isCurrent && "ring-2 ring-accent ring-offset-2",
                )}
              >
                {index + 1}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-xs leading-5 text-muted">
        Filled numbers are answered. Amber numbers are marked for review.
      </p>
    </nav>
  );
}
