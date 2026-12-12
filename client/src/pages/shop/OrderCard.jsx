import { useState } from 'react'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import Textarea from '../../components/ui/Textarea'
import { formatTimeAgo } from '../../utils/formatDate'
import { formatMoney } from '../../utils/formatMoney'
import { shortName } from '../../utils/names'
import { plural } from '../../utils/plural'

// the one dark button that moves an order to its next step
const NEXT_STEP = {
  accepted: { status: 'preparing', label: 'Start preparing →' },
  preparing: { status: 'out_for_delivery', label: 'Send out →' },
  out_for_delivery: { status: 'delivered', label: 'Mark delivered →' },
}

// One order on the shop's board (PDF page 14).
// onChange(status, reason) asks the page to save the new status; busy = that request is on its way.
function OrderCard({ order, busy, onChange }) {
  // null = normal card. 'rejected' or 'cancelled' = the reason field is open for that action.
  const [closing, setClosing] = useState(null)
  const [reason, setReason] = useState('')

  const next = NEXT_STEP[order.status]
  // section 9: the shop may cancel after accepting, or when the delivery failed
  const canCancel = order.status === 'accepted' || order.status === 'out_for_delivery'

  function openReason(status) {
    setReason('')
    setClosing(status)
  }

  return (
    <article className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">#{order.id}</h3>
        <StatusBadge status={order.status} />
      </div>

      <p className="mt-2 text-sm">
        <span className="font-semibold">{shortName(order.customer_name)}</span> · {plural(order.item_count, 'item')}
      </p>
      <p className="truncate text-sm text-muted">{order.delivery_address}</p>

      {/* closed by default, so the card stays short; the shop opens it to pack and deliver the order */}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-medium text-brand-dark">Items and contact</summary>
        <ul className="mt-2 space-y-1">
          {order.items.map((item) => (
            <li key={item.id}>
              <span className="font-semibold">{item.quantity} ×</span> {item.product_name}
            </li>
          ))}
        </ul>
        <p className="mt-2 break-words text-muted">{order.delivery_address}</p>
        <p className="text-muted">
          Phone:{' '}
          <a href={`tel:${order.contact_phone.replace(/\s/g, '')}`} className="underline">
            {order.contact_phone}
          </a>
        </p>
        {order.note && <p className="break-words text-muted">Note: "{order.note}"</p>}
      </details>

      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="text-sm text-muted">{formatTimeAgo(order.created_at)}</span>
        <span className="text-xl font-semibold">{formatMoney(order.total_amount)}</span>
      </div>

      {closing ? (
        <div className="mt-3">
          <Textarea
            label="Reason (the customer will see it)"
            rows={2}
            maxLength={255}
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="mt-2 flex flex-col gap-2">
            {/* stays grey until a reason is typed, because the server refuses an empty one */}
            <Button
              variant="danger"
              disabled={busy || !reason.trim()}
              onClick={() => onChange(closing, reason.trim())}
            >
              {closing === 'rejected' ? 'Reject order' : 'Cancel order'}
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => setClosing(null)}>
              Back
            </Button>
          </div>
        </div>
      ) : (
        <>
          {order.status === 'pending' && (
            <div className="mt-3 flex gap-2">
              <Button className="flex-1" disabled={busy} onClick={() => onChange('accepted')}>
                Accept
              </Button>
              <Button variant="danger" className="flex-1" disabled={busy} onClick={() => openReason('rejected')}>
                Reject
              </Button>
            </div>
          )}
          {next && (
            <Button variant="secondary" className="mt-3 w-full" disabled={busy} onClick={() => onChange(next.status)}>
              {next.label}
            </Button>
          )}
          {canCancel && (
            <button
              type="button"
              disabled={busy}
              onClick={() => openReason('cancelled')}
              className="mt-1 h-11 w-full rounded-lg text-sm font-medium text-danger hover:bg-red-50"
            >
              Cancel order
            </button>
          )}
        </>
      )}
    </article>
  )
}

export default OrderCard
