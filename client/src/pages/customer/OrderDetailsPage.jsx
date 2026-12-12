import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GreyPage from '../../components/layout/GreyPage'
import Button from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import ImageFrame from '../../components/ui/ImageFrame'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import { buttonClass } from '../../components/ui/buttonStyles'
import api, { getErrorMessage } from '../../services/api'
import { formatDay, formatTime } from '../../utils/formatDate'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'
import { isFinished } from '../../utils/orderStatus'
import OrderTimeline from './OrderTimeline'

const REFRESH_MS = 30000 // look for a new status every 30 seconds
const money = (amount) => formatMoney(amount, { decimals: true })

// "today at 14:02", "yesterday at 09:15" or "on 12 Dec 2026 at 14:02"
function placedText(value) {
  const day = formatDay(value)
  const when = day === 'Today' || day === 'Yesterday' ? day.toLowerCase() : `on ${day}`
  return `${when} at ${formatTime(value)}`
}

// Text for the red box on a rejected or cancelled order (null for every other order).
// Only the shop has to give a reason, so a cancelled order without one was cancelled by the customer.
function closedInfo(order) {
  if (order.status === 'rejected') return { title: 'The shop rejected this order', reason: order.rejection_reason }
  if (order.status !== 'cancelled') return null
  return order.rejection_reason
    ? { title: 'The shop cancelled this order', reason: order.rejection_reason }
    : { title: 'You cancelled this order', reason: null }
}

// Order details with the status timeline (PDF page 11)
function OrderDetailsPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null) // { notFound, message }
  const [reloadKey, setReloadKey] = useState(0)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  // active = the shop is still working on it (not delivered, rejected or cancelled)
  const active = Boolean(order) && !isFinished(order.status)

  useEffect(() => {
    let ignore = false
    document.title = 'Order details · Komşu' // until the order arrives (and if it never does)
    api
      .get(`/orders/${id}`)
      .then((res) => {
        if (ignore) return
        setOrder(res.data.order)
        setError(null)
        document.title = `Order #${res.data.order.id} · Komşu`
      })
      .catch((err) => {
        // 403 = somebody else's order: for this customer that is the same as "not found"
        if (!ignore) setError({ notFound: [403, 404].includes(err.response?.status), message: getErrorMessage(err) })
      })
    return () => {
      ignore = true
    }
  }, [id, reloadKey])

  // While the order is not finished, ask the server again every 30 seconds.
  // The timer stops when the page closes or the order reaches a final status.
  useEffect(() => {
    if (!active) return
    let ignore = false
    const timer = setInterval(() => {
      api
        .get(`/orders/${id}`)
        .then((res) => {
          if (!ignore) setOrder(res.data.order)
        })
        .catch(() => {}) // a missed refresh is fine, the next one tries again
    }, REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [id, active])

  async function handleCancel() {
    if (!window.confirm(`Cancel order #${order.id}? This can't be undone.`)) return
    setCancelling(true)
    setCancelError('')
    try {
      const res = await api.patch(`/orders/${order.id}/cancel`)
      setOrder(res.data.order)
    } catch (err) {
      // 409 = the shop accepted it a moment ago: say why and load the real status
      setCancelError(getErrorMessage(err))
      setReloadKey((key) => key + 1)
    } finally {
      setCancelling(false)
    }
  }

  if (!order && error) {
    return (
      <GreyPage>
        {error.notFound ? (
          <EmptyState
            title="Order not found"
            text="This order does not exist or belongs to another account."
            action={<ButtonLink to="/orders" variant="outline">My orders</ButtonLink>}
          />
        ) : (
          <ErrorState message={error.message} onRetry={() => setReloadKey((key) => key + 1)} />
        )}
      </GreyPage>
    )
  }

  if (!order) {
    return (
      <GreyPage>
        <Spinner label="Loading the order…" />
      </GreyPage>
    )
  }

  const closed = closedInfo(order)

  return (
    <GreyPage>
      <Link to="/orders" className="text-sm font-medium text-brand-dark hover:underline">
        ← My orders
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight">Order #{order.id}</h1>
          <p className="text-muted">
            Placed {placedText(order.created_at)} · {order.shop_name}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* minmax(0, 1fr) and grid-cols-1 let a column shrink, so long text can't widen the page */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <Card title="Order status">
          {closed && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="font-semibold text-danger">{closed.title}</p>
              {closed.reason && <p className="mt-1 text-sm text-gray-700">Reason: {closed.reason}</p>}
            </div>
          )}

          <OrderTimeline order={order} />

          {/* cancelling is only possible while the shop has not answered yet */}
          {active && (
            <div className="mt-6 border-t border-line pt-5">
              {order.status === 'pending' ? (
                <>
                  <Button variant="danger" onClick={handleCancel} disabled={cancelling}>
                    {cancelling ? 'Cancelling…' : 'Cancel order'}
                  </Button>
                  {cancelError && (
                    <p role="alert" className="mt-2 text-sm text-danger">
                      {cancelError}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted">You can only cancel before the shop accepts.</p>
              )}
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Items">
            <ul className="space-y-2 text-sm">
              {order.items.map((item) => (
                // min-w-0: the name may wrap; shrink-0: the amount always stays whole
                <li key={item.id} className="flex justify-between gap-3">
                  <span className="min-w-0">
                    {item.quantity} × {item.product_name}
                  </span>
                  <span className="shrink-0">{money(item.line_total)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Delivery fee</dt>
                <dd>{order.delivery_fee === 0 ? 'Free' : money(order.delivery_fee)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <dt>Total · cash</dt>
                <dd>{money(order.total_amount)}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Delivery">
            <p className="break-words">{order.delivery_address}</p>
            <p className="mt-1 break-words text-sm text-muted">
              {order.contact_phone}
              {order.note && ` · "${order.note}"`}
            </p>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <ImageFrame src={imageUrl(order.shop_logo_url)} icon="store" className="h-11 w-11 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{order.shop_name}</p>
                <p className="text-sm text-muted">{order.shop_phone}</p>
              </div>
              {/* tel: opens the phone app; a phone number in a link can't have spaces */}
              <a href={`tel:${order.shop_phone.replace(/\s/g, '')}`} className={buttonClass('outline')}>
                Call
              </a>
            </div>
          </Card>
        </div>
      </div>
    </GreyPage>
  )
}

export default OrderDetailsPage
