/**
 * Cells that spreadsheet applications would run as formulas when the file is opened. Exported
 * text starting with one of these gets a leading apostrophe (CSV injection, OWASP).
 */
const FORMULA_START = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^-?\d+(?:[.,]\d+)?$/;

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") return JSON.stringify(value);
  return String(value as string | number | boolean | bigint);
}

/** Escapes one cell for CSV: neutralizes formulas and quotes when needed. */
export function csvCell(value: unknown): string {
  let text = cellText(value);
  if (FORMULA_START.test(text) && !PLAIN_NUMBER.test(text)) text = `'${text}`;
  return /[",\r\n]|^\s|\s$/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Turns rows of values into RFC 4180 CSV text with CRLF line endings. */
export function toCsv(rows: ReadonlyArray<ReadonlyArray<unknown>>): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export interface ParseCsvOptions {
  /** Field separator. Defaults to a comma, or a semicolon when the first line has more of them. */
  delimiter?: "," | ";" | "\t";
}

/**
 * Parses CSV text into rows of strings: quoted fields, escaped quotes, line breaks inside quotes,
 * CRLF or LF endings and a byte order mark are handled. Blank lines are skipped.
 */
export function parseCsv(text: string, options: ParseCsvOptions = {}): string[][] {
  const source = text.startsWith("\uFEFF") ? text.slice(1) : text;
  const firstLine = source.slice(0, source.search(/\r?\n|$/));
  const delimiter =
    options.delimiter ??
    ((firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",");

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let index = 0;

  const endField = () => {
    row.push(field);
    field = "";
  };
  const endRow = () => {
    endField();
    if (row.length > 1 || row[0] !== "") rows.push(row);
    row = [];
  };

  while (index < source.length) {
    const char = source[index]!;
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"' && field === "") {
      quoted = true;
    } else if (char === delimiter) {
      endField();
    } else if (char === "\n" || char === "\r") {
      endRow();
      if (char === "\r" && source[index + 1] === "\n") index += 1;
    } else {
      field += char;
    }
    index += 1;
  }
  if (field !== "" || row.length > 0) endRow();
  return rows;
}

/**
 * Saves text as a file in the browser. CSV gets a byte order mark, so spreadsheet applications
 * read non-Latin text (Amharic, for example) as UTF-8.
 */
export function downloadFile(filename: string, content: string, type: string): void {
  const body = type.startsWith("text/csv") ? `\uFEFF${content}` : content;
  const url = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before releasing the file.
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
