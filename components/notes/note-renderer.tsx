import { NoteImage } from "@/components/notes/note-image";
import {
  CalloutBlock,
  DefinitionBlock,
  ExampleBlock,
  FormulaBlock,
  HeadingBlock,
  FigureNoteBlock,
  ImageNoteBlock,
  ListBlock,
  ParagraphBlock,
  TableBlock,
} from "@/components/notes/note-blocks";
import type { Figure } from "@/lib/validation/schemas";
import type { NoteBlock } from "@/types/notes";

function renderBlock(block: NoteBlock) {
  switch (block.type) {
    case "heading":
      return <HeadingBlock block={block} />;
    case "paragraph":
      return <ParagraphBlock block={block} />;
    case "definition":
      return <DefinitionBlock block={block} />;
    case "formula":
      return <FormulaBlock block={block} />;
    case "example":
      return <ExampleBlock block={block} />;
    case "list":
      return <ListBlock block={block} />;
    case "table":
      return <TableBlock block={block} />;
    case "image":
      return <ImageNoteBlock block={block} />;
    case "figure":
      return <FigureNoteBlock block={block} />;
    case "callout":
      return <CalloutBlock block={block} />;
  }
}

type NoteRendererProps = {
  sections: NoteBlock[];
  figure?: Figure;
};

export function NoteRenderer({ sections, figure }: NoteRendererProps) {
  return (
    <article className="mx-auto max-w-3xl space-y-4 text-base">
      {figure && (
        <div>
          <NoteImage src={figure.src} alt={figure.alt} caption={figure.caption} />
        </div>
      )}
      {sections.map((block) => (
        <div key={block.id}>{renderBlock(block)}</div>
      ))}
    </article>
  );
}
