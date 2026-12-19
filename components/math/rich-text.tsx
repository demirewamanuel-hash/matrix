import { MathText } from "@/components/math/math-text";

/*
 * Splitting on a capturing group places math segments at odd indexes:
 * $$display$$ for block formulas and $inline$ for in-line expressions.
 */
const MATH_SEGMENT = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/;

/*
 * Splitting on a capturing group places bold segments at odd indexes:
 * **bold text**
 */
const BOLD_SEGMENT = /(\*\*[^*]+?\*\*)/;

type RichTextProps = {
  text: string;
  className?: string;
};

export function RichText({ text, className }: RichTextProps) {
  const mathSegments = text.split(MATH_SEGMENT);

  return (
    <span className={className}>
      {mathSegments.map((segment, index) => {
        // Odd indexes are math segments.
        if (index % 2 === 1) {
          const isDisplay = segment.startsWith("$$");
          const tex = isDisplay ? segment.slice(2, -2) : segment.slice(1, -1);
          return (
            <MathText key={index} tex={tex.trim()} display={isDisplay} />
          );
        }

        // Even indexes are plain text. Parse **bold** within them.
        const boldSegments = segment.split(BOLD_SEGMENT);
        if (boldSegments.length === 1) return segment;

        return (
          <span key={index}>
            {boldSegments.map((boldSegment, boldIndex) => {
              if (boldIndex % 2 === 1) {
                // Strip the leading/trailing ** and render in bold weight.
                return (
                  <span key={boldIndex} className="font-bold">
                    {boldSegment.slice(2, -2)}
                  </span>
                );
              }
              return boldSegment;
            })}
          </span>
        );
      })}
    </span>
  );
}
