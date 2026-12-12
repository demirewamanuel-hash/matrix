import { MathText } from "@/components/math/math-text";

/*
 * Splitting on a capturing group places math segments at odd indexes:
 * $$display$$ for block formulas and $inline$ for in-line expressions.
 */
const MATH_SEGMENT = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/;

type RichTextProps = {
  text: string;
  className?: string;
};

export function RichText({ text, className }: RichTextProps) {
  const segments = text.split(MATH_SEGMENT);

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (index % 2 === 0) return segment;

        const isDisplay = segment.startsWith("$$");
        const tex = isDisplay ? segment.slice(2, -2) : segment.slice(1, -1);
        return <MathText key={index} tex={tex.trim()} display={isDisplay} />;
      })}
    </span>
  );
}
