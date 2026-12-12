import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Card from '../../components/ui/Card'
import { useAuth } from '../../context/AuthContext'

// Profile (PDF page 12). For now only the side menu works, so customers can log out.
// The personal info and password forms come in Step 16.
function ProfilePage() {
  const { user, logout } = useAuth()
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
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 md:grid-cols-[200px_1fr]">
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
          <Card className="mt-4">
            <p className="font-medium">{user.full_name}</p>
            <p className="text-sm text-muted">
              {user.email} · {user.phone}
            </p>
            <p className="mt-3 text-sm text-muted">Editing your details and password comes in Step 16.</p>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
