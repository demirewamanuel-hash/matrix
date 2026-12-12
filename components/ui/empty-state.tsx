import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

type EmptyStateProps = {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
};

export function EmptyState({ title, description, actionHref, actionLabel }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-border bg-surface p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="max-w-2xl text-pretty text-muted">{description}</p>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={buttonClasses("secondary")}>
          {actionLabel}
        </Link>
      ) : null}
    </section>
  );
}
