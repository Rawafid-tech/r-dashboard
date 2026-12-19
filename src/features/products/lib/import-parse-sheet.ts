import type ExcelJS from "exceljs";
import { resolveHandlingValue } from "@/features/products/lib/import-handling-labels";
import { getMappedKeys, type ColumnMapping } from "@/features/products/lib/import-map-columns";
import {
  IMPORT_FIELD_KEYS,
  IMPORT_MAX_FILE_BYTES,
  IMPORT_MAX_ROWS,
  IMPORT_MAX_VARIANT_ROWS,
  type ImportFieldKey,
  type ImportRow,
} from "@/features/products/types";

export const SPREADSHEET_ACCEPT =
  ".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv";

const ACCEPTED_EXTENSIONS = [".xlsx", ".csv"] as const;

export type SpreadsheetParseCode =
  | "invalidType"
  | "tooLarge"
  | "empty"
  | "unreadable";

export class SpreadsheetParseError extends Error {
  constructor(readonly code: SpreadsheetParseCode) {
    super(code);
    this.name = "SpreadsheetParseError";
  }
}

export interface ParsedSheetRow {
  rowNumber: number;
  cells: Array<string | number>;
}

export interface ParsedSheet {
  headers: string[];
  rows: ParsedSheetRow[];
  totalDataRows: number;
  truncated: boolean;
}

export interface ParsedWorkbook {
  products: ParsedSheet | null;
  variants: ParsedSheet | null;
  isMultiSheet: boolean;
}

interface SheetMatrix {
  name: string;
  rows: string[][];
}

const PRODUCTS_SHEET_NAMES = ["products", "product", "منتجات"];
const VARIANTS_SHEET_NAMES = ["variants", "variant", "المتغيرات", "متغيرات"];

function normalizeSheetName(value: string): string {
  return value.trim().toLowerCase();
}

function findSheet(
  sheets: SheetMatrix[],
  candidates: string[],
): SheetMatrix | undefined {
  for (const candidate of candidates) {
    const match = sheets.find(
      (sheet) => normalizeSheetName(sheet.name) === normalizeSheetName(candidate),
    );
    if (match) return match;
  }
  return undefined;
}

function sheetFromMatrix(matrix: string[][], maxRows: number): ParsedSheet | null {
  const headerIndex = matrix.findIndex((row) => !isBlankRow(row));
  if (headerIndex < 0) return null;

  const headers = (matrix[headerIndex] ?? []).map((cell) => cell.trim());

  const dataRows: ParsedSheetRow[] = [];
  for (let index = headerIndex + 1; index < matrix.length; index += 1) {
    const raw = matrix[index] ?? [];
    if (isBlankRow(raw)) continue;

    dataRows.push({ rowNumber: index + 1, cells: raw });
  }

  const truncated = dataRows.length > maxRows;

  return {
    headers,
    rows: truncated ? dataRows.slice(0, maxRows) : dataRows,
    totalDataRows: dataRows.length,
    truncated,
  };
}

function parseSheets(sheets: SheetMatrix[]): ParsedWorkbook {
  const variantsSheet = findSheet(sheets, VARIANTS_SHEET_NAMES);
  const productsSheet =
    findSheet(sheets, PRODUCTS_SHEET_NAMES) ??
    sheets.find((sheet) => sheet !== variantsSheet);

  const products = productsSheet
    ? sheetFromMatrix(productsSheet.rows, IMPORT_MAX_ROWS)
    : null;

  const variants = variantsSheet
    ? sheetFromMatrix(variantsSheet.rows, IMPORT_MAX_VARIANT_ROWS)
    : null;

  const hasProductRows = (products?.rows.length ?? 0) > 0;
  const hasVariantRows = (variants?.rows.length ?? 0) > 0;

  if (!hasProductRows && !hasVariantRows) {
    throw new SpreadsheetParseError("empty");
  }

  return {
    products,
    variants: hasVariantRows ? variants : null,
    isMultiSheet: Boolean(variantsSheet),
  };
}

