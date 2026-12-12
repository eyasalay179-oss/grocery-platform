import { useEffect } from 'react'
import ButtonLink from '../../components/ui/ButtonLink'
import { CheckIcon } from '../../components/ui/icons'
import { formatMoney } from '../../utils/formatMoney'

// Shown instead of the checkout form after the server saved the order.
// order = the answer of POST /api/orders: { id, total_amount, shop_name, ... }
function OrderPlaced({ order }) {
  useEffect(() => {
    document.title = `Order #${order.id} placed · Komşu`
  }, [order.id])

  return (
    <div role="status" className="mx-auto mt-6 max-w-lg rounded-xl border border-line bg-white px-6 py-10 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-success">
        <CheckIcon className="h-8 w-8" />
      </span>
      <h1 className="mt-5 text-[28px] font-semibold tracking-tight">Order #{order.id} placed</h1>
      <p className="mt-2 text-muted">
        You can cancel it until {order.shop_name} accepts it. Have{' '}
        <span className="font-semibold text-ink">{formatMoney(order.total_amount, { decimals: true })}</span> in cash
        ready when it arrives.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <ButtonLink to={`/orders/${order.id}`}>Track order</ButtonLink>
        <ButtonLink to="/" variant="outline">
          Back to shops
        </ButtonLink>
      </div>
    </div>
  )
}

export default OrderPlaced
