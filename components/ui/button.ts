import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "border border-border bg-surface text-foreground hover:bg-background",
  ghost: "text-primary hover:bg-primary/10",
  danger: "bg-danger text-danger-foreground hover:bg-danger/90",
};

export function buttonClasses(variant: ButtonVariant = "primary", extra?: string): string {
  return cn(base, variants[variant], extra);
}
