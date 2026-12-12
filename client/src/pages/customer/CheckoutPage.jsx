import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import GreyPage from '../../components/layout/GreyPage'
import Button from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import ImageFrame from '../../components/ui/ImageFrame'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import Textarea from '../../components/ui/Textarea'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import api, { getErrorMessage } from '../../services/api'
import { formatMoney } from '../../utils/formatMoney'
import OrderPlaced from './OrderPlaced'

const money = (amount) => formatMoney(amount, { decimals: true })

// Why "Place order" is switched off. The server decides can_checkout, here we only explain it.
function blockedReason(cart) {
  const { shop } = cart
  if (!shop.accepting_orders) return `${shop.name} is not taking orders right now.`
  if (cart.items.some((item) => item.problem)) return 'Go back to the shop and fix the items marked in red.'
  return `Add ${money(shop.min_order_amount - cart.subtotal)} more to reach the ${formatMoney(shop.min_order_amount)} minimum.`
}

// Checkout (PDF page 7). After a successful order the page turns into the confirmation.
function CheckoutPage() {
  const { user } = useAuth()
  const { cart, reloadCart } = useCart()
  const [loadState, setLoadState] = useState({ loading: true, error: '' })
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState({ deliveryAddress: '', contactPhone: user.phone || '', note: '' })
  const [errors, setErrors] = useState({})
  const [problem, setProblem] = useState('')
  const [placing, setPlacing] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)

  useEffect(() => {
    document.title = 'Checkout · Komşu'
  }, [])

  // fresh prices and stock every time the page opens
  useEffect(() => {
    let ignore = false
    reloadCart()
      .then(() => {
        if (!ignore) setLoadState({ loading: false, error: '' })
      })
      .catch((err) => {
        if (!ignore) setLoadState({ loading: false, error: getErrorMessage(err) })
      })
    return () => {
      ignore = true
    }
  }, [reloadCart, reloadKey])

  function retry() {
    setLoadState({ loading: true, error: '' })
    setReloadKey((key) => key + 1)
  }

  // one handler for every field: the input's "name" says which value to change
  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined })) // hide the old error while typing
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setProblem('')
    setPlacing(true)
    try {
      // we only send the delivery details. The server reads the basket and the prices itself.
      const res = await api.post('/orders', form)
      setPlacedOrder(res.data.order)
      window.scrollTo(0, 0)
      reloadCart().catch(() => {}) // the basket is empty now, so the header badge goes back to 0
    } catch (err) {
      // 400 = a field, the minimum or a closed shop. 409 = something ran out. The form stays.
      setErrors(err.response?.data?.errors || {})
      setProblem(getErrorMessage(err))
      reloadCart().catch(() => {}) // show what changed in the summary
    } finally {
      setPlacing(false)
    }
  }

  if (placedOrder) {
    return (
      <GreyPage>
        <OrderPlaced order={placedOrder} />
      </GreyPage>
    )
  }

  if (loadState.loading) {
    return (
      <GreyPage>
        <Spinner label="Loading your basket…" />
      </GreyPage>
    )
  }

  if (loadState.error) {
    return (
      <GreyPage>
        <ErrorState message={loadState.error} onRetry={retry} />
      </GreyPage>
    )
  }

  const { shop, items } = cart

  if (items.length === 0) {
    return (
      <GreyPage>
        <EmptyState
          title="Your basket is empty"
          text="Add products from a shop, then come back to check out."
          action={<ButtonLink to="/">Browse shops</ButtonLink>}
        />
      </GreyPage>
    )
  }

  return (
    <GreyPage>
      <Link to={`/shops/${shop.id}`} className="text-sm font-medium text-brand-dark hover:underline">
        ← Back to {shop.name}
      </Link>
      <h1 className="mt-2 text-[28px] font-semibold tracking-tight">Checkout</h1>

      {/* minmax(0, 1fr) and grid-cols-1 let a column shrink, so long product names can't widen the page */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
      >
        <div className="space-y-6">
          <Card title="1. Delivery details">
            <Textarea
              label="Delivery address"
              name="deliveryAddress"
              rows={2}
              maxLength={255}
              placeholder="Street, building, flat, district"
              autoComplete="street-address"
              value={form.deliveryAddress}
              onChange={handleChange}
              error={errors.deliveryAddress}
            />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Phone"
                name="contactPhone"
                type="tel"
                maxLength={20}
                placeholder="05XX XXX XX XX"
                autoComplete="tel"
                value={form.contactPhone}
                onChange={handleChange}
                error={errors.contactPhone}
              />
              <Input
                label="Note for the shop (optional)"
                name="note"
                maxLength={255}
                placeholder="e.g. Ring twice"
                value={form.note}
                onChange={handleChange}
                error={errors.note}
              />
            </div>
          </Card>

          {/* nothing from this card is sent: the server always saves cash on delivery */}
          <Card title="2. Payment">
            <fieldset className="space-y-3">
              <legend className="sr-only">Payment method</legend>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-brand bg-brand-soft p-4">
                <input type="radio" name="payment" defaultChecked className="h-4 w-4 accent-brand" />
                <span>
                  <span className="block font-semibold">Cash on delivery</span>
                  <span className="block text-sm text-muted">Pay the shop when the order arrives</span>
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-lg border border-line p-4 text-muted">
                <input type="radio" name="payment" disabled className="h-4 w-4" />
                <span>
                  <span className="block font-semibold">Card payment</span>
                  <span className="block text-sm">Coming soon</span>
                </span>
              </label>
            </fieldset>
          </Card>
        </div>

        <Card className="lg:sticky lg:top-4">
          {/* what the server said when the order could not be placed */}
          {problem && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">
              {problem}
            </p>
          )}

          <div className="flex items-center gap-3 border-b border-line pb-4">
            <ImageFrame icon="store" className="h-11 w-11 shrink-0" />
            <div>
              <p className="font-semibold">{shop.name}</p>
              <p className="text-sm text-muted">Delivers itself · cash only</p>
            </div>
          </div>

          <ul className="space-y-2 border-b border-line py-4 text-sm">
            {items.map((item) => (
              <li key={item.id}>
                {/* min-w-0: the name may wrap; shrink-0: the amount always stays whole */}
                <div className="flex justify-between gap-3">
                  <span className="min-w-0">
                    {item.quantity} × {item.name}, {item.unit}
                  </span>
                  <span className="shrink-0">{money(item.line_total)}</span>
                </div>
                {item.problem && <p className="text-xs text-danger">{item.problem}</p>}
              </li>
            ))}
          </ul>

          <dl className="space-y-1 pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <dt>Subtotal</dt>
              <dd>{money(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>Delivery fee</dt>
              <dd>{cart.delivery_fee === 0 ? 'Free' : money(cart.delivery_fee)}</dd>
            </div>
            <div className="flex items-baseline justify-between pt-1 text-lg font-semibold">
              <dt>Total</dt>
              <dd>{money(cart.total)}</dd>
            </div>
          </dl>

          {!cart.can_checkout && <p className="mt-3 text-sm text-danger">{blockedReason(cart)}</p>}

          <Button type="submit" className="mt-4 w-full" disabled={placing || !cart.can_checkout}>
            {placing ? 'Placing order…' : 'Place order'}
          </Button>
          <p className="mt-3 text-xs text-muted">
            Prices and stock are checked again when you place the order. If something ran out, we will tell you
            before anything is saved.
          </p>
        </Card>
      </form>
    </GreyPage>
  )
}

export default CheckoutPage
