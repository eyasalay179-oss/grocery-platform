const ONE_DAY = 24 * 60 * 60 * 1000

// "2026-12-12T09:30:00.000Z" -> "12 Dec 2026"
export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// midnight of that day, so we count calendar days and not hours
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

// "today", "yesterday", "3 days ago", or the date when it is a week or older
export function formatDaysAgo(value) {
  const days = Math.round((startOfDay(new Date()) - startOfDay(new Date(value))) / ONE_DAY)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  return formatDate(value)
}
