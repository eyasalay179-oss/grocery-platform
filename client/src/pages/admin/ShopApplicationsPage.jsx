import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import Textarea from '../../components/ui/Textarea'
import StatusBadge from '../../components/ui/StatusBadge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Toast from '../../components/ui/Toast'
import useToast from '../../hooks/useToast'
import { formatMoney } from '../../utils/formatMoney'
import { formatDaysAgo } from '../../utils/formatDate'
import { initials, shortName } from '../../utils/names'

// the tabs at the top ("All" also shows suspended shops)
const TABS = [
  { status: 'pending', label: 'Pending', empty: 'No applications are waiting. New sign-ups will show up here.' },
  { status: 'approved', label: 'Approved', empty: 'No approved shops yet.' },
  { status: 'rejected', label: 'Rejected', empty: 'No rejected applications.' },
  { status: 'all', label: 'All', empty: 'No shops have signed up yet.' },
]

// soft colours for the initials square. The id picks one, so a shop always keeps its colour.
const COLORS = ['bg-teal-100', 'bg-orange-100', 'bg-lime-100', 'bg-blue-100', 'bg-rose-100', 'bg-violet-100']
function shopColor(id) {
  return COLORS[id % COLORS.length]
}

// Admin: shop applications (PDF page 19)
function ShopApplicationsPage() {
  const { refreshPendingShops } = useOutletContext()
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [tab, setTab] = useState('pending')
  const [selectedId, setSelectedId] = useState(null)
  const [toast, showToast] = useToast()
  const panelRef = useRef(null)

  useEffect(() => {
    document.title = 'Shop applications · Komşu'
  }, [])

  // load all shops once; the tabs only filter this list
  useEffect(() => {
    api
      .get('/admin/shops')
      .then((res) => setShops(res.data.shops))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [reloadKey])

  // "Try again": changing reloadKey runs the effect above again
  function retry() {
    setError('')
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  function countFor(status) {
    return status === 'all' ? shops.length : shops.filter((shop) => shop.status === status).length
  }

  const visibleShops = tab === 'all' ? shops : shops.filter((shop) => shop.status === tab)
  // the clicked shop, or else the first one in this tab
  const selected = visibleShops.find((shop) => shop.id === selectedId) || visibleShops[0]

  function handleSelect(id) {
    setSelectedId(id)
    // on small screens the details are under the list, so scroll down to them
    if (!window.matchMedia('(min-width: 1024px)').matches) {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // the panel saved a new status: swap in the updated shop and update the menu badge
  function handleChanged(updatedShop, message) {
    setShops((list) => list.map((shop) => (shop.id === updatedShop.id ? updatedShop : shop)))
    showToast(message)
    refreshPendingShops()
  }

  let content
  if (loading) {
    content = <Spinner label="Loading shops…" />
  } else if (error) {
    content = <ErrorState message={error} onRetry={retry} />
  } else if (visibleShops.length === 0) {
    content = <EmptyState title="Nothing here" text={TABS.find((t) => t.status === tab).empty} />
  } else {
    content = (
      // grid-cols-1 = one column that may be narrower than its text, so long lines are cut with "…" on phones
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ul className="space-y-3">
          {visibleShops.map((shop) => (
            <li key={shop.id}>
              <ShopCard shop={shop} selected={shop.id === selected.id} onSelect={() => handleSelect(shop.id)} />
            </li>
          ))}
        </ul>
        <div ref={panelRef} className="scroll-mt-4 lg:sticky lg:top-8">
          {/* key: another shop gets a fresh panel with an empty reason box */}
          <ShopPanel key={selected.id} shop={selected} onChanged={handleChanged} />
        </div>
      </div>
    )
  }

  const showCounts = !loading && !error

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight">Shop applications</h1>
          <p className="mt-1 text-muted">New shops stay hidden from customers until you approve them.</p>
        </div>

        <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1">
          {TABS.map((t) => (
            <button
              key={t.status}
              type="button"
              aria-pressed={tab === t.status}
              onClick={() => setTab(t.status)}
              className={`h-11 shrink-0 rounded-lg px-4 text-sm font-semibold ${
                tab === t.status ? 'bg-ink text-white' : 'text-ink hover:bg-soft'
              }`}
            >
              {t.label}
              {showCounts && ` · ${countFor(t.status)}`}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">{content}</div>

      <Toast message={toast} />
    </div>
  )
}

// one application in the list. The selected one gets a dark border.
function ShopCard({ shop, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-center gap-4 rounded-xl border bg-white p-4 text-left ${
        selected ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-gray-300'
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg text-lg font-semibold ${shopColor(shop.id)}`}
      >
        {initials(shop.name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{shop.name}</span>
        <span className="block truncate text-sm text-muted">
          {shortName(shop.owner_name)} · {shop.district} · {formatDaysAgo(shop.created_at)}
        </span>
      </span>
      <StatusBadge type="shop" status={shop.status} />
    </button>
  )
}

// details of the selected shop and the buttons that change its status
function ShopPanel({ shop, onChanged }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function changeStatus(status, doneMessage) {
    setSaving(true)
    setError('')
    try {
      const res = await api.patch(`/admin/shops/${shop.id}/status`, { status, reason })
      onChanged(res.data.shop, doneMessage)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  function handleSuspend() {
    if (window.confirm(`Suspend ${shop.name}? Customers won't see it until you reactivate it.`)) {
      changeStatus('suspended', `${shop.name} was suspended`)
    }
  }

  return (
    <section aria-label={`${shop.name} details`} className="rounded-xl border border-line bg-white p-4">
      <div className={`flex h-28 items-end rounded-lg p-3 ${shopColor(shop.id)}`}>
        <StatusBadge type="shop" status={shop.status} />
      </div>

      <h2 className="mt-4 text-xl font-semibold">{shop.name}</h2>
      <p className="text-sm text-muted">Submitted {formatDaysAgo(shop.created_at)}</p>

      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <Detail label="Owner" value={shop.owner_name} />
        <Detail label="Phone" value={shop.owner_phone || shop.phone} />
        <Detail label="Address" value={`${shop.address}, ${shop.district}`} wide />
        <Detail label="Delivery fee" value={shop.delivery_fee > 0 ? formatMoney(shop.delivery_fee) : 'Free'} />
        <Detail label="Minimum order" value={formatMoney(shop.min_order_amount)} />
      </dl>

      {shop.status === 'pending' && (
        <div className="mt-6">
          <Textarea
            label="Reason (needed to reject)"
            placeholder="e.g. The address is incomplete"
            maxLength={255}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          {/* Reject stays grey until a reason is written */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button disabled={saving} onClick={() => changeStatus('approved', `${shop.name} was approved`)}>
              Approve
            </Button>
            <Button
              variant="danger"
              disabled={saving || !reason.trim()}
              onClick={() => changeStatus('rejected', `${shop.name} was rejected`)}
            >
              Reject
            </Button>
          </div>
        </div>
      )}

      {shop.status === 'rejected' && (
        <div className="mt-6 rounded-lg bg-red-50 p-3 text-sm">
          <p className="font-semibold text-danger">Reason sent to the owner</p>
          <p className="mt-1 text-gray-700">{shop.rejection_reason}</p>
          <p className="mt-2 text-muted">The owner can fix the details and send the shop again.</p>
        </div>
      )}

      {shop.status === 'approved' && (
        <div className="mt-6">
          <p className="text-sm text-muted">
            Customers can see this shop. Suspending hides it, but its open orders can still be delivered.
          </p>
          <Button variant="danger" className="mt-3 w-full" disabled={saving} onClick={handleSuspend}>
            Suspend shop
          </Button>
        </div>
      )}

      {shop.status === 'suspended' && (
        <div className="mt-6">
          <p className="text-sm text-muted">This shop is hidden from customers.</p>
          <Button
            className="mt-3 w-full"
            disabled={saving}
            onClick={() => changeStatus('approved', `${shop.name} is active again`)}
          >
            Reactivate shop
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  )
}

// one label + value in the details list. wide = takes the whole row
function Detail({ label, value, wide = false }) {
  return (
    <div className={wide ? 'col-span-2' : ''}>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-0.5 break-words font-semibold">{value}</dd>
    </div>
  )
}

export default ShopApplicationsPage
