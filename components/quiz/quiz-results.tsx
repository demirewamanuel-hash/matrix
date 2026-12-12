import { formatDuration } from "@/lib/utils/format";
import type { AttemptResult } from "@/types/attempt";

type QuizResultsProps = {
  result: AttemptResult;
};

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{value}</dd>
    </div>
  );
}

export function QuizResults({ result }: QuizResultsProps) {
  return (
    <section aria-labelledby="results-heading" className="space-y-4">
      <h2 id="results-heading" className="text-lg font-semibold text-foreground">
        Summary
      </h2>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Score" value={`${result.percentage}%`} />
        <StatTile label="Correct" value={`${result.correctCount} of ${result.totalQuestions}`} />
        <StatTile label="Incorrect" value={String(result.incorrectCount)} />
        <StatTile label="Unanswered" value={String(result.unansweredCount)} />
      </dl>
      <p className="text-sm text-muted">
        Marks: {result.earnedMarks} of {result.totalMarks}. Time taken: {formatDuration(result.timeTakenSeconds)}.
      </p>
    </section>
  );
}
