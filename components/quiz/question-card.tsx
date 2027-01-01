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
  const optionById = new Map(
    question.options.map((option) => [option.id, option]),
  );

  const options = optionIds.flatMap((optionId) => {
    const option = optionById.get(optionId);
    return option ? [option] : [];
  });

  return (
    <section
      aria-labelledby="question-heading"
      className="min-w-0 space-y-6 rounded-2xl border border-border bg-surface p-4 sm:p-6 lg:p-7"
    >
      {/* Question header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            Question {position}
          </span>

          <span className="text-sm text-muted">/ {total}</span>
        </div>

        {marked && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning-soft px-3 py-1 text-xs font-medium text-warning">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
            Marked for review
          </span>
        )}
      </header>

      {/* Question content */}
      <div className="space-y-4">
        <h2
          id="question-heading"
          className="text-pretty text-base font-medium leading-8 text-foreground sm:text-lg sm:leading-9"
        >
          <RichText text={question.text} />
        </h2>

        {question.figure && (
          <div className="overflow-hidden rounded-xl border border-border bg-background p-3 sm:p-4">
            <QuestionFigureImage figure={question.figure} />
          </div>
        )}
      </div>

      {/* Answer options */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          Choose the best answer
        </p>

        <OptionList
          name={`question-${question.id}`}
          options={options}
          selectedOptionId={selectedOptionId}
          correctOptionId={feedback?.correctOptionId ?? null}
          onSelect={onSelect}
        />
      </div>

      {/* Answer feedback */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "space-y-3 rounded-xl border p-4 sm:p-5",
            feedback.isCorrect
              ? "border-success/40 bg-success-soft"
              : "border-danger/40 bg-danger-soft",
          )}
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                feedback.isCorrect ? "bg-success" : "bg-danger",
              )}
            />

            <p className="text-sm font-semibold text-foreground">
              {feedback.isCorrect ? "Correct answer" : "Incorrect answer"}
            </p>
          </div>

          <div className="text-pretty text-sm leading-7 text-foreground sm:text-base">
            <RichText text={feedback.explanation} />
          </div>

          {question.solutionFigure && (
            <div className="space-y-2 border-t border-border/60 pt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Solution figure
              </p>

              <div className="overflow-hidden rounded-lg border border-border bg-background p-3">
                <QuestionFigureImage figure={question.solutionFigure} />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
