import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import Chip from '../../components/ui/Chip'
import ImageFrame from '../../components/ui/ImageFrame'
import ProductCard from '../../components/ui/ProductCard'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import Toast from '../../components/ui/Toast'
import { SearchIcon } from '../../components/ui/icons'
import BasketPanel from './BasketPanel'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import useAddToBasket from '../../hooks/useAddToBasket'
import useToast from '../../hooks/useToast'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'

// small white box in the banner: Delivery / Minimum / Payment
function InfoBox({ label, value }) {
  return (
    <div className="rounded-xl bg-white px-4 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-lg font-semibold">{value}</dd>
    </div>
  )
}

// Shop page (PDF page 5).
// The chosen category tab is kept in the URL (?category=2), so the product page can link to it.
function ShopPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { cart, busy, updateItem, removeItem, reloadCart } = useCart()
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryId = searchParams.get('category') || ''

  const [shop, setShop] = useState(null)
  const [categories, setCategories] = useState([])
  const [shopError, setShopError] = useState(null) // { notFound, message }
  const [searchText, setSearchText] = useState('') // what is typed in the box
  const [search, setSearch] = useState('') // what we really search for (see the timer below)
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [toast, setToast] = useToast()
  const addToBasket = useAddToBasket(setToast)

  // the shop and the categories for its tabs
  useEffect(() => {
    let ignore = false
    document.title = 'Shop · Komşu' // until the shop's name arrives (and if it never does)
    api
      .get(`/shops/${id}`)
      .then((res) => {
        if (ignore) return
        setShop(res.data.shop)
        setCategories(res.data.categories)
        setShopError(null)
        document.title = `${res.data.shop.name} · Komşu`
      })
      .catch((err) => {
        if (!ignore) setShopError({ notFound: err.response?.status === 404, message: getErrorMessage(err) })
      })
    return () => {
      ignore = true
    }
  }, [id, reloadKey])

  // fresh prices and stock in the basket panel every time a shop page opens
  useEffect(() => {
    reloadCart().catch(() => {})
  }, [reloadCart])

  // search 0.3 s after the user stops typing, not once for every letter
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 300)
    return () => clearTimeout(timer) // a new letter cancels the old timer
  }, [searchText])

  // the products, again whenever the search or the tab changes
  useEffect(() => {
    let ignore = false // an answer for an older search is dropped
    api
      .get(`/shops/${id}/products`, {
        params: { search: search || undefined, categoryId: categoryId || undefined },
      })
      .then((res) => {
        if (ignore) return
        setProducts(res.data.products)
        setProductsError('')
      })
      .catch((err) => {
        if (!ignore) setProductsError(getErrorMessage(err))
      })
      .finally(() => {
        if (!ignore) setProductsLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [id, search, categoryId, reloadKey])

  function retry() {
    setShopError(null)
    setProductsError('')
    setProductsLoading(true)
    setReloadKey((key) => key + 1)
  }

  // replace: switching tabs should not fill up the Back button history
  function chooseCategory(value) {
    setSearchParams(value ? { category: value } : {}, { replace: true })
  }

  function clearFilters() {
    setSearchText('')
    setSearch('')
    chooseCategory('')
  }

  // − down to 0 takes the product out of the basket
  function changeQuantity(line, quantity) {
    const request = quantity === 0 ? removeItem(line.id) : updateItem(line.id, quantity)
    request.catch((err) => setToast(getErrorMessage(err)))
  }

  if (shopError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        {shopError.notFound ? (
          <EmptyState
            title="Shop not found"
            text="This shop does not exist or is not on Komşu right now."
            action={<ButtonLink to="/" variant="outline">See all shops</ButtonLink>}
          />
        ) : (
          <ErrorState message={shopError.message} onRetry={retry} />
        )}
      </div>
    )
  }

  if (!shop) return <Spinner label="Loading shop…" />

  // shop owners and admins can look, but only customers (or guests who log in) can order
  const canBuy = !user || user.role === 'customer'
  // which products are in the basket, and how many: product id -> basket line
  const lineByProduct = new Map(cart.items.map((line) => [line.product_id, line]))

  function renderProducts() {
    if (productsLoading) return <Spinner label="Loading products…" />
    if (productsError) return <ErrorState message={productsError} onRetry={retry} />
    if (products.length === 0) {
      if (search || categoryId) {
        return (
          <EmptyState
            title="No products found"
            text={search ? `Nothing matches "${search}" here.` : 'No products in this category.'}
            action={<Button variant="outline" onClick={clearFilters}>Show all products</Button>}
          />
        )
      }
      return <EmptyState title="No products yet" text="This shop has not added any products." />
    }
    return (
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {products.map((product) => {
          const line = lineByProduct.get(product.id)
          return (
            <li key={product.id}>
              <ProductCard
                product={product}
                quantity={line ? line.quantity : 0}
                onAdd={canBuy ? addToBasket : undefined}
                onChangeQuantity={(quantity) => changeQuantity(line, quantity)}
                canAdd={shop.is_open}
                busy={busy}
              />
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <section className="flex flex-col gap-5 rounded-2xl bg-brand-soft p-5 sm:p-8 md:flex-row md:items-center">
        <ImageFrame src={imageUrl(shop.logo_url)} icon="store" bg="bg-white" className="h-24 w-24 shrink-0" />
        <div className="min-w-0 flex-1">
          {shop.is_open ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Open now
            </span>
          ) : (
            <span className="inline-flex rounded-full bg-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-700">
              Closed
            </span>
          )}
          <h1 className="mt-2 text-[28px] font-semibold tracking-tight">{shop.name}</h1>
          <p className="text-muted">
            {shop.district}, {shop.address}
          </p>
          {shop.description && <p className="mt-1 text-sm text-muted">{shop.description}</p>}
        </div>
        <dl className="grid grid-cols-3 gap-3">
          <InfoBox label="Delivery" value={shop.delivery_fee === 0 ? 'Free' : formatMoney(shop.delivery_fee)} />
          <InfoBox label="Minimum" value={formatMoney(shop.min_order_amount)} />
          <InfoBox label="Payment" value="Cash" />
        </dl>
      </section>

      {!shop.is_open && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          This shop is closed right now. You can look around, but ordering is paused until it opens again.
        </p>
      )}

      {/* minmax(0, 1fr) and grid-cols-1 let a column shrink, so long product names can't widen the page */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              maxLength={100}
              placeholder="Search milk, bread, apples…"
              aria-label={`Search products in ${shop.name}`}
              className="h-12 w-full rounded-xl bg-soft pl-12 pr-4 outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>

          {categories.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Chip active={!categoryId} onClick={() => chooseCategory('')}>
                All
              </Chip>
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  active={categoryId === String(category.id)}
                  onClick={() => chooseCategory(String(category.id))}
                >
                  {category.name}
                </Chip>
              ))}
            </div>
          )}

          <div className="mt-5">{renderProducts()}</div>
        </div>

        {/* on phones the basket comes after the products, on big screens it sticks on the right */}
        {canBuy && (
          <aside>
            <div className="lg:sticky lg:top-4">
              <BasketPanel shopId={shop.id} onError={setToast} />
            </div>
          </aside>
        )}
      </div>

      <Toast message={toast} />
    </div>
  )
}

export default ShopPage
