import type { Language, LocalizedText } from "./schema";

export interface ResolvedText {
  text: string;
  /** The requested language was missing and the other one was used. */
  isFallback: boolean;
}

export function resolveText(text: LocalizedText, lang: Language): ResolvedText {
  const wanted = text[lang];
  if (wanted !== undefined) return { text: wanted, isFallback: false };
  const other: Language = lang === "he" ? "en" : "he";
  // The schema guarantees at least one language exists.
  return { text: text[other] ?? "", isFallback: true };
}
