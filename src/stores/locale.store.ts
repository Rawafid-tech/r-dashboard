import { create } from "zustand";
import { STORAGE_KEYS, DEFAULT_LOCALE } from "@/shared/lib/constants";
import type { SupportedLocale } from "@/shared/lib/constants";
import i18n, { loadLanguage } from "@/i18n/config";
import { queryClient } from "@/shared/api/query-client";

interface LocaleState {
  locale: SupportedLocale;
  dir: "rtl" | "ltr";
  setLocale: (locale: SupportedLocale) => void;
}

function getInitialLocale(): SupportedLocale {
  const stored = localStorage.getItem(STORAGE_KEYS.LOCALE) as SupportedLocale | null;
  if (stored === "ar" || stored === "en") return stored;
  // A customer opening a tracking link (/track/…) gets their browser's language, not the
  // dashboard's Arabic default (docs/2026-11-21-public-tracking-page.md §2).
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/track/")) {
    return navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en";
  }
  return DEFAULT_LOCALE;
}

async function switchLanguage(locale: SupportedLocale): Promise<void> {
  try {
    await loadLanguage(locale);
  } catch {
    return;
  }
  await i18n.changeLanguage(locale);
}

function applyLocale(locale: SupportedLocale): Promise<void> {
  const dir = locale === "ar" ? "rtl" : "ltr";
  document.documentElement.setAttribute("lang", locale);
  document.documentElement.setAttribute("dir", dir);
  localStorage.setItem(STORAGE_KEYS.LOCALE, locale);
  return switchLanguage(locale);
}

const initialLocale = getInitialLocale();
export const localeReady = applyLocale(initialLocale);

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: initialLocale,
  dir: initialLocale === "ar" ? "rtl" : "ltr",

  setLocale: (locale) => {
    if (locale === get().locale) return;
    void applyLocale(locale);
    set({ locale, dir: locale === "ar" ? "rtl" : "ltr" });
    void queryClient.invalidateQueries();
  },
}));
