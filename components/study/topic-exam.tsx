import Link from "next/link";
import { getExamsForUnit, getGradeById, getUnit } from "@/lib/content/registry";

type TopicExamProps = {
  unitId: string;
  subjectId: string;
};

export function TopicExam({ unitId, subjectId }: TopicExamProps) {
  const exams = getExamsForUnit(unitId);

  if (exams.length === 0) {
    return (
      <section aria-labelledby="exam-heading" className="mx-auto max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-2">
          <h2 id="exam-heading" className="text-lg font-semibold text-foreground">
            Unit examination
          </h2>
          <p className="text-pretty leading-7 text-muted">
            No examinations are available for this unit yet.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="exam-heading" className="mx-auto max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-2">
        <h2 id="exam-heading" className="text-lg font-semibold text-foreground">
          Unit examination
        </h2>
        <p className="text-pretty leading-7 text-muted">
          {exams.length} examination{exams.length === 1 ? "" : "s"} available for this unit.
        </p>
      </div>

      <ul className="grid gap-3">
        {exams.map((exam) => {
          const unit = exam.unitId ? getUnit(exam.unitId) : undefined;
          const grade = unit ? getGradeById(unit.gradeId) : undefined;

          return (
            <li key={exam.id}>
              <Link
                href={`/exam-practice/${subjectId}/${exam.id}`}
                className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="text-lg font-semibold text-foreground">
                  {exam.title}
                </span>
                <span className="text-pretty text-sm leading-6 text-muted">
                  {exam.description}
                </span>
                {unit ? (
                  <span className="text-sm font-medium text-primary">
                    {grade?.title} · Unit {unit.order}: {unit.title}
                  </span>
                ) : null}
                <span className="mt-auto text-sm font-medium text-muted">
                  {exam.sourceLabel} · {exam.durationMinutes} minutes ·
                  {exam.questions.length} questions
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}