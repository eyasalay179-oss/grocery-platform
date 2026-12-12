import { Link } from 'react-router-dom'

// White box with a title on the left and a link on the right (the lists on the two Overview pages)
function Panel({ title, linkTo, linkText, children }) {
  return (
    <section className="rounded-xl border border-line bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link to={linkTo} className="shrink-0 text-sm font-semibold text-brand-dark hover:underline">
          {linkText} →
        </Link>
      </div>
      {children}
    </section>
  )
}

export default Panel
