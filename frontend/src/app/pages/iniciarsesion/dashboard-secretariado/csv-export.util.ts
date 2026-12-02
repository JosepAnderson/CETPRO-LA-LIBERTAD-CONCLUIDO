export function sanitizeCsvText(val: unknown): string {
  return String(val ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeCsvCell(val: unknown): string {
  const clean = sanitizeCsvText(val);
  return `"${clean.replace(/"/g, '""')}"`;
}

export function compareSpanishText(a: string, b: string): number {
  return sanitizeCsvText(a).localeCompare(sanitizeCsvText(b), 'es', {
    sensitivity: 'base',
    numeric: true,
  });
}

export function downloadOrderedCsv(
  filename: string,
  headers: string[],
  rows: (string | number | undefined | null)[][]
): void {
  const separator = ';';
  const csvLines = [
    headers.map((h) => escapeCsvCell(h)).join(separator),
    ...rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(separator)),
  ];

  const csvBody = csvLines.join('\r\n');
  const blob = new Blob(['\uFEFF' + csvBody], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
