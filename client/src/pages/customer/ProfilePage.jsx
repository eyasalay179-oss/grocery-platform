import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import { useAuth } from '../../context/AuthContext'

// Profile (PDF page 12): the small menu on the left, then the two cards.
function ProfilePage() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Personal info · Komşu'
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-page">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-8 md:grid-cols-[200px_minmax(0,1fr)]">
        <nav className="flex gap-1 md:flex-col">
          <span className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm font-semibold">
            Personal info
          </span>
          <Link to="/orders" className="rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-white">
            My orders
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg px-3 py-2.5 text-left text-sm text-danger hover:bg-white"
          >
            Log out
          </button>
        </nav>

        <div>
          <h1 className="text-[28px] font-semibold tracking-tight">Personal info</h1>
          <PersonalInfoCard />
          <PasswordCard />
        </div>
      </div>
    </div>
  )
}

// name, email and phone. The names of the inputs match the keys the server uses in "errors".
function PersonalInfoCard() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({ fullName: user.full_name, email: user.email, phone: user.phone || '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined })) // hide the old error while typing
    setSaved(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    setSaved(false)
    try {
      const res = await api.put('/users/me', form)
      const updated = res.data.user
      updateUser(updated) // the header shows the new name right away
      // show the values the way the server saved them (spaces cut off, email in small letters)
      setForm({ fullName: updated.full_name, email: updated.email, phone: updated.phone || '' })
      setErrors({})
      setSaved(true)
    } catch (err) {
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors) {
        setErrors(fieldErrors) // 400 / 409: each message goes under its field
      } else {
        setFormError(getErrorMessage(err)) // e.g. the server is down
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="mt-4">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Full name"
          name="fullName"
          autoComplete="name"
          maxLength={100}
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={120}
            value={form.email}
            onChange={handleChange}
            error={errors.email}
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
          />
        </div>

        <FormFooter error={formError} success={saved && 'Your changes were saved.'}>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </FormFooter>
      </form>
    </Card>
  )
}

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '' }

// the server only accepts a new password together with the correct current one
function PasswordCard() {
  const [form, setForm] = useState(EMPTY_PASSWORDS)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSaved(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    setSaved(false)
    try {
      await api.put('/users/me', form)
      setForm(EMPTY_PASSWORDS) // passwords never stay on the screen
      setErrors({})
      setSaved(true)
    } catch (err) {
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors) {
        setErrors(fieldErrors)
      } else {
        setFormError(getErrorMessage(err))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Change password" className="mt-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={handleChange}
            error={errors.currentPassword}
          />
          <Input
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            hint="Use 8 or more characters with a number."
            value={form.newPassword}
            onChange={handleChange}
            error={errors.newPassword}
          />
        </div>

        <FormFooter error={formError} success={saved && 'Your password was updated.'}>
          <Button type="submit" variant="outline" disabled={saving}>
            {saving ? 'Updating…' : 'Update password'}
          </Button>
        </FormFooter>
      </form>
    </Card>
  )
}

// last row of a card: the red or green message on the left, the button on the right
function FormFooter({ error, success, children }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      {error && (
        <p role="alert" className="mr-auto text-sm text-danger">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mr-auto text-sm font-medium text-success">
          {success}
        </p>
      )}
      {children}
    </div>
  )
}

export default ProfilePage
