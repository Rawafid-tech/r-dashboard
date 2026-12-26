import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatCurrency, formatDateTime, formatRelativeTime } from "@/shared/lib/formatters";
import { toIntlLocale } from "@/shared/lib/intl-locale";

const ARABIC_DIGITS = /[٠-٩۰-۹]/;
const SRC = join(__dirname, "..", "..");

function filesIn(folder: string, pattern: RegExp): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((name) => pattern.test(name))
    .map((name) => join(folder, name));
}

describe("English digits in Arabic", () => {
  it("formats numbers, money and dates without Arabic digits", () => {
    const arabic = toIntlLocale("ar");
    const samples = [
      (1234.5).toLocaleString(arabic),
      (0.85).toLocaleString(arabic, { style: "percent" }),
      new Date().toLocaleString(arabic, { dateStyle: "medium", timeStyle: "short" }),
      formatCurrency(1234.5),
      formatDateTime("2026-12-26T18:30:00Z", "DD_MM_YYYY", arabic),
      formatRelativeTime("2020-01-01T00:00:00Z"),
    ];
    expect(samples.filter((sample) => ARABIC_DIGITS.test(sample))).toEqual([]);
  });

  it("keeps the interface texts free of Arabic digits", () => {
    const offenders = filesIn(join(SRC, "i18n", "locales"), /\.json$/).filter((file) =>
      ARABIC_DIGITS.test(readFileSync(file, "utf8")),
    );
    expect(offenders).toEqual([]);
  });

  it("uses the shared Arabic locale everywhere", () => {
    const offenders = filesIn(SRC, /(?<!\.test)\.tsx?$/)
      .filter((file) => !file.endsWith("intl-locale.ts"))
      .filter((file) => /["'`]ar-[A-Z]{2}/.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});
