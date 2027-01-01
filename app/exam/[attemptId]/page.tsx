import { Suspense } from "react";
import { ExamSession } from "@/components/exam/exam-session";

export const metadata = {
  title: "Examination | Matrix Prep",
  description: "Complete your timed examination on Matrix Prep.",
};

type ExamAttemptPageProps = {
  params: Promise<{
    attemptId: string;
  }>;
};

export default async function ExamAttemptPage({
  params,
}: ExamAttemptPageProps) {
  const { attemptId } = await params;

  return (
    <main className="mx-auto w-full max-w-5xl">
      <Suspense fallback={<ExamSessionSkeleton />}>
        <ExamSession attemptId={attemptId} />
      </Suspense>
    </main>
  );
}

function ExamSessionSkeleton() {
  return (
    <div role="status" aria-label="Loading examination" className="space-y-6">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <div className="h-5 w-40 animate-pulse rounded-md bg-border" />
          <div className="h-4 w-24 animate-pulse rounded-md bg-border" />
        </div>

        <div className="h-10 w-24 animate-pulse rounded-lg bg-border" />
      </div>

      <div className="space-y-3">
        <div className="h-7 w-3/4 animate-pulse rounded-md bg-border" />
        <div className="h-4 w-full animate-pulse rounded-md bg-border" />
        <div className="h-4 w-2/3 animate-pulse rounded-md bg-border" />
      </div>

      <div className="space-y-3">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-16 animate-pulse rounded-xl border border-border bg-surface"
          />
        ))}
      </div>

      <span className="sr-only">Preparing your examination...</span>
    </div>
  );
}
