import { RichText } from "@/components/math/rich-text";
import { NoteImage } from "@/components/notes/note-image";
import type { NoteBlock } from "@/types/notes";
import { cn } from "@/lib/utils/cn";

type BlockOfType<T extends NoteBlock["type"]> = Extract<NoteBlock, { type: T }>;

/* Heading */

export function HeadingBlock({ block }: { block: BlockOfType<"heading"> }) {
  const className =
    block.level === 2
      ? "scroll-mt-24 pt-4 text-xl font-semibold leading-snug text-foreground"
      : "scroll-mt-24 pt-2 text-lg font-semibold leading-snug text-foreground";

  if (block.level === 2) {
    return (
      <h2 id={block.id} className={className}>
        <RichText text={block.content} />
      </h2>
    );
  }

  return (
    <h3 id={block.id} className={className}>
      <RichText text={block.content} />
    </h3>
  );
}

/* Paragraph */

export function ParagraphBlock({ block }: { block: BlockOfType<"paragraph"> }) {
  return (
    <div className="space-y-3">
      <div className="text-pretty leading-7 text-foreground">
        <RichText text={block.content} />
      </div>

      {block.figure && (
        <NoteImage
          src={block.figure.src}
          alt={block.figure.alt}
          caption={block.figure.caption}
        />
      )}
    </div>
  );
}

/* Definition */

export function DefinitionBlock({
  block,
}: {
  block: BlockOfType<"definition">;
}) {
  return (
    <section className="rounded-xl border border-accent/30 bg-accent/5 p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">
        Definition
      </p>

      <h4 className="mt-2 font-semibold leading-snug text-foreground">
        <RichText text={block.title} />
      </h4>

      <div className="mt-2 text-pretty leading-7 text-foreground">
        <RichText text={block.content} />
      </div>
    </section>
  );
}

/* Formula */

export function FormulaBlock({ block }: { block: BlockOfType<"formula"> }) {
  return (
    <div className="my-3 min-w-0 overflow-hidden rounded-xl border border-border bg-surface">
      <div className="overflow-x-auto px-4 py-4">
        <div className="min-w-0 text-center leading-8 text-foreground">
          <RichText text={block.content} />
        </div>
      </div>
    </div>
  );
}

/* Example */

export function ExampleBlock({ block }: { block: BlockOfType<"example"> }) {
  return (
    <section className="rounded-xl border border-border bg-background p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
        Example
      </p>

      <h4 className="mt-2 font-semibold leading-snug text-foreground">
        <RichText text={block.title} />
      </h4>

      <div className="mt-2 text-pretty leading-7 text-foreground">
        <RichText text={block.content} />
      </div>
    </section>
  );
}

/* List */

export function ListBlock({ block }: { block: BlockOfType<"list"> }) {
  const ListTag = block.ordered ? "ol" : "ul";

  return (
    <ListTag
      className={cn(
        "space-y-2 pl-6 leading-7 text-foreground",
        block.ordered ? "list-decimal" : "list-disc",
      )}
    >
      {block.items.map((item, index) => (
        <li key={`${block.id}-${index}`} className="pl-1">
          <RichText text={item} />
        </li>
      ))}
    </ListTag>
  );
}

/* Table */

export function TableBlock({ block }: { block: BlockOfType<"table"> }) {
  return (
    <div className="min-w-0 overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-max border-collapse text-left text-sm">
        <thead className="bg-background">
          <tr>
            {block.headers.map((header, index) => (
              <th
                key={`${block.id}-h-${index}`}
                scope="col"
                className="border-b border-border px-4 py-3 font-semibold text-foreground"
              >
                <RichText text={header} />
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr
              key={`${block.id}-r-${rowIndex}`}
              className="border-b border-border last:border-b-0"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={`${block.id}-${rowIndex}-${cellIndex}`}
                  className="px-4 py-3 align-top leading-6 text-foreground"
                >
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

/* Image */

export function ImageNoteBlock({ block }: { block: BlockOfType<"image"> }) {
  return <NoteImage src={block.src} alt={block.alt} caption={block.caption} />;
}

/* Figure */

export function FigureNoteBlock({ block }: { block: BlockOfType<"figure"> }) {
  return (
    <NoteImage
      src={block.figure.src}
      alt={block.figure.alt}
      caption={block.figure.caption}
    />
  );
}

/* Callout */

const calloutVariants = {
  info: {
    container: "border-accent/40 bg-accent/10",
    label: "Note",
  },
  warning: {
    container: "border-warning/50 bg-warning-soft",
    label: "Warning",
  },
  important: {
    container: "border-danger/40 bg-danger-soft",
    label: "Important",
  },
} as const;

export function CalloutBlock({ block }: { block: BlockOfType<"callout"> }) {
  const variant = calloutVariants[block.variant];

  return (
    <aside
      className={cn("rounded-xl border p-4 sm:p-5", variant.container)}
      aria-label={`${variant.label}: ${block.title}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
        {variant.label}
      </p>

      <h4 className="mt-2 font-semibold leading-snug text-foreground">
        <RichText text={block.title} />
      </h4>

      <div className="mt-2 text-pretty leading-7 text-foreground">
        <RichText text={block.content} />
      </div>
    </aside>
  );
}
