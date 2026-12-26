import { useLocaleStore } from "@/stores/locale.store";
import { toIntlLocale } from "@/shared/lib/intl-locale";

export function useStatsLocale() {
  const locale = useLocaleStore((state) => state.locale);
  return { locale, intlLocale: toIntlLocale(locale) };
}
