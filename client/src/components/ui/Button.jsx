// primary = orange (the one main action), secondary = navy, danger = red outline
const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'bg-ink text-white hover:bg-ink/90',
  danger: 'border border-red-200 bg-white text-danger hover:bg-red-50',
}

function Button({ variant = 'primary', type = 'button', className = '', children, ...rest }) {
  return (
    <button
      type={type}
      className={`inline-flex h-11 items-center justify-center rounded-lg px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-soft disabled:text-muted disabled:border-transparent ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export default Button
