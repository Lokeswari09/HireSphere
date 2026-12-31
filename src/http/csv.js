export function csvCell(value) {
  if (value === null || value === undefined) return '';
  const text = Array.isArray(value) ? value.join('; ') : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function toCsv(rows, columns) {
  const header = columns.map((col) => csvCell(col.label)).join(',');
  const lines = rows.map((row) => columns.map((col) => csvCell(row[col.key])).join(','));
  return [header, ...lines].join('\r\n') + '\r\n';
}
