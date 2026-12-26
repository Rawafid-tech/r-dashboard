export const ARABIC_INTL_LOCALE = "ar-EG-u-nu-latn";

export function toIntlLocale(locale: string, english: "en-US" | "en-GB" = "en-US"): string {
  return locale.startsWith("ar") ? ARABIC_INTL_LOCALE : english;
}
