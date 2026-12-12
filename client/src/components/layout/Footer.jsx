import { Link } from 'react-router-dom'

// Footer of the home page (PDF page 4)
function Footer() {
  const linkClass = 'text-brand-dark underline hover:text-brand'

  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-6 text-sm sm:flex-row sm:justify-between">
        <span className="text-lg font-semibold tracking-tight">
          komşu<span className="text-brand">.</span>
        </span>
        <p className="text-muted">Graduation Project · Altınbaş University</p>
        <nav aria-label="Footer" className="flex gap-5">
          <a href="#how-it-works" className={linkClass}>How it works</a>
          <Link to="/register?role=shop_owner" className={linkClass}>For shops</Link>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
