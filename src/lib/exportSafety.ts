export function spreadsheetSafeCell(value: unknown): string {
  const raw = typeof value === "object" && value !== null
    ? JSON.stringify(value)
    : String(value ?? "");
  const formulaPrefix = /^[\s\u0000-\u001f\uFEFF]*[=+\-@]/;
  const safe = typeof value === "string" && formulaPrefix.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function serializeCsv(rows: readonly (readonly unknown[])[]): string {
  return rows.map((row) => row.map(spreadsheetSafeCell).join(",")).join("\n");
}

export function safeHtmlLanguage(value: unknown): string {
  if (typeof value !== "string") return "en";
  const language = value.trim();
  return /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(language) ? language : "en";
}