import { Link } from 'react-router-dom'
import { buttonClass } from './buttonStyles'

// A link that looks like a Button. Use it when the "button" only opens another page.
function ButtonLink({ to, variant = 'primary', className = '', children }) {
  return (
    <Link to={to} className={`${buttonClass(variant)} ${className}`}>
      {children}
    </Link>
  )
}

export default ButtonLink
