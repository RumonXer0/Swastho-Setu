import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { LANG_STORAGE_KEY } from "../../config/app";
import { Lang } from "../types";
import { toBnDigits } from "../utils/format";
import { bn } from "./bn";
import { en } from "./en";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function resolveKey(dict: Record<string, unknown>, key: string): string | undefined {
  const parts = key.split(".");
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "en" || saved === "bn") return saved;
    } catch {
      // ignore storage access issues
    }
    return "en";
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage access issues
    }
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "en" ? "bn" : "en"));
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      let template: string | undefined;
      if (lang === "bn") {
        template = resolveKey(bn as unknown as Record<string, unknown>, key);
        if (template === undefined) {
          if (import.meta.env.DEV) {
            console.warn(`[i18n] Missing Bangla key: "${key}" — falling back to English.`);
          }
          template = resolveKey(en as unknown as Record<string, unknown>, key);
        }
      } else {
        template = resolveKey(en as unknown as Record<string, unknown>, key);
      }

      if (template === undefined) {
        if (import.meta.env.DEV) {
          console.warn(`[i18n] Missing translation key: "${key}"`);
        }
        return key;
      }

      if (!params) return template;

      return Object.entries(params).reduce((acc, [k, v]) => {
        const valStr = lang === "bn" && typeof v === "number" ? toBnDigits(v) : String(v);
        return acc.replaceAll(`{${k}}`, valStr);
      }, template);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useT() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useT must be used inside LanguageProvider");
  }
  return ctx;
}
