export interface GovernorateOption {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
}

export function governorateName(
  governorate: Pick<GovernorateOption, "nameEn" | "nameAr" | "code">,
  locale: string,
): string {
  const arabic = locale.startsWith("ar");
  const localized = arabic ? governorate.nameAr : governorate.nameEn;
  const fallback = arabic ? governorate.nameEn : governorate.nameAr;
  return localized || fallback || governorate.code;
}

function foldForSearch(value: string): string {
  return value
    .toLocaleLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

export function matchesGovernorateSearch(
  governorate: Pick<GovernorateOption, "nameEn" | "nameAr" | "code">,
  query: string,
): boolean {
  const needle = foldForSearch(query);
  if (!needle) return true;
  return [governorate.nameEn, governorate.nameAr, governorate.code].some((value) =>
    foldForSearch(value ?? "").includes(needle),
  );
}
