import { useEffect } from 'react'

// Temporary page: shows which screen will go here and in which build step.
function PlaceholderPage({ title, step }) {
  useEffect(() => {
    document.title = `${title} · Komşu`
  }, [title])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-[28px] font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-muted">Coming in Step {step}.</p>
    </div>
  )
}

export default PlaceholderPage
