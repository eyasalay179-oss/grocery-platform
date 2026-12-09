// Shared look for Input, Select and Textarea
export const fieldClass =
  'w-full rounded-lg border bg-white px-3 text-ink outline-none placeholder:text-gray-400 focus:ring-2'

// red border when the field has an error, orange focus ring otherwise
export function fieldBorder(error) {
  return error
    ? 'border-danger focus:ring-danger/20'
    : 'border-line focus:border-brand focus:ring-brand/20'
}
