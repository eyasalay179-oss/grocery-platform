import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { ImageIcon } from '../../components/ui/icons'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../services/api'
import { homeForRole } from '../../utils/roleHome'

// Log in (PDF page 8)
function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = 'Log in · Komşu'
  }, [])

  // a customer sent here by "+" on a shop page goes back to that page afterwards
  function nextPage(role) {
    const from = location.state?.from
    return role === 'customer' && from ? from : homeForRole(role)
  }

  async function handleSubmit(e) {
    e.preventDefault() // stop the browser from reloading the page
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const loggedInUser = await login(email, password)
      navigate(nextPage(loggedInUser.role), { replace: true })
    } catch (err) {
      // 401 wrong email/password, 403 suspended, or the server is down
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  // already logged in -> no need to see this page
  if (user) return <Navigate to={nextPage(user.role)} replace />

  return (
    <AuthLayout aside={<LoginAside />}>
      <h1 className="text-[28px] font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-1 text-muted">Log in to order from your neighbourhood shops.</p>

      {/* noValidate: we show our own messages instead of the browser's bubbles */}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-gray-700">
              Password
            </label>
            {/* no function yet */}
            <button type="button" title="Coming soon" className="text-sm font-medium text-brand-dark underline">
              Forgot password?
            </button>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error}
          />
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        New to Komşu?{' '}
        <Link to="/register" className="font-semibold text-brand-dark underline">
          Create an account
        </Link>
      </p>

      <p className="mt-6 rounded-xl border border-line bg-page p-4 text-sm text-gray-600">
        After login you go to the page for your role: customers to shops, shop owners to their shop
        panel, admins to the admin panel.
      </p>
    </AuthLayout>
  )
}

// right grey panel: photo frame, quote and caption
function LoginAside() {
  return (
    <div className="w-full">
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-gray-200 text-gray-400">
        <ImageIcon className="h-8 w-8" />
      </div>
      <p className="mt-6 text-2xl font-semibold leading-snug">
        “My customers order from their sofa and I still know them by name.”
      </p>
      <p className="mt-3 text-muted">Photo: a local shop owner in Başakşehir</p>
    </div>
  )
}

export default LoginPage
