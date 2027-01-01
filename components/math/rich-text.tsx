import { Fragment } from "react";
import { MathText } from "@/components/math/math-text";
import { cn } from "@/lib/utils/cn";

type RichTextProps = {
  text: string;
  className?: string;
};

type Segment =
  | { type: "text"; value: string }
  | { type: "math"; value: string; display: boolean };

const MATH_PATTERN = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
const BOLD_PATTERN = /\*\*([^*]+?)\*\*/g;

function parseMath(text: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(MATH_PATTERN)) {
    const index = match.index ?? 0;

    if (index > lastIndex) {
      segments.push({
        type: "text",
        value: text.slice(lastIndex, index),
      });
    }

    if (match[1] !== undefined) {
      segments.push({
        type: "math",
        value: match[1].trim(),
        display: true,
      });
    } else if (match[2] !== undefined) {
      segments.push({
        type: "math",
        value: match[2].trim(),
        display: false,
      });
    }

    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: "text",
      value: text.slice(lastIndex),
    });
  }

  return segments;
}

function renderBold(text: string) {
  const parts = text.split(BOLD_PATTERN);

  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return (
        <strong key={index} className="font-semibold">
          {part}
        </strong>
      );
    }

    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function RichText({ text, className }: RichTextProps) {
  const segments = parseMath(text);

  /* Rendered with phrasing elements so RichText stays valid inside <p> and headings */
  return (
    <span className={cn("min-w-0", className)}>
      {segments.map((segment, index) => {
        if (segment.type === "math") {
          if (segment.display) {
            return (
              <span key={index} className="my-3 block min-w-0">
                <MathText tex={segment.value} display />
              </span>
            );
          }

          return <MathText key={index} tex={segment.value} />;
        }

        return <Fragment key={index}>{renderBold(segment.value)}</Fragment>;
      })}
    </span>
  );
}
