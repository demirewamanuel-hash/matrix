import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { RichText } from "@/components/math/rich-text";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionFigureImage } from "@/components/quiz/question-figure";
import type { ReviewItem } from "@/types/attempt";

type AnswerReviewProps = {
  review: ReviewItem[];
};

function outcomeLabel(item: ReviewItem): string {
  if (item.isCorrect === null) return "Unanswered";
  return item.isCorrect ? "Correct" : "Incorrect";
}

function OutcomeIcon({ item }: { item: ReviewItem }) {
  if (item.isCorrect === null) {
    return <CircleHelp size={16} aria-hidden="true" />;
  }

  return item.isCorrect ? (
    <CheckCircle2 size={16} aria-hidden="true" />
  ) : (
    <XCircle size={16} aria-hidden="true" />
  );
}

function OutcomeBadge({ item }: { item: ReviewItem }) {
  const outcome = outcomeLabel(item);

  const styles =
    item.isCorrect === null
      ? "border-border bg-background text-muted"
      : item.isCorrect
        ? "border-success/20 bg-success-soft text-success"
        : "border-danger/20 bg-danger-soft text-danger";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${styles}`}
    >
      <OutcomeIcon item={item} />
      {outcome}
    </span>
  );
}

export function AnswerReview({ review }: AnswerReviewProps) {
  if (review.length === 0) {
    return (
      <section aria-labelledby="review-heading" className="space-y-3">
        <h2
          id="review-heading"
          className="text-lg font-semibold text-foreground"
        >
          Answer review
        </h2>

        <div className="rounded-xl border border-border bg-surface p-6 text-center">
          <p className="font-medium text-foreground">No questions to review</p>
          <p className="mt-1 text-sm text-muted">
            There are no answer review items available for this attempt.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="review-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="review-heading"
            className="text-lg font-semibold text-foreground"
          >
            Answer review
          </h2>
          <p className="mt-1 text-sm text-muted">
            Review your answers and understand the correct solutions.
          </p>
        </div>

        <span className="text-sm text-muted">
          {review.length} {review.length === 1 ? "question" : "questions"}
        </span>
      </div>

      <ol className="space-y-4">
        {review.map((item) => (
          <li
            key={item.questionId}
            className="space-y-5 rounded-xl border border-border bg-surface p-4 sm:p-5"
          >
            {/* Question heading and result */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold tracking-wide text-muted">
                Question {item.position}
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <OutcomeBadge item={item} />

                <span className="rounded-md bg-background px-3 py-1 text-xs font-semibold tabular-nums text-foreground">
                  {item.earnedMarks} / {item.totalMarks} marks
                </span>
              </div>
            </div>

            {/* Question content */}
            <div className="space-y-3">
              <div className="text-pretty leading-7 text-foreground">
                <RichText text={item.text} />
              </div>

              {item.figure ? (
                <QuestionFigureImage figure={item.figure} />
              ) : null}
            </div>

            {/* Answer options */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-foreground">
                Answer options
              </h4>

              <OptionList
                name={`review-${item.questionId}`}
                options={item.options}
                selectedOptionId={item.selectedOptionId}
                correctOptionId={item.correctOptionId}
                onSelect={() => undefined}
              />
            </div>

            {/* Explanation */}
            <div className="space-y-3 rounded-lg border border-border bg-background p-4">
              <h4 className="text-sm font-semibold text-foreground">
                Explanation
              </h4>

              <div className="text-pretty leading-7 text-foreground">
                <RichText text={item.explanation} />
              </div>

              {item.solutionFigure ? (
                <QuestionFigureImage figure={item.solutionFigure} />
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
