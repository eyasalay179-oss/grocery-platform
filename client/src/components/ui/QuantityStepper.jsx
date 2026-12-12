import { MinusIcon, PlusIcon } from './icons'

const BUTTON =
  'flex h-full w-11 items-center justify-center hover:bg-page disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent'

// − 2 + control. The buttons stop at min and max (max = how many are in stock).
function QuantityStepper({ value, min = 1, max, onChange, disabled = false }) {
  return (
    <div className="flex h-11 shrink-0 items-center overflow-hidden rounded-lg border border-line bg-white">
      <button
        type="button"
        className={BUTTON}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <MinusIcon className="h-4 w-4" />
      </button>
      {/* aria-live: screen readers read the new number after a click */}
      <span className="w-8 text-center font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={BUTTON}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  )
}

export default QuantityStepper
