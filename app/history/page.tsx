import { ExamHistory } from "@/components/history/exam-history";

export const metadata = { title: "Exam history | matrix" };

export default function HistoryPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">Exam history</h1>
        <p className="text-pretty text-muted">Every examination you have submitted on this device.</p>
      </header>
      <ExamHistory />
    </div>
  );
}
