import { ExamSession } from "@/components/exam/exam-session";

export const metadata = { title: "Examination | matrix" };

type ExamAttemptPageProps = {
  params: Promise<{ attemptId: string }>;
};

export default async function ExamAttemptPage({ params }: ExamAttemptPageProps) {
  const { attemptId } = await params;
  return <ExamSession attemptId={attemptId} />;
}
