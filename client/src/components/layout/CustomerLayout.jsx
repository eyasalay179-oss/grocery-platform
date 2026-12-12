import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import WebHeader from './WebHeader'

// Header on top, then the page. Used by all customer and public pages.
function CustomerLayout() {
  const { pathname } = useLocation()

  // a new page starts at the top (otherwise the browser keeps the old scroll position)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen bg-white">
      <WebHeader />
      <Outlet />
    </div>
  )
}

export default CustomerLayout
