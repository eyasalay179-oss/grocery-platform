import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import ButtonLink from '../../components/ui/ButtonLink'
import ErrorState from '../../components/ui/ErrorState'
import ImageFrame from '../../components/ui/ImageFrame'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { formatTimeAgo } from '../../utils/formatDate'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'
import { shortName } from '../../utils/names'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

// The coloured note on top when the shop can't take orders yet (FR-22)
function ShopBanner({ shop }) {
  if (shop.status === 'pending') {
    return (
      <p className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Your shop is waiting for approval. You can add products now; customers will see the shop and order
        after an admin approves it.
      </p>
    )
  }
  if (shop.status === 'rejected') {
    return (
      <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 px-4 py-3">
        <div className="text-sm">
          <p className="font-semibold text-danger">Your shop was not approved</p>
          {shop.rejection_reason && <p className="mt-1 text-gray-700">Reason: {shop.rejection_reason}</p>}
        </div>
        <ButtonLink to="/shop/profile" variant="outline">
          Fix and resubmit
        </ButtonLink>
      </div>
    )
  }
  if (shop.status === 'suspended') {
    return (
      <p className="mt-5 rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-700">
        Your shop was suspended by the admin, so customers can't see it. You can still finish the orders you
        already have.
      </p>
    )
  }
  return null
}

// one number box: small label, big number, small note
function Tile({ label, value, note }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </div>
  )
}

// white box with a title on the left and a link on the right
function Panel({ title, linkTo, linkText, children }) {
  return (
    <section className="rounded-xl border border-line bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link to={linkTo} className="text-sm font-semibold text-brand-dark hover:underline">
          {linkText} →
        </Link>
      </div>
      {children}
    </section>
  )
}

// Shop owner: overview (PDF page 13)
function OverviewPage() {
  const { user } = useAuth()
  const { shop } = useOutletContext() // null until the side menu has loaded it
  const [data, setData] = useState(null) // { stats, recent }
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    document.title = 'Overview · Komşu'
  }, [])

  // the numbers and the newest orders are two requests; the page waits for both
  useEffect(() => {
    let ignore = false
    Promise.all([api.get('/my-shop/stats'), api.get('/my-shop/orders')])
      .then(([statsRes, ordersRes]) => {
        if (ignore) return
        setData({ stats: statsRes.data.stats, recent: ordersRes.data.orders.slice(0, 5) })
        setError('')
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err))
      })
    return () => {
      ignore = true
    }
  }, [reloadKey])

  function retry() {
    setError('')
    setReloadKey((key) => key + 1)
  }

  let content = <Spinner label="Loading your shop's numbers…" />
  if (error) {
    content = (
      <div className="mt-6">
        <ErrorState message={error} onRetry={retry} />
      </div>
    )
  } else if (data) {
    const { stats, recent } = data
    content = (
      <>
        <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <Tile label="New orders" value={stats.new_orders} note="waiting for you" />
          <Tile label="In progress" value={stats.in_progress} note="accepted to on the way" />
          <Tile label="Delivered today" value={stats.delivered_today} note="all paid in cash" />
          <Tile label="Sales today" value={formatMoney(stats.sales_today)} note="cash collected" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          <Panel title="Recent orders" linkTo="/shop/orders" linkText="Open order board">
            {recent.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted">No orders yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {recent.map((order) => (
                  // one line on wide screens; on a phone the status and total go on a second line
                  <li key={order.id} className="px-5 py-3.5 sm:flex sm:items-center sm:gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <span className="w-14 shrink-0 font-semibold">#{order.id}</span>
                      <span className="min-w-0 truncate text-sm">
                        {shortName(order.customer_name)}{' '}
                        <span className="text-muted">· {formatTimeAgo(order.created_at)}</span>
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-4 pl-[4.5rem] sm:mt-0 sm:pl-0">
                      <StatusBadge status={order.status} />
                      <span className="w-24 text-right font-semibold">
                        {formatMoney(order.total_amount, { decimals: true })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Low stock" linkTo="/shop/products" linkText="Products">
            {stats.low_stock.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted">Nothing is running low.</p>
            ) : (
              <ul className="divide-y divide-line">
                {stats.low_stock.map((product) => (
                  <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                    <ImageFrame src={imageUrl(product.image_url)} className="h-10 w-10 shrink-0" />
                    <span className="min-w-0 flex-1 text-sm">
                      {product.name}, {product.unit}
                    </span>
                    {product.stock_quantity === 0 ? (
                      <span className="shrink-0 text-sm font-semibold text-danger">Sold out</span>
                    ) : (
                      <span className="shrink-0 text-sm font-semibold text-brand-dark">
                        {product.stock_quantity} left
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">
            {greeting()}, {user.full_name.split(' ')[0]}
          </p>
          <h1 className="text-[28px] font-semibold tracking-tight">Overview</h1>
        </div>
        <ButtonLink to="/shop/products/new">+ Add product</ButtonLink>
      </div>

      {shop && <ShopBanner shop={shop} />}

      {content}
    </div>
  )
}

export default OverviewPage
