const LABELS = ["A", "B", "C", "D"] as const;

export function optionLabel(index: number): string {
  return LABELS[index] ?? String(index + 1);
}
