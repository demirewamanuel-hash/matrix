"use client";

import Link from "next/link";
import { useAttempts } from "@/hooks/use-attempts";
import { formatDateTime } from "@/lib/utils/format";

export function ExamHistory() {
  const { data: attempts, error } = useAttempts();

  if (error) {
    return <p role="alert" className="text-danger">Your exam history could not be loaded.</p>;
  }

  if (!attempts) {
    return <p className="text-muted">Loading history...</p>;
  }

  const completedExams = attempts
    .filter((attempt) => attempt.mode === "exam" && attempt.status === "completed" && attempt.result)
    .sort((a, b) => Date.parse(b.submittedAt ?? b.startedAt) - Date.parse(a.submittedAt ?? a.startedAt));

  if (completedExams.length === 0) {
    return (
      <div className="space-y-3 rounded-xl border border-border bg-surface p-6">
        <p className="text-muted">No examinations submitted yet.</p>
        <Link href="/exam-practice" className="font-semibold text-primary underline-offset-4 hover:underline">
          Browse examinations
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
      {completedExams.map((attempt) => (
        <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <Link href={`/results/${attempt.id}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
              {attempt.contentTitle}
            </Link>
            <p className="text-sm text-muted">Submitted {formatDateTime(attempt.submittedAt)}</p>
          </div>
          <p className="text-lg font-semibold tabular-nums text-foreground">{attempt.result?.percentage ?? 0}%</p>
        </li>
      ))}
    </ul>
  );
}
