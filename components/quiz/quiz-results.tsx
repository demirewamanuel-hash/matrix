import { formatDuration } from "@/lib/utils/format";
import type { AttemptResult } from "@/types/attempt";

type QuizResultsProps = {
  result: AttemptResult;
};

function StatTile({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-surface p-4 transition-colors">
      <dt className="text-sm font-medium text-muted">{label}</dt>

      <dd className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-foreground sm:text-3xl">
        {value}
      </dd>

      {description && <p className="mt-1 text-xs text-muted">{description}</p>}
    </div>
  );
}

export function QuizResults({ result }: QuizResultsProps) {
  return (
    <section aria-labelledby="results-heading" className="space-y-5">
      {/* Section heading */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="results-heading"
          className="text-lg font-semibold text-foreground"
        >
          Performance summary
        </h2>

        <span className="text-xs font-medium text-muted">
          {result.totalQuestions} questions
        </span>
      </div>

      {/* Statistics */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Final score"
          value={`${result.percentage}%`}
          description="Overall performance"
        />

        <StatTile
          label="Correct"
          value={String(result.correctCount)}
          description={`Out of ${result.totalQuestions} questions`}
        />

        <StatTile
          label="Incorrect"
          value={String(result.incorrectCount)}
          description="Wrong answers"
        />

        <StatTile
          label="Unanswered"
          value={String(result.unansweredCount)}
          description="Not attempted"
        />
      </dl>

      {/* Additional information */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4">
        <p className="text-sm text-muted">
          <span className="font-medium text-foreground">Marks:</span>{" "}
          <span className="tabular-nums">
            {result.earnedMarks} of {result.totalMarks}
          </span>
        </p>

        <p className="text-sm text-muted">
          <span className="font-medium text-foreground">Time taken:</span>{" "}
          <span className="tabular-nums">
            {formatDuration(result.timeTakenSeconds)}
          </span>
        </p>
      </div>
    </section>
  );
}
