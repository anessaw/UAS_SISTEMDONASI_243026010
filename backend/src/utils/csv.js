function clean(value, delimiter = ',') {
  if (value === null || value === undefined) return '';
  const text = String(value).replace(/"/g, '""');
  const pattern = new RegExp(`["\\n${delimiter}]`);
  return pattern.test(text) ? `"${text}"` : text;
}

function toCSV(rows, columns, delimiter = ',') {
  const header = columns.map((c) => clean(c.label, delimiter)).join(delimiter);
  const body = rows.map((row) => columns.map((c) => clean(row[c.key], delimiter)).join(delimiter)).join('\n');
  return [header, body].filter(Boolean).join('\n');
}

module.exports = { toCSV };
