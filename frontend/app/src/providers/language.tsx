// Language: device language by default, saved preference wins (Storage port).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getLocales } from "expo-localization";
import { createI18n, I18nextProvider, isLang, isRtl, pickLang, type Lang } from "@courty/i18n";
import { useServices } from "./services";

const KEY = "language";

interface LanguageValue {
  lang: Lang;
  rtl: boolean;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { storage } = useServices();
  const [lang, setLangState] = useState<Lang>(() => pickLang(getLocales()[0]?.languageCode));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    storage.get(KEY).then((saved) => {
      if (alive && isLang(saved)) setLangState(saved);
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [storage]);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      void storage.set(KEY, next);
    },
    [storage],
  );

  const i18n = useMemo(() => createI18n(lang), [lang]);
  const rtl = isRtl(lang);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = rtl ? "rtl" : "ltr";
    }
  }, [lang, rtl]);

  if (!ready) return null;
  return (
    <LanguageContext.Provider value={{ lang, rtl, setLang }}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("LanguageProvider is missing");
  return value;
}
