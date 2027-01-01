"use client";

import { useState } from "react";
import { RichText } from "@/components/math/rich-text";
import { cn } from "@/lib/utils/cn";

type NoteImageProps = {
  src: string;
  alt: string;
  caption?: string;
};

export function NoteImage({ src, alt, caption }: NoteImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <figure className="my-4 min-w-0 space-y-2">
      <div
        className={cn(
          "relative mx-auto flex w-fit max-w-full items-center justify-center overflow-hidden rounded-xl",
          failed
            ? "min-h-40 w-full border border-dashed border-border bg-background"
            : "bg-background",
        )}
      >
        {failed ? (
          <div
            role="img"
            aria-label={`Image unavailable: ${alt}`}
            className="flex min-h-40 w-full flex-col items-center justify-center gap-2 p-6 text-center"
          >
            <span className="text-sm font-medium text-foreground">
              Image unavailable
            </span>
            <span className="text-sm text-muted">{alt}</span>
          </div>
        ) : (
          <>
            {!loaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 min-h-40 animate-pulse bg-border motion-reduce:animate-none"
              />
            )}

            {/* Local textbook assets referenced by the content JSON. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={cn(
                "block max-h-[28rem] w-auto max-w-full object-contain transition-opacity duration-200",
                loaded ? "opacity-100" : "opacity-0",
              )}
            />
          </>
        )}
      </div>

      {caption && (
        <figcaption className="mx-auto max-w-2xl text-center text-sm leading-6 text-muted">
          <RichText text={caption} />
        </figcaption>
      )}
    </figure>
  );
}
