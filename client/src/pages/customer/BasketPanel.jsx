import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import ImageFrame from '../../components/ui/ImageFrame'
import { BagIcon } from '../../components/ui/icons'
import { useCart } from '../../context/CartContext'
import { getErrorMessage } from '../../services/api'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'
import { plural } from '../../utils/plural'

const money = (amount) => formatMoney(amount, { decimals: true })

// "My basket" on the shop page (PDF page 5, right column).
// shopId = the shop page we are on (the basket can still be from another shop).
function BasketPanel({ shopId, onError }) {
  const { cart, busy, removeItem } = useCart()
  const { shop, items } = cart

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-xl font-semibold">My basket</h2>
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-soft text-gray-400">
            <BagIcon className="h-7 w-7" />
          </span>
          <p className="mt-3 text-sm text-muted">Tap + on a product to add it.</p>
        </div>
      </div>
    )
  }

  // the grey minimum-order box: how much is missing, and how full the bar is
  const missing = Math.max(0, shop.min_order_amount - cart.subtotal)
  const progress = shop.min_order_amount > 0 ? Math.min(100, (cart.subtotal / shop.min_order_amount) * 100) : 100
  const checkoutText = `Checkout · ${money(cart.total)}`

  function remove(item) {
    removeItem(item.id).catch((err) => onError(getErrorMessage(err)))
  }

  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold">My basket</h2>
        <span className="text-sm text-muted">{plural(cart.item_count, 'item')}</span>
      </div>
      {shop.id !== shopId && (
        <p className="mt-1 text-sm text-muted">
          From{' '}
          <Link to={`/shops/${shop.id}`} className="font-medium text-brand-dark underline">
            {shop.name}
          </Link>
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <ImageFrame src={imageUrl(item.image_url)} className="h-10 w-10 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">
                <span className="font-semibold">{item.quantity}×</span> {item.name}
              </p>
              {/* e.g. sold out or less stock now: checkout waits until it is fixed */}
              {item.problem && (
                <p className="text-xs text-danger">
                  {item.problem}{' '}
                  <button type="button" onClick={() => remove(item)} disabled={busy} className="font-semibold underline">
                    Remove
                  </button>
                </p>
              )}
            </div>
            <span className="text-sm font-semibold">{money(item.line_total)}</span>
          </li>
        ))}
      </ul>

      {shop.min_order_amount > 0 && (
        <div className="mt-4 rounded-lg bg-page p-3">
          {missing > 0 ? (
            <p className="text-sm font-medium text-brand-dark">
              Add {money(missing)} more for the {formatMoney(shop.min_order_amount)} minimum
            </p>
          ) : (
            <p className="text-sm font-medium text-success">Minimum order reached</p>
          )}
          {/* the width changes with the subtotal, so it is an inline style (a class can't do that) */}
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div className={`h-full rounded-full ${missing > 0 ? 'bg-brand' : 'bg-success'}`} style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between text-muted">
          <dt>Subtotal</dt>
          <dd>{money(cart.subtotal)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Delivery</dt>
          <dd>{cart.delivery_fee === 0 ? 'Free' : money(cart.delivery_fee)}</dd>
        </div>
        <div className="flex items-baseline justify-between pt-1">
          <dt className="font-semibold">Total</dt>
          <dd className="text-2xl font-semibold">{money(cart.total)}</dd>
        </div>
      </dl>

      {!shop.accepting_orders && (
        <p className="mt-3 text-sm text-danger">{shop.name} is not taking orders right now.</p>
      )}

      {/* grey and disabled until the server says checkout is possible */}
      {cart.can_checkout ? (
        <ButtonLink to="/checkout" className="mt-4 w-full">
          {checkoutText}
        </ButtonLink>
      ) : (
        <Button className="mt-4 w-full" disabled>
          {checkoutText}
        </Button>
      )}
    </div>
  )
}

export default BasketPanel
