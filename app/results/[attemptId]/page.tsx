import { ResultsView } from "@/components/results/results-view";

export const metadata = { title: "Results | matrix" };

type ResultsPageProps = {
  params: Promise<{ attemptId: string }>;
};

export default async function ResultsPage({ params }: ResultsPageProps) {
  const { attemptId } = await params;
  return <ResultsView attemptId={attemptId} />;
}
