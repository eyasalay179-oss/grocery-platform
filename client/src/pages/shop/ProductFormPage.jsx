import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Textarea from '../../components/ui/Textarea'
import PhotoPicker from '../../components/ui/PhotoPicker'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import { imageUrl } from '../../utils/imageUrl'

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  unit: '',
  description: '',
  price: '',
  stockQuantity: '',
  isAvailable: true,
}

// Shop owner: add a product (/shop/products/new) or edit one (/shop/products/:id/edit). PDF page 16.
function ProductFormPage() {
  const { id } = useParams() // no id = a new product
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [savedImage, setSavedImage] = useState(null) // the photo already on the server
  const [photo, setPhoto] = useState(null) // a new photo: { file, preview }
  const [removeImage, setRemoveImage] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    document.title = `${isEdit ? 'Edit product' : 'Add product'} · Komşu`
  }, [isEdit])

  // categories for the dropdown, and the product itself when editing
  useEffect(() => {
    const requests = [api.get('/categories')]
    if (isEdit) requests.push(api.get(`/my-shop/products/${id}`))

    Promise.all(requests)
      .then(([categoryRes, productRes]) => {
        setCategories(categoryRes.data.categories)
        if (productRes) {
          const p = productRes.data.product
          setForm({
            name: p.name,
            categoryId: String(p.category_id),
            unit: p.unit,
            description: p.description || '',
            price: String(p.price),
            stockQuantity: String(p.stock_quantity),
            isAvailable: p.is_available,
          })
          setSavedImage(p.image_url)
        }
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id, isEdit, reloadKey])

  // free the preview's memory when the photo changes or the page closes
  useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo.preview)
  }, [photo])

  function retry() {
    setLoadError('')
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  // update one field and hide its old error
  function change(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function handleSelectPhoto(file) {
    // a local link to the file, so we can show it before it is uploaded
    setPhoto({ file, preview: URL.createObjectURL(file) })
    setRemoveImage(false)
  }

  function handleRemovePhoto() {
    setPhoto(null)
    setRemoveImage(Boolean(savedImage)) // when we save, the server deletes the old photo too
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    setFormError('')

    // FormData (multipart/form-data) can carry the photo file together with the text fields
    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => data.append(key, value))
    if (photo) data.append('image', photo.file)
    if (removeImage) data.append('removeImage', 'true')

    try {
      if (isEdit) await api.put(`/my-shop/products/${id}`, data)
      else await api.post('/my-shop/products', data)
      navigate('/shop/products')
    } catch (err) {
      setErrors(err.response?.data?.errors || {})
      setFormError(getErrorMessage(err))
      setSaving(false)
    }
  }

  if (loading) return <Spinner label="Loading…" />
  if (loadError) {
    return (
      <div className="mx-auto max-w-5xl">
        <ErrorState message={loadError} onRetry={retry} />
      </div>
    )
  }

  // what the photo box shows: the new photo, else the saved one (unless the owner removed it)
  let shownImage = null
  if (photo) shownImage = photo.preview
  else if (!removeImage) shownImage = imageUrl(savedImage)

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/shop/products" className="text-sm font-medium text-brand-dark hover:underline">
        ← Products
      </Link>
      <h1 className="mt-2 text-[28px] font-semibold tracking-tight">{isEdit ? 'Edit product' : 'Add product'}</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]"
      >
        <div className="space-y-6">
          <Card title="Basic info">
            <Input
              label="Product name *"
              placeholder="e.g. White cheese"
              maxLength={100}
              value={form.name}
              onChange={(e) => change('name', e.target.value)}
              error={errors.name}
            />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Select
                label="Category *"
                value={form.categoryId}
                onChange={(e) => change('categoryId', e.target.value)}
                error={errors.categoryId}
              >
                <option value="">Choose a category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Input
                label="Unit *"
                placeholder="e.g. 500 g, 1 L, 1 piece"
                maxLength={20}
                value={form.unit}
                onChange={(e) => change('unit', e.target.value)}
                error={errors.unit}
              />
            </div>
            <Textarea
              className="mt-4"
              label="Description"
              placeholder="What should customers know?"
              maxLength={1000}
              value={form.description}
              onChange={(e) => change('description', e.target.value)}
              error={errors.description}
            />
          </Card>

          <Card title="Price and stock">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Price (₺) *"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => change('price', e.target.value)}
                error={errors.price}
              />
              <Input
                label="Stock quantity *"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={form.stockQuantity}
                onChange={(e) => change('stockQuantity', e.target.value)}
                error={errors.stockQuantity}
              />
            </div>
            <label className="mt-5 flex items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 accent-brand"
                checked={form.isAvailable}
                onChange={(e) => change('isAvailable', e.target.checked)}
              />
              Show this product to customers
            </label>
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-8">
          <Card title="Photo">
            <PhotoPicker
              imageSrc={shownImage}
              onSelect={handleSelectPhoto}
              onRemove={handleRemovePhoto}
              error={errors.image}
            />
          </Card>

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <ButtonLink to="/shop/products" variant="outline">
              Cancel
            </ButtonLink>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save product'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default ProductFormPage
