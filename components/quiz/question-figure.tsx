"use client";

import { RichText } from "@/components/math/rich-text";
import type { QuestionFigure } from "@/types/question";

type QuestionFigureProps = {
  figure: QuestionFigure;
};

export function QuestionFigureImage({ figure }: QuestionFigureProps) {
  return (
    <figure className="mx-auto w-full max-w-2xl space-y-2">
      <div className="overflow-hidden rounded-xl border border-border bg-background">
        <img
          src={figure.src}
          alt={figure.alt}
          loading="lazy"
          decoding="async"
          className="mx-auto h-auto max-h-[480px] w-full object-contain"
        />
      </div>

      {figure.caption && (
        <figcaption className="px-1 text-center text-sm leading-6 text-muted">
          <RichText text={figure.caption} />
        </figcaption>
      )}
    </figure>
  );
}
