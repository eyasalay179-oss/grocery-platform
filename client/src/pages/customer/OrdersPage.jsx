import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import GreyPage from '../../components/layout/GreyPage'
import ButtonLink from '../../components/ui/ButtonLink'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import ImageFrame from '../../components/ui/ImageFrame'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import { ChevronRightIcon } from '../../components/ui/icons'
import api, { getErrorMessage } from '../../services/api'
import { formatDay, formatTime } from '../../utils/formatDate'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'
import { isFinished } from '../../utils/orderStatus'
import { plural } from '../../utils/plural'

// one of the two tabs: the chosen one is white on the grey bar
function TabButton({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`h-11 rounded-md px-4 text-sm font-medium transition-colors ${
        selected ? 'bg-white text-ink shadow-sm' : 'text-gray-600 hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

// one order as a card; the whole card is a link to its details page
function OrderRow({ order }) {
  return (
    <Link
      to={`/orders/${order.id}`}
      className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 transition-colors hover:border-gray-300"
    >
      <ImageFrame src={imageUrl(order.shop_logo_url)} icon="store" className="h-14 w-14 shrink-0" />
      {/* on a phone the status and total go under the name, on wider screens next to it */}
      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{order.shop_name}</p>
          <p className="text-sm text-muted">
            #{order.id} · {formatDay(order.created_at)} {formatTime(order.created_at)} ·{' '}
            {plural(order.item_count, 'item')}
          </p>
        </div>
        <div className="mt-2 flex items-center gap-4 sm:mt-0 sm:gap-6">
          <StatusBadge status={order.status} />
          <span className="font-semibold">{formatMoney(order.total_amount, { decimals: true })}</span>
        </div>
      </div>
      <ChevronRightIcon className="h-5 w-5 shrink-0 text-gray-400" />
    </Link>
  )
}

// My orders (PDF page 10). Active = the shop is still working on it. Past = delivered, rejected, cancelled.
function OrdersPage() {
  // the chosen tab is kept in the URL (/orders?tab=past), so Back from an order returns to the same tab
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') === 'past' ? 'past' : 'active'
  const [orders, setOrders] = useState(null) // null = still loading
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    document.title = 'My orders · Komşu'
  }, [])

  // all my orders are loaded once; the tabs only filter this list
  useEffect(() => {
    let ignore = false
    api
      .get('/orders')
      .then((res) => {
        if (ignore) return
        setOrders(res.data.orders)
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
    setOrders(null)
    setReloadKey((key) => key + 1)
  }

  let content
  if (error) {
    content = <ErrorState message={error} onRetry={retry} />
  } else if (!orders) {
    content = <Spinner label="Loading your orders…" />
  } else {
    const shown = orders.filter((order) => isFinished(order.status) === (tab === 'past'))
    if (shown.length > 0) {
      content = (
        <ul className="space-y-3">
          {shown.map((order) => (
            <li key={order.id}>
              <OrderRow order={order} />
            </li>
          ))}
        </ul>
      )
    } else if (tab === 'active') {
      content = (
        <EmptyState
          title="No active orders"
          text="When you order from a shop you can follow it here."
          action={<ButtonLink to="/">Find a shop</ButtonLink>}
        />
      )
    } else {
      content = <EmptyState title="No past orders" text="Delivered and cancelled orders are kept here." />
    }
  }

  return (
    <GreyPage width="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] font-semibold tracking-tight">My orders</h1>
        <div className="flex rounded-lg bg-soft p-1">
          <TabButton selected={tab === 'active'} onClick={() => setSearchParams({}, { replace: true })}>
            Active
          </TabButton>
          <TabButton selected={tab === 'past'} onClick={() => setSearchParams({ tab: 'past' }, { replace: true })}>
            Past orders
          </TabButton>
        </div>
      </div>

      <div className="mt-6">{content}</div>
    </GreyPage>
  )
}

export default OrdersPage
