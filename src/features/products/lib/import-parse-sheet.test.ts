import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import {
  excelCellText,
  parseCsv,
  parseSpreadsheetWorkbook,
  SpreadsheetParseError,
} from "@/features/products/lib/import-parse-sheet";
import { IMPORT_MAX_FILE_BYTES, IMPORT_MAX_ROWS } from "@/features/products/types";

async function xlsxFile(
  sheets: Record<string, ExcelJS.CellValue[][]>,
  name = "products.xlsx",
): Promise<File> {
  const workbook = new ExcelJS.Workbook();
  for (const [sheetName, rows] of Object.entries(sheets)) {
    const sheet = workbook.addWorksheet(sheetName);
    rows.forEach((row) => sheet.addRow(row));
  }
  const buffer = await workbook.xlsx.writeBuffer();
  return new File([buffer], name);
}

async function parseError(file: File): Promise<string | undefined> {
  try {
    await parseSpreadsheetWorkbook(file);
    return undefined;
  } catch (error) {
    return error instanceof SpreadsheetParseError ? error.code : "other";
  }
}

describe("parseCsv", () => {
  it("handles quotes, escaped quotes, new lines inside quotes and CRLF", () => {
    expect(parseCsv('name,notes\r\n"Shirt, red","He said ""hi""\nthen left"\r\n')).toEqual([
      ["name", "notes"],
      ["Shirt, red", 'He said "hi"\nthen left'],
    ]);
  });

  it("detects a semicolon separator and drops the byte order mark", () => {
    expect(parseCsv("\uFEFFsku;price\nA1;10,5")).toEqual([
      ["sku", "price"],
      ["A1", "10,5"],
    ]);
  });
});

describe("excelCellText", () => {
  it("turns every ExcelJS value kind into text", () => {
    expect(excelCellText(null)).toBe("");
    expect(excelCellText(12.5)).toBe("12.5");
    expect(excelCellText(6221234567890)).toBe("6221234567890");
    expect(excelCellText(true)).toBe("TRUE");
    expect(excelCellText(new Date(Date.UTC(2026, 11, 19)))).toBe("2026-12-19");
    expect(excelCellText({ richText: [{ text: "Red " }, { text: "Shirt" }] })).toBe("Red Shirt");
    expect(excelCellText({ text: "Site", hyperlink: "https://example.com" })).toBe("Site");
    expect(excelCellText({ formula: "A1*2", result: 40 })).toBe("40");
    expect(excelCellText({ error: "#N/A" })).toBe("");
  });
});

describe("parseSpreadsheetWorkbook", () => {
  it("reads the products and variants sheets of an .xlsx file", async () => {
    const file = await xlsxFile({
      Products: [[], ["SKU", "Name", "Price"], ["A1", "Shirt", 120], [], ["A2", "Hat", 45.5]],
      Variants: [["SKU", "Color"], ["A1-R", "Red"]],
    });

    const workbook = await parseSpreadsheetWorkbook(file);

    expect(workbook.isMultiSheet).toBe(true);
    expect(workbook.products?.headers).toEqual(["SKU", "Name", "Price"]);
    expect(workbook.products?.rows).toEqual([
      { rowNumber: 3, cells: ["A1", "Shirt", "120"] },
      { rowNumber: 5, cells: ["A2", "Hat", "45.5"] },
    ]);
    expect(workbook.variants?.rows).toEqual([{ rowNumber: 2, cells: ["A1-R", "Red"] }]);
  });

  it("uses the first sheet when none is named products", async () => {
    const file = await xlsxFile({ Sheet1: [["SKU"], ["A1"]] });

    const workbook = await parseSpreadsheetWorkbook(file);

    expect(workbook.isMultiSheet).toBe(false);
    expect(workbook.products?.rows).toEqual([{ rowNumber: 2, cells: ["A1"] }]);
  });

  it("reads a .csv file", async () => {
    const file = new File(["SKU,Name\nA1,Shirt\n"], "products.csv");

    const workbook = await parseSpreadsheetWorkbook(file);

    expect(workbook.products?.rows).toEqual([{ rowNumber: 2, cells: ["A1", "Shirt"] }]);
  });

  it("caps the rows and keeps the real count", async () => {
    const rows = ["SKU", ...Array.from({ length: IMPORT_MAX_ROWS + 5 }, (_, i) => `S${i}`)];
    const file = new File([rows.join("\n")], "products.csv");

    const workbook = await parseSpreadsheetWorkbook(file);

    expect(workbook.products?.rows).toHaveLength(IMPORT_MAX_ROWS);
    expect(workbook.products?.totalDataRows).toBe(IMPORT_MAX_ROWS + 5);
    expect(workbook.products?.truncated).toBe(true);
  });

  it("refuses .xls and other types", async () => {
    expect(await parseError(new File(["x"], "old.xls"))).toBe("invalidType");
    expect(await parseError(new File(["x"], "notes.txt"))).toBe("invalidType");
  });

  it("refuses a file over the size limit before reading it", async () => {
    const file = new File([new Uint8Array(IMPORT_MAX_FILE_BYTES + 1)], "big.csv");
    expect(await parseError(file)).toBe("tooLarge");
  });

  it("reports an empty sheet and an unreadable workbook", async () => {
    expect(await parseError(new File(["SKU\n\n"], "empty.csv"))).toBe("empty");
    expect(await parseError(new File(["not a zip"], "broken.xlsx"))).toBe("unreadable");
  });
});
