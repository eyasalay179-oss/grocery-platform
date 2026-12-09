import { useId } from 'react'
import { fieldClass, fieldBorder } from './fieldStyles'

function Textarea({ label, error, className = '', rows = 3, ...rest }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <textarea id={id} rows={rows} className={`py-2 ${fieldClass} ${fieldBorder(error)}`} {...rest} />
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}

export default Textarea
