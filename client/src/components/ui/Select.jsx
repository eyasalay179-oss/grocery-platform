import { useId } from 'react'
import { fieldClass, fieldBorder } from './fieldStyles'

// Same look as Input. Pass the <option> elements as children.
function Select({ label, error, className = '', children, ...rest }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <select id={id} className={`h-11 ${fieldClass} ${fieldBorder(error)}`} {...rest}>
        {children}
      </select>
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}

export default Select
