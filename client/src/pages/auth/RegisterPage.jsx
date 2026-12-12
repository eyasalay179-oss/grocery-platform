import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { CheckIcon } from '../../components/ui/icons'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../services/api'
import { homeForRole } from '../../utils/roleHome'
import { DISTRICTS } from '../../utils/districts'

// right panel text changes with the chosen role
const CUSTOMER_BENEFITS = [
  { title: 'Shops on your street', text: 'Only approved local shops near you.' },
  { title: 'Real stock, real prices', text: 'See what is available before you order.' },
  { title: 'Pay at the door', text: 'Cash on delivery, follow every step live.' },
]
const OWNER_BENEFITS = [
  { title: 'No commission', text: 'Keep your prices and everything you earn.' },
  { title: 'Your customers, your delivery', text: 'Neighbours order online and you bring it to them.' },
  { title: 'Easy from your phone', text: 'Add products and handle orders in a minute.' },
]

// the names match the keys the server uses in its "errors" object
const EMPTY_FORM = {
  fullName: '', email: '', phone: '', password: '',
  shopName: '', district: '', shopPhone: '', address: '',
}

// Sign up (PDF page 9)
function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // "Register your shop" on the home page opens /register?role=shop_owner
  const [role, setRole] = useState(searchParams.get('role') === 'shop_owner' ? 'shop_owner' : 'customer')
  const [form, setForm] = useState(EMPTY_FORM)
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = 'Sign up · Komşu'
  }, [])

  const isOwner = role === 'shop_owner'

  // one handler for every field: the input's "name" says which value to change
  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined })) // hide the old error while typing
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    // the server doesn't know about the checkbox, so we check it here
    if (!agree) {
      setErrors((prev) => ({ ...prev, agree: 'Please accept the Terms and Privacy policy.' }))
      return
    }

    setSubmitting(true)
    try {
      const newUser = await register({ role, ...form })
      navigate(homeForRole(newUser.role), { replace: true })
    } catch (err) {
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors) {
        setErrors(fieldErrors) // 400 / 409: show each message under its field
      } else {
        setFormError(getErrorMessage(err)) // e.g. server is down
      }
      setSubmitting(false)
    }
  }

  if (user) return <Navigate to={homeForRole(user.role)} replace />

  let buttonText = isOwner ? 'Create account and submit shop' : 'Create account'
  if (submitting) buttonText = 'Creating account…'

  return (
    <AuthLayout aside={<Benefits items={isOwner ? OWNER_BENEFITS : CUSTOMER_BENEFITS} />}>
      <h1 className="text-[28px] font-semibold tracking-tight">Create your account</h1>
      <p className="mt-1 text-muted">Choose how you will use Komşu.</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <RoleCard
          selected={!isOwner}
          title="I want to shop"
          text="Order from local shops"
          onClick={() => setRole('customer')}
        />
        <RoleCard
          selected={isOwner}
          title="I own a shop"
          text="Sell to my neighbourhood"
          onClick={() => setRole('shop_owner')}
        />
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <Input label="Full name" name="fullName" autoComplete="name" placeholder="Your name"
          value={form.fullName} onChange={handleChange} error={errors.fullName} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" name="email" type="email" autoComplete="email" placeholder="name@example.com"
            value={form.email} onChange={handleChange} error={errors.email} />
          <Input label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="05XX XXX XX XX"
            value={form.phone} onChange={handleChange} error={errors.phone} />
        </div>

        <Input label="Password" name="password" type="password" autoComplete="new-password"
          placeholder="At least 8 characters" hint="Use 8 or more characters with a number."
          value={form.password} onChange={handleChange} error={errors.password} />

        {isOwner && (
          <div className="space-y-4 rounded-xl border border-line bg-page p-4">
            <p className="font-semibold">Your shop</p>
            <Input label="Shop name" name="shopName" placeholder="e.g. Yıldız Market"
              value={form.shopName} onChange={handleChange} error={errors.shopName} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="District" name="district" value={form.district}
                onChange={handleChange} error={errors.district}>
                <option value="">Choose district</option>
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>
              <Input label="Shop phone" name="shopPhone" type="tel" placeholder="0212 XXX XX XX"
                value={form.shopPhone} onChange={handleChange} error={errors.shopPhone} />
            </div>
            <Input label="Address" name="address" placeholder="Street, number, neighbourhood"
              value={form.address} onChange={handleChange} error={errors.address} />
            <p className="text-sm text-muted">
              Your shop is reviewed by our team before customers can see it.
            </p>
          </div>
        )}

        <div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => {
                setAgree(e.target.checked)
                setErrors((prev) => ({ ...prev, agree: undefined }))
              }}
              className="h-4 w-4 accent-brand"
            />
            <span>
              I agree to the <span className="font-medium text-brand-dark underline">Terms</span> and{' '}
              <span className="font-medium text-brand-dark underline">Privacy policy</span>.
            </span>
          </label>
          {errors.agree && <p className="mt-1 text-sm text-danger">{errors.agree}</p>}
        </div>

        {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}

        <Button type="submit" className="w-full" disabled={submitting}>
          {buttonText}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-dark underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}

// "I want to shop" / "I own a shop" choice. Selected = orange border + light orange background.
function RoleCard({ selected, title, text, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-xl border p-3 text-left transition-colors ${
        selected ? 'border-brand bg-brand-soft ring-1 ring-brand' : 'border-line bg-white hover:bg-page'
      }`}
    >
      <span className="block text-sm font-semibold">{title}</span>
      <span className="block text-xs text-muted">{text}</span>
    </button>
  )
}

function Benefits({ items }) {
  return (
    <ul className="space-y-6">
      {items.map((item) => (
        <li key={item.title} className="flex gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-brand">
            <CheckIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="font-semibold">{item.title}</p>
            <p className="text-sm text-muted">{item.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default RegisterPage
