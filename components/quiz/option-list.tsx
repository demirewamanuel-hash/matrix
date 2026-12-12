import { RichText } from "@/components/math/rich-text";
import { QuestionFigureImage } from "@/components/quiz/question-figure";
import { optionLabel } from "@/lib/quiz/option-label";
import { cn } from "@/lib/utils/cn";
import type { QuestionFigure } from "@/types/question";

export type OptionView = { id: string; text: string; figure?: QuestionFigure };

type OptionListProps = {
  name: string;
  options: OptionView[];
  selectedOptionId: string | null;
  correctOptionId?: string | null;
  onSelect: (optionId: string) => void;
};

export function OptionList({
  name,
  options,
  selectedOptionId,
  correctOptionId = null,
  onSelect,
}: OptionListProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Answer options</legend>
      {options.map((option, index) => {
        const isSelected = option.id === selectedOptionId;
        const isCorrect = correctOptionId !== null && option.id === correctOptionId;
        const isIncorrectChoice = correctOptionId !== null && isSelected && !isCorrect;

        return (
          <label
            key={option.id}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
              isCorrect
                ? "border-success bg-success-soft"
                : isIncorrectChoice
                  ? "border-danger bg-danger-soft"
                  : isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border bg-surface hover:bg-background",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={isSelected}
              onChange={() => onSelect(option.id)}
              className="mt-1.5 size-4 shrink-0 accent-primary"
            />
            <span className="flex min-w-0 flex-1 flex-wrap items-start gap-x-2 gap-y-1">
              <span className="font-semibold tabular-nums text-foreground">{optionLabel(index)}.</span>
              <span className="min-w-0 flex-1 break-words text-pretty leading-7 text-foreground">
                <RichText text={option.text} />
                {option.figure ? (
                  <span className="mt-3 block">
                    <QuestionFigureImage figure={option.figure} />
                  </span>
                ) : null}
              </span>
              {isCorrect ? <span className="text-sm font-semibold text-success">Correct answer</span> : null}
              {isIncorrectChoice ? <span className="text-sm font-semibold text-danger">Your answer</span> : null}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
