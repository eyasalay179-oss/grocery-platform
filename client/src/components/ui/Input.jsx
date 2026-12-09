import { useId } from 'react'
import { fieldClass, fieldBorder } from './fieldStyles'

// Label on top, red error under the field
function Input({ label, error, className = '', ...rest }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input id={id} className={`h-11 ${fieldClass} ${fieldBorder(error)}`} {...rest} />
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}

export default Input
