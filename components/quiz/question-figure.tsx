"use client";

import { RichText } from "@/components/math/rich-text";
import type { QuestionFigure } from "@/types/question";

type QuestionFigureProps = {
  figure: QuestionFigure;
};

export function QuestionFigureImage({ figure }: QuestionFigureProps) {
  return (
    <figure className="mx-auto w-full max-w-md space-y-2">
      <img
        src={figure.src}
        alt={figure.alt}
        loading="lazy"
        className="h-auto w-full rounded-lg border border-border bg-surface"
      />
      {figure.caption ? (
        <figcaption className="text-sm text-muted">
          <RichText text={figure.caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}
