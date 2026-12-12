import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-md space-y-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Page not found</h1>
      <p className="text-pretty text-muted">The page you are looking for does not exist or has moved.</p>
      <Link href="/dashboard" className={buttonClasses("primary")}>
        Go to dashboard
      </Link>
    </section>
  );
}
