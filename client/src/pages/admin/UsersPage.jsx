import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import Toast from '../../components/ui/Toast'
import { SearchIcon } from '../../components/ui/icons'
import { fieldClass, fieldBorder } from '../../components/ui/fieldStyles'
import useToast from '../../hooks/useToast'
import { formatDay } from '../../utils/formatDate'
import { ROLE_LABELS } from '../../utils/userStatus'

// the role tabs. '' = no role filter
const TABS = [
  { role: '', label: 'All' },
  { role: 'customer', label: 'Customers' },
  { role: 'shop_owner', label: 'Shop owners' },
  { role: 'admin', label: 'Admins' },
]

// Admin: users (PDF page 20)
function UsersPage() {
  const [users, setUsers] = useState(null) // null until the first answer arrives
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('') // what is typed in the box
  const [term, setTerm] = useState('') // what we ask the server for
  const [role, setRole] = useState('')
  const [savingId, setSavingId] = useState(null) // the user whose button was just clicked
  const [actionError, setActionError] = useState('')
  const [toast, showToast] = useToast()

  useEffect(() => {
    document.title = 'Users · Komşu'
  }, [])

  // wait until the admin stops typing for 300 ms, so we don't ask the server on every letter
  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  // the server does the search and the role filter
  useEffect(() => {
    let ignore = false
    api
      .get('/admin/users', { params: { search: term, role } })
      .then((res) => {
        if (ignore) return
        setUsers(res.data.users)
        setError('')
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err))
      })
    // a slow answer to an older search must not replace the answer to a newer one
    return () => {
      ignore = true
    }
  }, [term, role, reloadKey])

  function retry() {
    setError('')
    setReloadKey((key) => key + 1)
  }

  // status is 'suspended' or 'active'
  async function changeStatus(user, status) {
    if (status === 'suspended') {
      let question = `Suspend ${user.full_name}? They won't be able to log in until you reactivate them.`
      if (user.role === 'shop_owner') {
        question += ' Their shop stays visible to customers: suspend the shop too under Shop applications.'
      }
      if (!window.confirm(question)) return
    }

    setSavingId(user.id)
    setActionError('')
    try {
      const res = await api.patch(`/admin/users/${user.id}/status`, { status })
      const updated = res.data.user
      setUsers((list) => list.map((u) => (u.id === updated.id ? updated : u)))
      showToast(
        status === 'suspended' ? `${updated.full_name} was suspended` : `${updated.full_name} can log in again`
      )
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setSavingId(null)
    }
  }

  let content = <Spinner label="Loading users…" />
  if (error) {
    content = <ErrorState message={error} onRetry={retry} />
  } else if (users && users.length === 0) {
    content = <EmptyState title="No users found" text="Try another name, email or tab." />
  } else if (users) {
    content = (
      // on phones the table scrolls sideways inside its card
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <th scope="col" className="px-5 py-3 font-medium">User</th>
              <th scope="col" className="px-5 py-3 font-medium">Role</th>
              <th scope="col" className="px-5 py-3 font-medium">Joined</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-soft font-semibold text-gray-600"
                    >
                      {user.full_name.trim().charAt(0).toLocaleUpperCase('tr')}
                    </span>
                    <div>
                      <p className="font-medium">{user.full_name}</p>
                      <p className="text-muted">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-gray-600">{ROLE_LABELS[user.role]}</td>
                <td className="whitespace-nowrap px-5 py-3 text-gray-600">{formatDay(user.created_at)}</td>
                <td className="px-5 py-3">
                  <StatusBadge type="user" status={user.status} />
                </td>
                <td className="px-5 py-3 text-right">
                  {/* admins have no button: the server refuses to suspend them too */}
                  {user.role !== 'admin' && user.status === 'active' && (
                    <Button
                      variant="danger"
                      disabled={savingId === user.id}
                      onClick={() => changeStatus(user, 'suspended')}
                    >
                      Suspend
                    </Button>
                  )}
                  {user.role !== 'admin' && user.status === 'suspended' && (
                    <Button
                      variant="outline"
                      disabled={savingId === user.id}
                      onClick={() => changeStatus(user, 'active')}
                    >
                      Reactivate
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-[28px] font-semibold tracking-tight">Users</h1>
      <p className="mt-1 text-muted">Suspended users can't log in. Their past orders stay in the system.</p>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Search by name or email"
            placeholder="Search by name or email"
            maxLength={100}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`h-11 pl-10 ${fieldClass} ${fieldBorder()}`}
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-lg bg-soft p-1">
          {TABS.map((tab) => (
            <button
              key={tab.role}
              type="button"
              aria-pressed={role === tab.role}
              onClick={() => setRole(tab.role)}
              className={`h-9 shrink-0 whitespace-nowrap rounded-md px-4 text-sm ${
                role === tab.role ? 'bg-white font-semibold text-ink shadow-sm' : 'text-gray-600 hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {actionError}
        </p>
      )}

      <div className="mt-4">{content}</div>

      <Toast message={toast} />
    </div>
  )
}

export default UsersPage
