import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import ErrorState from '../../components/ui/ErrorState'
import Panel from '../../components/ui/Panel'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import { StoreIcon } from '../../components/ui/icons'
import { formatDaysAgo, formatLongDate } from '../../utils/formatDate'
import { shortName } from '../../utils/names'
import { getOrderStatus } from '../../utils/orderStatus'
import { plural } from '../../utils/plural'

// the statuses that get their own bar; rejected and cancelled share the last bar
const BAR_STATUSES = ['pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered']

// "Saturday, 12 December"
function todayLine() {
  return formatLongDate(new Date())
}

// one number box. Clicking it opens the page behind the number.
function Tile({ to, label, value, note }) {
  return (
    <Link to={to} className="block rounded-xl border border-line bg-white p-5 hover:border-gray-300">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </Link>
  )
}

// One row per status with a bar. The biggest number gets the full width,
// the others are drawn in proportion to it.
function StatusBars({ byStatus }) {
  const rows = BAR_STATUSES.map((status) => ({
    label: getOrderStatus(status).label,
    bar: getOrderStatus(status).bar,
    count: byStatus[status],
  }))
  rows.push({ label: 'Rejected / cancelled', bar: 'bg-gray-400', count: byStatus.rejected + byStatus.cancelled })

  const biggest = Math.max(1, ...rows.map((row) => row.count)) // at least 1, so we never divide by 0

  return (
    <ul className="space-y-4 p-5">
      {rows.map((row) => (
        <li key={row.label} className="flex items-center gap-4 text-sm">
          <span className="w-24 shrink-0 text-gray-600">{row.label}</span>
          <div className="h-2 flex-1 rounded-full bg-soft">
            <div className={`h-2 rounded-full ${row.bar}`} style={{ width: `${(row.count / biggest) * 100}%` }} />
          </div>
          <span className="w-8 shrink-0 text-right font-semibold">{row.count}</span>
        </li>
      ))}
    </ul>
  )
}

// Admin: overview (PDF page 18)
function AdminOverviewPage() {
  const [data, setData] = useState(null) // { stats, waiting }
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    document.title = 'Overview · Komşu'
  }, [])

  // the numbers and the waiting shops are two requests; the page waits for both
  useEffect(() => {
    let ignore = false
    Promise.all([api.get('/admin/stats'), api.get('/admin/shops', { params: { status: 'pending' } })])
      .then(([statsRes, shopsRes]) => {
        if (ignore) return
        setData({ stats: statsRes.data.stats, waiting: shopsRes.data.shops })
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

  let content = <Spinner label="Loading the numbers…" />
  if (error) {
    content = (
      <div className="mt-6">
        <ErrorState message={error} onRetry={retry} />
      </div>
    )
  } else if (data) {
    const { stats, waiting } = data
    const split = [
      plural(stats.customers, 'customer'),
      plural(stats.shop_owners, 'shop owner'),
      plural(stats.admins, 'admin'),
    ].join(' · ')

    content = (
      <>
        <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <Tile to="/admin/users" label="Users" value={stats.users.toLocaleString('en-US')} note={split} />
          <Tile
            to="/admin/shops"
            label="Active shops"
            value={stats.active_shops}
            note={`${stats.pending_shops} waiting for approval`}
          />
          <Tile to="/admin/orders" label="Orders today" value={stats.orders_today} note="across all shops" />
          <Tile to="/admin/categories" label="Categories" value={stats.categories} note="shared by all shops" />
        </div>

        {/* minmax(0, ...) lets a column get narrower than its text, so long names are cut with "…" */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
          <Panel title="Waiting for approval" linkTo="/admin/shops" linkText="Review all">
            {waiting.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted">No shops are waiting for approval.</p>
            ) : (
              <ul className="divide-y divide-line">
                {/* the five newest; "Review all" opens the full list */}
                {waiting.slice(0, 5).map((shop) => (
                  <li key={shop.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-soft text-gray-400">
                      <StoreIcon />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{shop.name}</p>
                      <p className="text-sm text-muted">
                        {shortName(shop.owner_name)} · {shop.district} · {formatDaysAgo(shop.created_at)}
                      </p>
                    </div>
                    <StatusBadge type="shop" status={shop.status} />
                  </li>
                ))}
                {waiting.length > 5 && (
                  <li className="px-5 py-3 text-sm text-muted">and {waiting.length - 5} more</li>
                )}
              </ul>
            )}
          </Panel>

          <Panel title="Orders today by status" linkTo="/admin/orders" linkText="All orders">
            <StatusBars byStatus={stats.orders_by_status} />
          </Panel>
        </div>
      </>
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-muted">{todayLine()}</p>
      <h1 className="text-[28px] font-semibold tracking-tight">Overview</h1>

      {content}
    </div>
  )
}

export default AdminOverviewPage
