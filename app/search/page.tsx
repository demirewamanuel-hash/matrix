import Link from "next/link";
import { getSearchEntries } from "@/lib/content/registry";

export const metadata = { title: "Search | matrix" };

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const needle = query.toLowerCase();
  const results = needle
    ? getSearchEntries().filter((entry) =>
        `${entry.title} ${entry.description} ${entry.subjectName}`.toLowerCase().includes(needle),
      )
    : [];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">Search</h1>
        <p className="text-muted">
          {query ? `${results.length} result${results.length === 1 ? "" : "s"} for "${query}"` : "Enter a term in the search box to find topics and examinations."}
        </p>
      </header>
      {results.length > 0 ? (
        <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
          {results.map((entry) => (
            <li key={entry.href} className="space-y-1 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                {entry.kind === "exam" ? "Examination" : "Topic"} · {entry.subjectName}
              </p>
              <Link href={entry.href} className="font-semibold text-foreground underline-offset-4 hover:underline">
                {entry.title}
              </Link>
              <p className="text-pretty text-sm leading-6 text-muted">{entry.description}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
