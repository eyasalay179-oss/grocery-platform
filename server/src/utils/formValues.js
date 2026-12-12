// A form with a file (multipart) sends every field as text, e.g. price "39.50" and isOpen "true".
// These helpers turn that text into real values (they also accept normal JSON values).

// trimmed text, or '' when the field is missing
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// a number, or null when the field was left empty ("abc" gives NaN, which fails the checks)
function toNumber(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  return Number(value);
}

function toBoolean(value) {
  return value === true || value === 'true';
}

module.exports = { toText, toNumber, toBoolean };
