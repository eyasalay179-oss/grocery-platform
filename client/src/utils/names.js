// 'tr' makes Turkish letters upper-case correctly (i -> İ, not I)

// "Hasan Tekin" -> "Hasan T."
export function shortName(fullName) {
  const words = fullName.trim().split(/\s+/)
  if (words.length < 2) return words[0]
  const lastInitial = words[words.length - 1][0].toLocaleUpperCase('tr')
  return `${words[0]} ${lastInitial}.`
}

// "Güneş Bakkal" -> "GB" (first letter of the first two words)
export function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toLocaleUpperCase('tr')
}
