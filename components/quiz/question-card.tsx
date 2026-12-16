import { RichText } from "@/components/math/rich-text";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionFigureImage } from "@/components/quiz/question-figure";
import { cn } from "@/lib/utils/cn";
import type { AnswerFeedback } from "@/types/attempt";
import type { PublicQuestion } from "@/types/question";

type QuestionCardProps = {
  position: number;
  total: number;
  question: PublicQuestion;
  optionIds: string[];
  selectedOptionId: string | null;
  feedback: AnswerFeedback | null;
  marked: boolean;
  onSelect: (optionId: string) => void;
};

export function QuestionCard({
  position,
  total,
  question,
  optionIds,
  selectedOptionId,
  feedback,
  marked,
  onSelect,
}: QuestionCardProps) {
  const optionById = new Map(question.options.map((option) => [option.id, option]));
  const options = optionIds.flatMap((optionId) => {
    const option = optionById.get(optionId);
    return option ? [option] : [];
  });

  return (
    <section aria-labelledby="question-heading" className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="question-heading" className="text-sm font-semibold uppercase tracking-wide text-muted">
          Question {position} of {total}
        </h2>
        {marked ? (
          <span className="rounded-full border border-warning/40 bg-warning-soft px-3 py-1 text-xs font-semibold text-warning">
            Marked for review
          </span>
        ) : null}
      </div>

      <div className="text-pretty text-lg leading-8 text-foreground">
        <RichText text={question.text} />
      </div>

      {question.figure ? <QuestionFigureImage figure={question.figure} /> : null}
      {question.solutionFigure ? <QuestionFigureImage figure={question.solutionFigure} /> : null}

      <OptionList
        name={`question-${question.id}`}
        options={options}
        selectedOptionId={selectedOptionId}
        correctOptionId={feedback?.correctOptionId ?? null}
        onSelect={onSelect}
      />

      {feedback ? (
        <div
          role="status"
          className={cn(
            "space-y-2 rounded-xl border p-4",
            feedback.isCorrect ? "border-success/40 bg-success-soft" : "border-danger/40 bg-danger-soft",
          )}
        >
          <p className="font-semibold text-foreground">{feedback.isCorrect ? "Correct" : "Not quite"}</p>
          <div className="text-pretty leading-7 text-foreground">
            <RichText text={feedback.explanation} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
