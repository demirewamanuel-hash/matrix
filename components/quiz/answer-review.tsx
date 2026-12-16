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
              </h3>
              <span className="text-sm font-semibold text-foreground">
                {outcomeLabel(item)} · {item.earnedMarks} of {item.totalMarks}{" "}
                marks
              </span>
            </div>
            <div className="text-pretty leading-7 text-foreground">
              <RichText text={item.text} />
            </div>
            {item.figure ? <QuestionFigureImage figure={item.figure} /> : null}
            <OptionList
              name={`review-${item.questionId}`}
              options={item.options}
              selectedOptionId={item.selectedOptionId}
              correctOptionId={item.correctOptionId}
              onSelect={() => undefined}
            />
            <div className="text-pretty rounded-lg bg-background p-4 leading-7 text-foreground">
              <p className="font-semibold">Explanation</p>
              <RichText text={item.explanation} />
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
