"use client";

import { useState } from "react";
import { RichText } from "@/components/math/rich-text";

type NoteImageProps = {
  src: string;
  alt: string;
  caption?: string;
};

export function NoteImage({ src, alt, caption }: NoteImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="my-2 space-y-2">
      {failed ? (
        <div role="img" aria-label={alt} className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted">
          The image could not be loaded. {alt}
        </div>
      ) : (
        // Note images are local JSON-referenced assets; the fallback above covers broken paths.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} onError={() => setFailed(true)} className="mx-auto max-h-96 w-auto max-w-full rounded-xl" />
      )}
      {caption ? (
        <figcaption className="text-center text-sm text-muted">
          <RichText text={caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}
