import { Link } from 'react-router-dom'
import Logo from '../../components/layout/Logo'
import Button from '../../components/ui/Button'
import { BagIcon } from '../../components/ui/icons'

// Mobile welcome screen (PDF page 1). The home page shows it once, to a new visitor on a phone.
// It covers the whole screen. All three ways out call onClose, which also remembers it was seen.
function WelcomeScreen({ onClose }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Komşu"
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white p-6"
    >
      <div className="flex items-center justify-between">
        <Logo />
        <button type="button" onClick={onClose} className="h-11 px-2 font-medium text-muted hover:text-ink">
          Skip
        </button>
      </div>

      {/* the picture: a grey square with a small label on two of its corners */}
      <div className="relative mx-auto mt-10 flex aspect-square w-full max-w-60 items-center justify-center rounded-xl bg-soft text-gray-400">
        <BagIcon className="h-10 w-10" />
        <span className="absolute -right-3 top-5 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-ink shadow-md">
          0% commission
        </span>
        <span className="absolute -left-3 bottom-6 rounded-lg bg-ink px-3 py-1.5 text-sm font-semibold text-white">
          Cash at the door
        </span>
      </div>

      {/* mt-auto pushes the text and the button to the bottom of the screen */}
      <div className="mt-auto pt-10 text-center">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
          Groceries from the shop <span className="text-brand">next door</span>
        </h1>
        <p className="mt-3 text-muted">Local shops, their own prices. Your neighbour brings it to you.</p>

        <Button className="mt-8 w-full" onClick={onClose}>
          Get started
        </Button>
        <p className="mt-4 text-sm text-muted">
          I already have an account ·{' '}
          <Link to="/login" onClick={onClose} className="font-semibold text-ink underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default WelcomeScreen
