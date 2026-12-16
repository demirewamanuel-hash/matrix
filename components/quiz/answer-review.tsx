import { RichText } from "@/components/math/rich-text";
import { OptionList } from "@/components/quiz/option-list";
import type { ReviewItem } from "@/types/attempt";

type AnswerReviewProps = {
  review: ReviewItem[];
};

function outcomeLabel(item: ReviewItem): string {
  if (item.isCorrect === null) return "Unanswered";
  return item.isCorrect ? "Correct" : "Incorrect";
}

export function AnswerReview({ review }: AnswerReviewProps) {
  return (
    <section aria-labelledby="review-heading" className="space-y-4">
      <h2 id="review-heading" className="text-lg font-semibold text-foreground">
        Answer review
      </h2>
      <ol className="space-y-4">
        {review.map((item) => (
          <li
            key={item.questionId}
            className="space-y-4 rounded-xl border border-border bg-surface p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
                Question {item.position}
                {item.figure && (
                  <img
                    src={item.figure.src}
                    alt={item.figure.alt}
                    className="ml-2 inline-block h-6 w-6"
                  />
                )}
                {item.solutionFigure && (
                  <img
                    src={item.solutionFigure.src}
                    alt={item.solutionFigure.alt}
                    className="ml-2 inline-block h-6 w-6"
                  />
                )}
              </h3>
              <span className="text-sm font-semibold text-foreground">
                {outcomeLabel(item)} · {item.earnedMarks} of {item.totalMarks}{" "}
                marks
              </span>
            </div>
            <div className="text-pretty leading-7 text-foreground">
              <RichText text={item.text} />
            </div>
            <OptionList
              name={`review-${item.questionId}`}
              options={item.options}
              selectedOptionId={item.selectedOptionId}
              correctOptionId={item.correctOptionId}
              onSelect={() => undefined}
            />
            <div className="text-pretty rounded-lg bg-background p-4 leading-7 text-foreground">
              <p className="font-semibold">Explanation</p>
              {item.solutionFigure && (
                <img
                  src={item.solutionFigure.src}
                  alt={item.solutionFigure.alt}
                  className="ml-2 inline-block h-6 w-6"
                />
              )}
              <RichText text={item.explanation} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
