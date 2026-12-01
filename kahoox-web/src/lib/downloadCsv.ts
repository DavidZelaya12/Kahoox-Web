function escapeCell(value: string | number) {
  const text = String(value)
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function downloadCsv(
  filename: string,
  rows: Array<Array<string | number>>,
) {
  // BOM para que Excel reconozca los acentos en UTF-8.
  const content =
    '\ufeff' + rows.map((row) => row.map(escapeCell).join(';')).join('\n')
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
