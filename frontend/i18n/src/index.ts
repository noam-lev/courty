// UI strings in he + en. No React Native here: the app injects the device
// language and the Storage port, this package only knows the strings.
import i18next, { type i18n as I18n } from "i18next";
import he from "./he.json";
import en from "./en.json";

export type Lang = "he" | "en";
export const languages: readonly Lang[] = ["he", "en"];
export const defaultLang: Lang = "he";
export const resources = { he: { translation: he }, en: { translation: en } } as const;

export const isRtl = (lang: Lang): boolean => lang === "he";

/** Maps a device locale such as "he-IL" or "en-US" to a supported language. */
export function pickLang(deviceCode: string | null | undefined): Lang {
  const base = (deviceCode ?? "").toLowerCase().split(/[-_]/)[0];
  // "iw" is the legacy ISO code for Hebrew that some Android versions report.
  if (base === "he" || base === "iw") return "he";
  if (base === "en") return "en";
  return defaultLang;
}

export function isLang(value: unknown): value is Lang {
  return value === "he" || value === "en";
}

export function createI18n(lang: Lang): I18n {
  const instance = i18next.createInstance();
  void instance.init({
    resources,
    lng: lang,
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  return instance;
}

export { I18nextProvider, useTranslation } from "react-i18next";
