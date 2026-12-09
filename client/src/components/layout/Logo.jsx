import { Link } from 'react-router-dom'

// The mark: a shop awning over an open door (PDF page 2)
export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#E05A0B" />
      {/* awning */}
      <path d="M7 9.5h18v2.5a3 3 0 01-4.5 0 3 3 0 01-4.5 0 3 3 0 01-4.5 0 3 3 0 01-4.5 0z" fill="#fff" />
      {/* door */}
      <path d="M12 24v-5a4 4 0 018 0v5" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

// Mark + "komşu." with the orange dot. Links to the given page.
function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2" aria-label="Komşu home">
      <LogoMark />
      <span className="text-xl font-semibold tracking-tight text-ink">
        komşu<span className="text-brand">.</span>
      </span>
    </Link>
  )
}

export default Logo