export function isAcceptedSpreadsheet(file: File): boolean {
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

function detectCsvSeparator(text: string): string {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
  const commas = (firstLine.match(/,/g) ?? []).length;
  const semicolons = (firstLine.match(/;/g) ?? []).length;
  return semicolons > commas ? ";" : ",";
}

export function parseCsv(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const separator = detectCsvSeparator(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inQuotes) {
      if (char !== '"') {
        field += char;
      } else if (text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        inQuotes = false;
      }
      continue;
    }

    if (char === '"' && field === "") {
      inQuotes = true;
    } else if (char === separator) {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function isBlankRow(cells: string[]): boolean {
  return cells.every((cell) => cell.trim() === "");
}

function formatDate(date: Date): string {
  const iso = date.toISOString();
  return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso.slice(0, 19).replace("T", " ");
}

export function excelCellText(value: ExcelJS.CellValue): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (value instanceof Date) return formatDate(value);
  if ("richText" in value) return value.richText.map((part) => part.text).join("");
  if ("hyperlink" in value) return excelCellText(value.text as ExcelJS.CellValue);
  if ("result" in value) return excelCellText(value.result as ExcelJS.CellValue);
  return "";
}

function worksheetMatrix(worksheet: ExcelJS.Worksheet): string[][] {
  const rows: string[][] = [];
  const columnCount = worksheet.columnCount;

  for (let rowNumber = 1; rowNumber <= worksheet.rowCount; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber);
    const cells: string[] = [];
    for (let column = 1; column <= columnCount; column += 1) {
      cells.push(excelCellText(row.getCell(column).value));
    }
    rows.push(cells);
  }

  return rows;
}

async function readXlsx(file: File): Promise<SheetMatrix[]> {
  const { Workbook } = (await import("exceljs")).default;
  const workbook = new Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());

  return workbook.worksheets.map((worksheet) => ({
    name: worksheet.name,
    rows: worksheetMatrix(worksheet),
  }));
}

export async function parseSpreadsheetWorkbook(
  file: File,
): Promise<ParsedWorkbook> {
  if (!isAcceptedSpreadsheet(file)) {
    throw new SpreadsheetParseError("invalidType");
  }

  if (file.size > IMPORT_MAX_FILE_BYTES) {
    throw new SpreadsheetParseError("tooLarge");
  }

  let sheets: SheetMatrix[];
  try {
    sheets = file.name.toLowerCase().endsWith(".csv")
      ? [{ name: "", rows: parseCsv(await file.text()) }]
      : await readXlsx(file);
  } catch {
    throw new SpreadsheetParseError("unreadable");
  }

  return parseSheets(sheets);
}

export async function parseSpreadsheet(file: File): Promise<ParsedSheet> {
  const workbook = await parseSpreadsheetWorkbook(file);
  if (!workbook.products?.rows.length) {
    throw new SpreadsheetParseError("empty");
  }
  return workbook.products;
}

function isImportField(key: string): key is ImportFieldKey {
  return (IMPORT_FIELD_KEYS as readonly string[]).includes(key);
}

export function buildImportRows(
  parsed: ParsedSheet,
  mapping: ColumnMapping,
  applyDefaultHandling: boolean,
): ImportRow[] {
  const mappedKeys = getMappedKeys(mapping);

  return parsed.rows.map(({ rowNumber, cells }) => {
    const row: ImportRow = { rowNumber };

    for (const [index, key] of Object.entries(mapping)) {
      if (!key || !isImportField(key)) continue;

      const cell = cells[Number(index)];
      if (cell == null) continue;

      const trimmed = typeof cell === "string" ? cell.trim() : cell;
      if (trimmed === "") continue;

      if (key === "handling" && typeof trimmed === "string") {
        row.handling = resolveHandlingValue(trimmed);
        continue;
      }

      row[key] = trimmed as never;
    }

    if (
      applyDefaultHandling &&
      !mappedKeys.has("handling") &&
      (row.handling == null || row.handling === "")
    ) {
      row.handling = "GENERAL";
    }

    return row;
  });
}
