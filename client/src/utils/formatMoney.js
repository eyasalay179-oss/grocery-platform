// Money the same way on every page: 15 -> "₺15", 39.5 -> "₺39.50", 1250 -> "₺1,250"
export function formatMoney(amount) {
  const value = Number(amount) || 0
  const text = value.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })
  return `₺${text}`
}
