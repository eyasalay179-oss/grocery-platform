import { useId } from 'react'
import { fieldClass, fieldBorder } from './fieldStyles'

// Label on top. Under the field: the red error, or else the grey hint.
// Pass an id when the label is written outside this component (like the login password).
function Input({ label, error, hint, id, className = '', ...rest }) {
  const autoId = useId()
  const inputId = id || autoId
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`h-11 ${fieldClass} ${fieldBorder(error)}`}
        {...rest}
      />
      {error ? (
        <p className="mt-1 text-sm text-danger">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  )
}

export default Input
