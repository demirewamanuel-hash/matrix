import Link from "next/link";
import { notFound } from "next/navigation";
import { StartExamForm } from "@/components/exam/start-exam-form";
import { getExam, getSubject } from "@/lib/content/registry";
import { toPublicExam } from "@/lib/content/public";

type ExamPageProps = {
  params: Promise<{ subjectId: string; examId: string }>;
};

export async function generateMetadata({ params }: ExamPageProps) {
  const { examId } = await params;
  const exam = getExam(examId);
  return { title: exam ? `${exam.title} | matrix` : "Examination | matrix" };
}

export default async function ExamStartPage({ params }: ExamPageProps) {
  const { subjectId, examId } = await params;
  const exam = getExam(examId);
  const subject = getSubject(subjectId);
  if (!exam || !subject || exam.subjectId !== subject.id) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <nav aria-label="Breadcrumb" className="text-sm font-medium text-muted">
        <Link href={`/exam-practice/${subject.id}`} className="underline-offset-4 hover:underline">
          {subject.name} examinations
        </Link>
      </nav>

      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted">{exam.sourceLabel}</p>
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">{exam.title}</h1>
        <p className="text-pretty leading-7 text-muted">{exam.description}</p>
        <p className="text-sm font-medium text-muted">
          {exam.durationMinutes} minutes · {exam.questions.length} questions
          {exam.year !== null ? ` · ${exam.year}` : ""}
        </p>
      </header>

      <section aria-labelledby="instructions-heading" className="space-y-3 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 id="instructions-heading" className="text-lg font-semibold text-foreground">
          Instructions
        </h2>
        <ul className="list-disc space-y-2 pl-5 leading-7 text-foreground">
          {exam.instructions.map((instruction) => (
            <li key={instruction}>{instruction}</li>
          ))}
        </ul>
      </section>

      <StartExamForm exam={toPublicExam(exam)} />
    </div>
  );
}
