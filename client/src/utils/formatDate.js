const ONE_DAY = 24 * 60 * 60 * 1000

// "2026-12-12T09:30:00.000Z" -> "12 Dec 2026"
export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// "2026-12-12T11:02:00.000Z" -> "14:02" (24-hour clock, in the user's own time zone)
export function formatTime(value) {
  return new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

// midnight of that day, so we count calendar days and not hours
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

// 0 = today, 1 = yesterday, ...
function daysSince(value) {
  return Math.round((startOfDay(new Date()) - startOfDay(new Date(value))) / ONE_DAY)
}

// "today", "yesterday", "3 days ago", or the date when it is a week or older
export function formatDaysAgo(value) {
  const days = daysSince(value)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  return formatDate(value)
}

// "Today", "Yesterday" or the date
export function formatDay(value) {
  const days = daysSince(value)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return formatDate(value)
}

// "just now", "5 min ago", "2 h ago", or the date when it is a day or older
export function formatTimeAgo(value) {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`
  return formatDate(value)
}

// is this date and time on today's date?
export function isToday(value) {
  return daysSince(value) === 0
}
