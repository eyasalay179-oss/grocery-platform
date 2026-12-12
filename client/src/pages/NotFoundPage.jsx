import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState'

// Shown for every address that has no page (the "*" route in App.jsx)
function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found · Komşu'
  }, [])

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <EmptyState
        title="Page not found"
        text="The page you are looking for does not exist."
        action={
          <Link to="/" className="font-semibold text-brand-dark underline">
            Back to shops
          </Link>
        }
      />
    </div>
  )
}

export default NotFoundPage
