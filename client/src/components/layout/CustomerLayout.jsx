import { Outlet } from 'react-router-dom'
import WebHeader from './WebHeader'

// Header on top, then the page. Used by all customer and public pages.
function CustomerLayout() {
  return (
    <div className="min-h-screen bg-white">
      <WebHeader />
      <Outlet />
    </div>
  )
}

export default CustomerLayout
