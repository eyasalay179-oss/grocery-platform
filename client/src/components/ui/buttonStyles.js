// Shared look for Button and ButtonLink.
// primary = orange (the one main action), secondary = navy, outline = white with a grey border,
// danger = red outline
const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'bg-ink text-white hover:bg-ink/90',
  outline: 'border border-line bg-white text-ink hover:bg-page',
  danger: 'border border-red-200 bg-white text-danger hover:bg-red-50',
}

export function buttonClass(variant = 'primary') {
  return `inline-flex h-11 items-center justify-center rounded-lg px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-soft disabled:text-muted disabled:border-transparent ${VARIANTS[variant]}`
}
