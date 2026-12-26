import { describe, expect, it } from "vitest";
import { safeHtmlLanguage, serializeCsv, spreadsheetSafeCell } from "./exportSafety";

describe("safe exports", () => {
  it("neutralizes spreadsheet formulas after leading whitespace", () => {
    expect(spreadsheetSafeCell(" \t=HYPERLINK(\"https://example.test\")"))
      .toBe('"\' \t=HYPERLINK(""https://example.test"")"');
  });

  it("quotes delimiters and leaves ordinary values readable", () => {
    expect(serializeCsv([["Name", "Value"], ["A, B", "plain"]]))
      .toBe('"Name","Value"\n"A, B","plain"');
  });

  it("allows safe language tags and falls back for markup", () => {
    expect(safeHtmlLanguage("hi")).toBe("hi");
    expect(safeHtmlLanguage('en"><script>alert(1)</script>')).toBe("en");
    expect(safeHtmlLanguage(null)).toBe("en");
  });
});