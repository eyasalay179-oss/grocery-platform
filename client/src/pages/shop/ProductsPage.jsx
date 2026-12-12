import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import Switch from '../../components/ui/Switch'
import ImageFrame from '../../components/ui/ImageFrame'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Toast from '../../components/ui/Toast'
import { SearchIcon } from '../../components/ui/icons'
import { fieldClass, fieldBorder } from '../../components/ui/fieldStyles'
import useToast from '../../hooks/useToast'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'

// Shop owner: products table (PDF page 15)
function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [savingId, setSavingId] = useState(null) // the product whose switch is being saved
  const [actionError, setActionError] = useState('')
  const [toast, showToast] = useToast()

  useEffect(() => {
    document.title = 'Products · Komşu'
  }, [])

  useEffect(() => {
    api
      .get('/my-shop/products')
      .then((res) => setProducts(res.data.products))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [reloadKey])

  function retry() {
    setError('')
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  // the tabs: only the categories this shop uses, in the order they first appear
  const categories = []
  for (const product of products) {
    if (!categories.some((c) => c.id === product.category_id)) {
      categories.push({ id: product.category_id, name: product.category_name })
    }
  }
  // if the chosen category has no products any more, show "All"
  const activeCategory = categories.some((c) => c.id === categoryId) ? categoryId : 'all'

  const term = search.trim().toLocaleLowerCase('tr')
  const shownProducts = products.filter(
    (p) =>
      (activeCategory === 'all' || p.category_id === activeCategory) &&
      p.name.toLocaleLowerCase('tr').includes(term)
  )
  const visibleCount = products.filter((p) => p.is_available).length

  // the "Available" switch saves right away
  async function toggleAvailable(product) {
    setSavingId(product.id)
    setActionError('')
    try {
      const res = await api.patch(`/my-shop/products/${product.id}/availability`, {
        isAvailable: !product.is_available,
      })
      const updated = res.data.product
      setProducts((list) => list.map((p) => (p.id === updated.id ? updated : p)))
      showToast(updated.is_available ? `${updated.name} is visible to customers` : `${updated.name} is hidden from customers`)
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setSavingId(null)
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete ${product.name}? Past orders keep their own copy of it.`)) return
    setActionError('')
    try {
      await api.delete(`/my-shop/products/${product.id}`)
      setProducts((list) => list.filter((p) => p.id !== product.id))
      showToast(`${product.name} deleted`)
    } catch (err) {
      setActionError(getErrorMessage(err))
    }
  }

  let content
  if (loading) {
    content = <Spinner label="Loading products…" />
  } else if (error) {
    content = <ErrorState message={error} onRetry={retry} />
  } else if (products.length === 0) {
    content = <EmptyState title="No products yet" text="Add your first product so customers can order it." />
  } else {
    content = (
      <>
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`h-11 pl-10 ${fieldClass} ${fieldBorder()}`}
            />
          </div>
          <div className="flex gap-1 overflow-x-auto rounded-lg bg-soft p-1">
            {[{ id: 'all', name: 'All' }, ...categories].map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={activeCategory === c.id}
                onClick={() => setCategoryId(c.id)}
                className={`h-9 shrink-0 whitespace-nowrap rounded-md px-4 text-sm ${
                  activeCategory === c.id ? 'bg-white font-semibold text-ink shadow-sm' : 'text-gray-600 hover:text-ink'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {shownProducts.length === 0 ? (
          <p className="mt-4 rounded-xl border border-line bg-white px-5 py-8 text-center text-muted">
            No products match your search.
          </p>
        ) : (
          // on phones the table scrolls sideways inside its card
          <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                  <th scope="col" className="px-5 py-3 font-medium">Product</th>
                  <th scope="col" className="px-5 py-3 font-medium">Category</th>
                  <th scope="col" className="px-5 py-3 font-medium">Price</th>
                  <th scope="col" className="px-5 py-3 font-medium">Stock</th>
                  <th scope="col" className="px-5 py-3 font-medium">Available</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shownProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <ImageFrame src={imageUrl(product.image_url)} className="h-12 w-12 shrink-0" />
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-muted">{product.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-600">{product.category_name}</td>
                    <td className="px-5 py-3">{formatMoney(product.price, { decimals: true })}</td>
                    <td className="px-5 py-3">
                      <Stock quantity={product.stock_quantity} />
                    </td>
                    <td className="px-5 py-3">
                      <Switch
                        checked={product.is_available}
                        disabled={savingId === product.id}
                        label={`Show ${product.name} to customers`}
                        onChange={() => toggleAvailable(product)}
                      />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <ButtonLink to={`/shop/products/${product.id}/edit`} variant="outline">
                          Edit
                        </ButtonLink>
                        <Button variant="danger" onClick={() => handleDelete(product)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-3 text-sm text-muted">
          Deleting a product does not change past orders: they keep the name and price from when they were placed.
        </p>
      </>
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight">Products</h1>
          {!loading && !error && (
            <p className="mt-1 text-muted">
              {products.length === 1 ? '1 product' : `${products.length} products`} · {visibleCount} visible to
              customers
            </p>
          )}
        </div>
        <ButtonLink to="/shop/products/new">+ Add product</ButtonLink>
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {actionError}
        </p>
      )}

      <div className="mt-6">{content}</div>

      <Toast message={toast} />
    </div>
  )
}

// stock with a warning colour: 0 = out of stock (red), 1 to 3 = low (orange)
function Stock({ quantity }) {
  if (quantity === 0) return <span className="font-medium text-danger">Out of stock</span>
  if (quantity <= 3) return <span className="font-medium text-brand-dark">{quantity} · low</span>
  return <span>{quantity}</span>
}

export default ProductsPage
