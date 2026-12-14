import Link from "next/link";
import { notFound } from "next/navigation";
import { getExamsForSubject, getGradeById, getSubject, getUnit } from "@/lib/content/registry";

type SubjectExamPageProps = {
  params: Promise<{ subjectId: string }>;
};

export async function generateMetadata({ params }: SubjectExamPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);
  return { title: subject ? `${subject.name} examinations | matrix` : "Examinations | matrix" };
}

export default async function SubjectExamPage({ params }: SubjectExamPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);
  if (!subject) notFound();

  const exams = getExamsForSubject(subject.id);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted">
          <Link href="/exam-practice" className="underline-offset-4 hover:underline">
            Exam practice
          </Link>
        </p>
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">{subject.name} examinations</h1>
      </header>

      {exams.length === 0 ? (
        <p className="text-muted">No examinations are available for this subject yet.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {exams.map((exam) => {
            const unit = exam.unitId ? getUnit(exam.unitId) : undefined;
            const grade = unit ? getGradeById(unit.gradeId) : undefined;

            return (
              <li key={exam.id}>
                <Link
                  href={`/exam-practice/${subject.id}/${exam.id}`}
                  className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="text-lg font-semibold text-foreground">{exam.title}</span>
                  <span className="text-pretty text-sm leading-6 text-muted">{exam.description}</span>
                  {unit ? (
                    <span className="text-sm font-medium text-primary">
                      {grade?.title} · Unit {unit.order}: {unit.title}
                    </span>
                  ) : null}
                  <span className="mt-auto text-sm font-medium text-muted">
                    {exam.sourceLabel} · {exam.durationMinutes} minutes · {exam.questions.length} questions
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
