import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { useAuth } from '../../context/AuthContext'

// Shared side menu for the shop panel and the admin panel (PDF pages 24 and 25).
// On screens under 768px (md) the menu moves to the top and the links scroll sideways.
// outletContext is handed to the pages inside (they read it with useOutletContext).
function SideLayout({ panelName, homePath, links, bottomCard, outletContext }) {
  const navigate = useNavigate()
  const { logout } = useAuth()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-page md:flex">
      <aside className="flex flex-col border-b border-line bg-white p-4 md:min-h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between md:block">
          <div>
            <Logo to={homePath} />
            <p className="mt-1 text-xs text-muted">{panelName}</p>
          </div>
          <button type="button" onClick={handleLogout} className="text-sm text-muted hover:text-ink md:hidden">
            Log out
          </button>
        </div>

        <nav className="mt-4 flex gap-1 overflow-x-auto md:mt-6 md:flex-col">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === homePath} // "Overview" is only active on its own page
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  isActive ? 'bg-soft font-semibold text-ink' : 'text-gray-600 hover:bg-soft'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`h-2 w-2 rounded-sm ${isActive ? 'bg-brand' : 'bg-gray-300'}`} />
                  {link.label}
                  {link.count > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white">
                      {link.count}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto hidden pt-6 md:block">
          <div className="rounded-xl border border-line p-3">{bottomCard}</div>
          <button type="button" onClick={handleLogout} className="mt-3 px-3 text-sm text-muted hover:text-ink">
            Log out
          </button>
        </div>
      </aside>

      {/* min-w-0: the page may be narrower than a wide table inside it, so the table scrolls in its own card */}
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <Outlet context={outletContext} />
      </main>
    </div>
  )
}

export default SideLayout
