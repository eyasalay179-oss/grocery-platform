import { buttonClass } from './buttonStyles'

// <Button variant="danger" onClick={...}>Delete</Button>. Variants are in buttonStyles.js
function Button({ variant = 'primary', type = 'button', className = '', children, ...rest }) {
  return (
    <button type={type} className={`${buttonClass(variant)} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export default Button
