import { MathText } from "@/components/math/math-text";
import { RichText } from "@/components/math/rich-text";
import { NoteImage } from "@/components/notes/note-image";
import type { NoteBlock } from "@/types/notes";
import { cn } from "@/lib/utils/cn";

type BlockOfType<T extends NoteBlock["type"]> = Extract<NoteBlock, { type: T }>;

export function HeadingBlock({ block }: { block: BlockOfType<"heading"> }) {
  if (block.level === 2) {
    return (
      <h2 id={block.id} className="scroll-mt-24 pt-4 text-xl font-semibold text-foreground">
        <RichText text={block.content} />
      </h2>
    );
  }
  return (
    <h3 id={block.id} className="scroll-mt-24 pt-2 text-lg font-semibold text-foreground">
      <RichText text={block.content} />
    </h3>
  );
}

export function ParagraphBlock({ block }: { block: BlockOfType<"paragraph"> }) {
  return (
    <div className="space-y-2">
      <p className="text-pretty leading-7 text-foreground">
        <RichText text={block.content} />
      </p>
      {block.figure && (
        <NoteImage src={block.figure.src} alt={block.figure.alt} caption={block.figure.caption} />
      )}
    </div>
  );
}

export function DefinitionBlock({ block }: { block: BlockOfType<"definition"> }) {
  return (
    <section className="rounded-xl border border-accent/30 bg-accent/5 p-4 sm:p-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">Definition</p>
      <h4 className="mt-1 font-semibold text-foreground">
        <RichText text={block.title} />
      </h4>
      <p className="mt-2 text-pretty leading-7">
        <RichText text={block.content} />
      </p>
    </section>
  );
}

/*
 * Splitting on a capturing group places math segments at odd indexes:
 * $$display$$ for block formulas and $inline$ for in-line expressions.
 */
const FORMULA_MATH_SEGMENT = /(\$\$[\s\S]+?\$\$|\$[^\$\n]+?\$)/;

export function FormulaBlock({ block }: { block: BlockOfType<"formula"> }) {
  const segments = block.content.split(FORMULA_MATH_SEGMENT);

  return (
    <div className="my-2 overflow-x-auto rounded-xl border border-border bg-surface px-4 py-3">
      <span className="text-pretty leading-7 text-foreground">
        {segments.map((segment, index) => {
          if (index % 2 === 0) return segment;

          const isDisplay = segment.startsWith("$$");
          const tex = isDisplay ? segment.slice(2, -2) : segment.slice(1, -1);
          return (
            <MathText key={index} tex={tex.trim()} display={isDisplay} />
          );
        })}
      </span>
    </div>
  );
}

export function ExampleBlock({ block }: { block: BlockOfType<"example"> }) {
  return (
    <section className="rounded-xl border border-border bg-background p-4 sm:p-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-muted">Example</p>
      <h4 className="mt-1 font-semibold text-foreground">
        <RichText text={block.title} />
      </h4>
      <p className="mt-2 text-pretty leading-7">
        <RichText text={block.content} />
      </p>
    </section>
  );
}

export function ListBlock({ block }: { block: BlockOfType<"list"> }) {
  const ListTag = block.ordered ? "ol" : "ul";
  return (
    <ListTag className={cn("space-y-2 pl-6 leading-7", block.ordered ? "list-decimal" : "list-disc")}>
      {block.items.map((item, index) => (
        <li key={`${block.id}-${index}`}>
          <RichText text={item} />
        </li>
      ))}
    </ListTag>
  );
}

export function TableBlock({ block }: { block: BlockOfType<"table"> }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-max border-collapse text-left text-sm">
        <thead className="bg-background">
          <tr>
            {block.headers.map((header, index) => (
              <th key={`${block.id}-h-${index}`} scope="col" className="px-4 py-2.5 font-semibold text-foreground">
                <RichText text={header} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr key={`${block.id}-r-${rowIndex}`} className="border-t border-border">
              {row.map((cell, cellIndex) => (
                <td key={`${block.id}-${rowIndex}-${cellIndex}`} className="px-4 py-2.5 align-top">
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ImageNoteBlock({ block }: { block: BlockOfType<"image"> }) {
  return <NoteImage src={block.src} alt={block.alt} caption={block.caption} />;
}

export function FigureNoteBlock({ block }: { block: BlockOfType<"figure"> }) {
  return <NoteImage src={block.figure.src} alt={block.figure.alt} caption={block.figure.caption} />;
}

const calloutVariants = {
  info: { container: "border-accent/40 bg-accent/10", label: "Note" },
  warning: { container: "border-warning/50 bg-warning-soft", label: "Warning" },
  important: { container: "border-danger/40 bg-danger-soft", label: "Important" },
} as const;

export function CalloutBlock({ block }: { block: BlockOfType<"callout"> }) {
  const variant = calloutVariants[block.variant];
  return (
    <aside className={cn("rounded-xl border p-4 sm:p-5", variant.container)} aria-label={`${variant.label}: ${block.title}`}>
      <p className="text-sm font-semibold uppercase tracking-wide">{variant.label}</p>
      <h4 className="mt-1 font-semibold text-foreground">
        <RichText text={block.title} />
      </h4>
      <p className="mt-2 text-pretty leading-7">
        <RichText text={block.content} />
      </p>
    </aside>
  );
}
