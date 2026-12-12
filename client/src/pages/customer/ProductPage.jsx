import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import ImageFrame from '../../components/ui/ImageFrame'
import ProductCard from '../../components/ui/ProductCard'
import QuantityStepper from '../../components/ui/QuantityStepper'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import Toast from '../../components/ui/Toast'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import useAddToBasket from '../../hooks/useAddToBasket'
import useToast from '../../hooks/useToast'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'

// green "In stock · 12 left", orange "Only 2 left", grey "Sold out"
function StockPill({ stock }) {
  if (stock === 0) {
    return <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-700">Sold out</span>
  }
  if (stock <= 3) {
    return <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-brand-dark">Only {stock} left</span>
  }
  return <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-success">In stock · {stock} left</span>
}

// one line of the 2×2 details list
function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

// Product details (PDF page 6)
function ProductPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { cart, busy } = useCart()
  const [product, setProduct] = useState(null)
  const [more, setMore] = useState([])
  const [error, setError] = useState(null) // { notFound, message }
  const [quantity, setQuantity] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [toast, setToast] = useToast()
  const addToBasket = useAddToBasket(setToast)

  // runs again when we open another product from "More from ..."
  useEffect(() => {
    let ignore = false
    document.title = 'Product · Komşu' // until the product's name arrives (and if it never does)
    api
      .get(`/products/${id}`)
      .then((res) => {
        if (ignore) return
        const found = res.data.product
        setProduct(found)
        setError(null)
        setQuantity(1)
        document.title = `${found.name} · Komşu`

        // "More from <shop>": 4 other products of the same shop.
        // It is only extra, so if it fails we just leave it out.
        api
          .get(`/shops/${found.shop_id}/products`)
          .then((moreRes) => {
            if (!ignore) setMore(moreRes.data.products.filter((p) => p.id !== found.id).slice(0, 4))
          })
          .catch(() => {})
      })
      .catch((err) => {
        if (!ignore) setError({ notFound: err.response?.status === 404, message: getErrorMessage(err) })
      })
    return () => {
      ignore = true
    }
  }, [id, reloadKey])

  function retry() {
    setError(null)
    setReloadKey((key) => key + 1)
  }

  async function handleAdd() {
    const added = await addToBasket(product, quantity)
    if (added) {
      setToast(`Added ${quantity} × ${product.name} to your basket`)
      setQuantity(1)
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        {error.notFound ? (
          <EmptyState
            title="Product not found"
            text="This product is not for sale on Komşu right now."
            action={<ButtonLink to="/" variant="outline">See all shops</ButtonLink>}
          />
        ) : (
          <ErrorState message={error.message} onRetry={retry} />
        )}
      </div>
    )
  }

  if (!product) return <Spinner label="Loading product…" />

  const canBuy = !user || user.role === 'customer' // shop owners and admins only look
  const inBasket = cart.items.find((line) => line.product_id === product.id)?.quantity || 0
  const canAddMore = product.stock_quantity - inBasket // the basket can never hold more than the stock
  const canAdd = product.shop_is_open && canAddMore > 0

  let buttonText = `Add to basket · ${formatMoney(product.price * quantity, { decimals: true })}`
  if (product.stock_quantity === 0) buttonText = 'Sold out'
  else if (!product.shop_is_open) buttonText = 'Shop is closed'
  else if (canAddMore <= 0) buttonText = 'All in your basket'

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <li>
            <Link to="/" className="hover:text-ink">Shops</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={`/shops/${product.shop_id}`} className="hover:text-ink">{product.shop_name}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={`/shops/${product.shop_id}?category=${product.category_id}`} className="hover:text-ink">
              {product.category_name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <ImageFrame src={imageUrl(product.image_url)} alt={product.name} className="aspect-[4/3] w-full" />

        <div>
          <p className="text-sm text-muted">
            {product.category_name} · {product.shop_name}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-lg text-muted">{product.unit}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-4xl font-semibold tracking-tight">{formatMoney(product.price, { decimals: true })}</span>
            <StockPill stock={product.stock_quantity} />
          </div>

          {canBuy && (
            <div className="mt-6 flex gap-3">
              <QuantityStepper
                value={quantity}
                max={canAddMore}
                onChange={setQuantity}
                disabled={!canAdd || busy}
              />
              <Button className="flex-1" onClick={handleAdd} disabled={!canAdd || busy}>
                {buttonText}
              </Button>
            </div>
          )}
          {inBasket > 0 && (
            <p className="mt-3 text-sm text-muted">
              {inBasket} in your basket ·{' '}
              <Link to={`/shops/${product.shop_id}`} className="font-medium text-brand-dark underline">
                View basket
              </Link>
            </p>
          )}
          {!product.shop_is_open && (
            <p className="mt-3 text-sm text-muted">{product.shop_name} is closed right now, so this can't be ordered yet.</p>
          )}

          {product.description && (
            <section className="mt-6 border-t border-line pt-6">
              <h2 className="font-semibold">About this product</h2>
              <p className="mt-2 text-muted">{product.description}</p>
            </section>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6">
            <Detail label="Unit" value={product.unit} />
            <Detail label="Category" value={product.category_name} />
            <Detail label="Delivered by" value={product.shop_name} />
            <Detail label="Payment" value="Cash on delivery" />
          </dl>
        </div>
      </div>

      {more.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-semibold tracking-tight">More from {product.shop_name}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {more.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Toast message={toast} />
    </div>
  )
}

export default ProductPage
