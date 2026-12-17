import { describe, expect, it } from "vitest";
import { csvCell, parseCsv, toCsv } from "./csv.js";

describe("csvCell", () => {
  it("quotes cells with separators, quotes, line breaks and edge spaces", () => {
    expect(csvCell("Abay Textiles")).toBe("Abay Textiles");
    expect(csvCell("Addis Ababa, Bole")).toBe('"Addis Ababa, Bole"');
    expect(csvCell('The "Lucy" scarf')).toBe('"The ""Lucy"" scarf"');
    expect(csvCell("line one\nline two")).toBe('"line one\nline two"');
    expect(csvCell(" padded")).toBe('" padded"');
  });

  it("neutralizes text a spreadsheet would run as a formula, but not numbers", () => {
    expect(csvCell('=HYPERLINK("http://example.com")')).toBe(
      '"\'=HYPERLINK(""http://example.com"")"',
    );
    expect(csvCell("+251 911 000 000")).toBe("'+251 911 000 000");
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvCell(-12.5)).toBe("-12.5");
    expect(csvCell("-40")).toBe("-40");
  });

  it("writes empty, date and object values", () => {
    expect(csvCell(null)).toBe("");
    expect(csvCell(undefined)).toBe("");
    expect(csvCell(new Date("2026-12-14T08:00:00Z"))).toBe("2026-12-14T08:00:00.000Z");
    expect(csvCell({ city: "Gondar" })).toBe('"{""city"":""Gondar""}"');
  });
});

describe("toCsv and parseCsv", () => {
  const rows = [
    ["Order", "Customer", "Note", "Total"],
    ["AA-10001", "Hirut Bekele", 'Gift wrap, "fragile"', 18_500],
    ["AA-10002", "ብርቱካን ተስፋዬ", "two\nlines", 7_250.5],
  ];

  it("writes CRLF lines and reads them back", () => {
    const text = toCsv(rows);
    expect(text.split("\r\n")[0]).toBe("Order,Customer,Note,Total");
    expect(parseCsv(text)).toEqual(rows.map((row) => row.map(String)));
  });

  it("skips a byte order mark and blank lines, and accepts LF endings", () => {
    expect(parseCsv("﻿name,city\n\nSelam,Hawassa\n")).toEqual([
      ["name", "city"],
      ["Selam", "Hawassa"],
    ]);
  });

  it("detects semicolon-separated files", () => {
    expect(parseCsv("name;total\nMekdes;1.250,00")).toEqual([
      ["name", "total"],
      ["Mekdes", "1.250,00"],
    ]);
    expect(parseCsv("a,b\tc", { delimiter: "\t" })).toEqual([["a,b", "c"]]);
  });

  it("keeps empty cells", () => {
    expect(parseCsv('a,,"",d')).toEqual([["a", "", "", "d"]]);
  });
});
