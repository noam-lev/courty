
/** "250", "1.5": at most one decimal, no trailing zero. Amounts are stored metric (g, ml, piece). */
export function formatAmount(amount: number): string {
  const rounded = amount >= 10 ? Math.round(amount) : Math.round(amount * 10) / 10;
  return String(rounded);
}

/** 480000 ms -> "08:00". Rounds up so a timer never shows 00:00 while it still runs. */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Each line of `step.text` is a separate instruction. */
export function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}
