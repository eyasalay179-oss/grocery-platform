import { MinusIcon, PlusIcon } from './icons'

const BUTTON =
  'flex h-full w-11 items-center justify-center hover:bg-black/5 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent'

// − 2 + control. The buttons stop at min and max (max = how many are in stock).
// soft = the grey look with orange signs, used inside product cards.
// name = product name, so a screen reader hears "One more Whole milk".
function QuantityStepper({ value, min = 1, max, onChange, disabled = false, soft = false, name }) {
  const box = soft ? 'bg-soft text-brand' : 'border border-line bg-white'

  return (
    <div className={`flex h-11 shrink-0 items-center overflow-hidden rounded-lg ${box}`}>
      <button
        type="button"
        className={BUTTON}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label={name ? `One less ${name}` : 'Decrease quantity'}
      >
        <MinusIcon className="h-4 w-4" />
      </button>
      {/* aria-live: screen readers read the new number after a click */}
      <span className="w-8 text-center font-semibold text-ink" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={BUTTON}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label={name ? `One more ${name}` : 'Increase quantity'}
      >
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  )
}

export default QuantityStepper
