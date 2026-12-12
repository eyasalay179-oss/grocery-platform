import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Textarea from '../../components/ui/Textarea'
import Switch from '../../components/ui/Switch'
import ImageFrame from '../../components/ui/ImageFrame'
import StatusBadge from '../../components/ui/StatusBadge'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import Toast from '../../components/ui/Toast'
import { buttonClass } from '../../components/ui/buttonStyles'
import useToast from '../../hooks/useToast'
import { DISTRICTS } from '../../utils/districts'
import { imageUrl } from '../../utils/imageUrl'
import { checkImageFile, IMAGE_ACCEPT } from '../../utils/imageFile'

// the form fields, filled from the shop the API sent
function toForm(shop) {
  return {
    name: shop.name,
    district: shop.district,
    phone: shop.phone,
    address: shop.address,
    description: shop.description || '',
    deliveryFee: String(shop.delivery_fee),
    minOrderAmount: String(shop.min_order_amount),
  }
}

// the text under "Accepting orders"
function openText(shop) {
  if (shop.status !== 'approved') return 'Customers can order once your shop is approved.'
  if (shop.is_open) return 'Your shop is visible and customers can order now.'
  return "Your shop is closed. Customers can see it but can't order."
}

// Shop owner: shop profile (PDF page 17)
function ShopProfilePage() {
  const { refreshShop } = useOutletContext()
  const [shop, setShop] = useState(null)
  const [form, setForm] = useState(null)
  const [logo, setLogo] = useState(null) // a new logo: { file, preview }
  const [logoError, setLogoError] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [openError, setOpenError] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [savingOpen, setSavingOpen] = useState(false)
  const [toast, showToast] = useToast()

  useEffect(() => {
    document.title = 'Shop profile · Komşu'
  }, [])

  useEffect(() => {
    api
      .get('/my-shop')
      .then((res) => {
        setShop(res.data.shop)
        setForm(toForm(res.data.shop))
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [reloadKey])

  // free the logo preview's memory when it changes or the page closes
  useEffect(() => {
    if (!logo) return
    return () => URL.revokeObjectURL(logo.preview)
  }, [logo])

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

  function handleLogo(e) {
    const file = e.target.files[0]
    e.target.value = '' // so choosing the same file again still counts as a change
    if (!file) return
    const problem = checkImageFile(file)
    setLogoError(problem)
    if (!problem) setLogo({ file, preview: URL.createObjectURL(file) })
  }

  // the switch saves right away, and it never sends a rejected shop for review
  async function toggleOpen(isOpen) {
    setSavingOpen(true)
    setOpenError('')
    try {
      const res = await api.patch('/my-shop/open', { isOpen })
      setShop(res.data.shop)
      refreshShop()
      showToast(isOpen ? 'Your shop is open for orders' : 'Your shop is closed')
    } catch (err) {
      setOpenError(getErrorMessage(err))
    } finally {
      setSavingOpen(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    setFormError('')

    // FormData so the logo file can go together with the text fields
    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => data.append(key, value))
    if (logo) data.append('image', logo.file)

    try {
      const res = await api.put('/my-shop', data)
      const sentAgain = shop.status === 'rejected' && res.data.shop.status === 'pending'
      setShop(res.data.shop)
      setForm(toForm(res.data.shop))
      setLogo(null)
      refreshShop()
      showToast(sentAgain ? 'Saved and sent for review again' : 'Saved')
    } catch (err) {
      setErrors(err.response?.data?.errors || {})
      setFormError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner label="Loading your shop…" />
  if (loadError) {
    return (
      <div className="mx-auto max-w-4xl">
        <ErrorState message={loadError} onRetry={retry} />
      </div>
    )
  }

  const logoSrc = logo ? logo.preview : imageUrl(shop.logo_url)

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight">Shop profile</h1>
          <p className="mt-1 text-muted">This is what customers see on your shop page.</p>
        </div>
        <StatusBadge type="shop" status={shop.status} />
      </div>

      <ApprovalNote shop={shop} />

      <Card className="mt-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Accepting orders</h2>
            <p className="mt-1 text-sm text-muted">{openText(shop)}</p>
          </div>
          <Switch
            color="success"
            checked={shop.is_open}
            disabled={savingOpen}
            label="Accepting orders"
            onChange={toggleOpen}
          />
        </div>
        {openError && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {openError}
          </p>
        )}
      </Card>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <Card title="Shop details">
          <div className="flex items-center gap-4">
            {/* key: a new picture gets a fresh frame */}
            <ImageFrame key={logoSrc || 'none'} src={logoSrc} icon="store" alt="Shop logo" className="h-16 w-16 shrink-0" />
            <label className={`${buttonClass('outline')} cursor-pointer focus-within:ring-2 focus-within:ring-brand/30`}>
              <input type="file" accept={IMAGE_ACCEPT} className="sr-only" onChange={handleLogo} />
              Change logo
            </label>
          </div>
          {(logoError || errors.image) && <p className="mt-2 text-sm text-danger">{logoError || errors.image}</p>}

          <Input
            className="mt-5"
            label="Shop name"
            maxLength={100}
            value={form.name}
            onChange={(e) => change('name', e.target.value)}
            error={errors.name}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Select
              label="District"
              value={form.district}
              onChange={(e) => change('district', e.target.value)}
              error={errors.district}
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <Input
              label="Phone"
              type="tel"
              maxLength={20}
              value={form.phone}
              onChange={(e) => change('phone', e.target.value)}
              error={errors.phone}
            />
          </div>
          <Input
            className="mt-4"
            label="Address"
            maxLength={255}
            value={form.address}
            onChange={(e) => change('address', e.target.value)}
            error={errors.address}
          />
          <Textarea
            className="mt-4"
            label="About the shop"
            maxLength={1000}
            value={form.description}
            onChange={(e) => change('description', e.target.value)}
            error={errors.description}
          />
        </Card>

        <Card title="Delivery rules">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Delivery fee (₺)"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              hint="Enter 0 for free delivery."
              value={form.deliveryFee}
              onChange={(e) => change('deliveryFee', e.target.value)}
              error={errors.deliveryFee}
            />
            <Input
              label="Minimum order (₺)"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              hint="Customers can't check out below this."
              value={form.minOrderAmount}
              onChange={(e) => change('minOrderAmount', e.target.value)}
              error={errors.minOrderAmount}
            />
          </div>
        </Card>

        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>

      <Toast message={toast} />
    </div>
  )
}

// a coloured note that explains the approval status (nothing to say when approved)
function ApprovalNote({ shop }) {
  if (shop.status === 'pending') {
    return (
      <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
        An admin is checking your shop. Customers will see it once it is approved.
      </p>
    )
  }
  if (shop.status === 'rejected') {
    return (
      <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm">
        <p className="font-semibold text-danger">Your shop was not approved</p>
        {shop.rejection_reason && <p className="mt-1 text-gray-700">Reason: {shop.rejection_reason}</p>}
        <p className="mt-1 text-gray-700">Fix the details below and save to send your shop for review again.</p>
      </div>
    )
  }
  if (shop.status === 'suspended') {
    return (
      <p className="mt-4 rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-700">
        Your shop was suspended by the admin, so customers can't see it.
        {shop.rejection_reason && ` Reason: ${shop.rejection_reason}`}
      </p>
    )
  }
  return null
}

export default ShopProfilePage
