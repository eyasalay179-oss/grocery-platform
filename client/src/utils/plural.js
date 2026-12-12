// "1 shop", "6 shops", "3 items"
export function plural(count, word) {
  return `${count} ${count === 1 ? word : `${word}s`}`
}
