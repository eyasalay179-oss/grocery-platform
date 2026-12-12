import { Link, NavLink, useSearchParams } from 'react-router-dom'
import Logo from './Logo'
import { BagIcon, PinIcon, SearchIcon } from '../ui/icons'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { homeForRole } from '../../utils/roleHome'

// Customer header (PDF page 23).
// Guest -> Log in / Sign up. Customer -> My orders, basket, avatar.
// Shop owner or admin -> one link back to their panel.
function WebHeader() {
  const { user } = useAuth()
  const { cart } = useCart()
  const cartCount = cart.item_count
  const [searchParams] = useSearchParams()
  const firstName = user?.full_name?.split(' ')[0]
  // the district chosen on the home page (it is kept in the URL)
  const district = searchParams.get('district') || 'Istanbul'

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Logo />

        <span className="hidden items-center gap-1.5 rounded-lg bg-soft px-3 py-2 text-sm font-medium sm:flex">
          <PinIcon className="h-4 w-4 text-brand" />
          {district}
        </span>

        {/* not connected yet: searching products happens inside a shop, on the shop page (FR-10) */}
        <div className="relative hidden flex-1 md:block">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            placeholder="Search shops or products"
            aria-label="Search shops or products"
            className="h-10 w-full rounded-lg border border-line pl-9 pr-3 text-sm outline-none focus:border-brand"
          />
        </div>

        <nav className="ml-auto flex items-center gap-2">
          {user && user.role !== 'customer' && (
            <Link to={homeForRole(user.role)} className="rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white hover:bg-ink/90">
              {user.role === 'admin' ? 'Admin panel' : 'Shop panel'}
            </Link>
          )}
          {user?.role === 'customer' && (
            <>
              {/* NavLink knows if we are on /orders or /orders/5, then the link gets the grey background */}
              <NavLink
                to="/orders"
                className={({ isActive }) =>
                  `hidden rounded-lg px-3 py-2 text-sm font-medium hover:bg-soft sm:block ${isActive ? 'bg-soft' : ''}`
                }
              >
                My orders
              </NavLink>
              <Link to="/checkout" className="relative rounded-lg p-2 hover:bg-soft" aria-label={`Basket, ${cartCount} items`}>
                <BagIcon />
                {cartCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-soft">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-sm font-semibold text-brand">
                  {firstName?.[0]?.toUpperCase()}
                </span>
                <span className="hidden text-sm font-medium sm:block">{firstName}</span>
              </Link>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-soft">
                Log in
              </Link>
              <Link to="/register" className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default WebHeader
