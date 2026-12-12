// Money the same way on every page.
// Short form for prices and fees: 15 -> "₺15", 39.5 -> "₺39.50", 1250 -> "₺1,250"
// { decimals: true } always shows 2 decimals, for tables and totals: 145 -> "₺145.00"
export function formatMoney(amount, { decimals = false } = {}) {
  const value = Number(amount) || 0
  const text = value.toLocaleString('en-US', {
    minimumFractionDigits: decimals || !Number.isInteger(value) ? 2 : 0,
    maximumFractionDigits: 2,
  })
  return `₺${text}`
}
