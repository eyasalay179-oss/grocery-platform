import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import ErrorState from '../../components/ui/ErrorState'
import Spinner from '../../components/ui/Spinner'
import Switch from '../../components/ui/Switch'
import Toast from '../../components/ui/Toast'
import useToast from '../../hooks/useToast'
import { isToday } from '../../utils/formatDate'
import { formatMoney } from '../../utils/formatMoney'
import OrderCard from './OrderCard'

const REFRESH_MS = 20000 // look for new orders every 20 seconds

// the 4 columns of the board and the statuses each one shows
const COLUMNS = [
  { title: 'New', statuses: ['pending'] },
  { title: 'In the shop', statuses: ['accepted', 'preparing'] },
  { title: 'On the way', statuses: ['out_for_delivery'] },
  { title: 'Delivered', statuses: ['delivered'] },
]
const IN_PROGRESS = ['accepted', 'preparing', 'out_for_delivery']

// the end of the short message after each action: "Order #12 accepted"
const DONE_TEXT = {
  accepted: 'accepted',
  rejected: 'rejected',
  preparing: 'is being prepared',
  out_for_delivery: 'is on the way',
  delivered: 'delivered',
  cancelled: 'cancelled',
}

// one number box above the board; tone "brand" is orange, "dark" is navy, nothing is white
function Tile({ label, value, tone }) {
  let look = 'border border-line bg-white'
  if (tone === 'brand') look = 'bg-brand text-white'
  if (tone === 'dark') look = 'bg-ink text-white'
  return (
    <div className={`rounded-xl p-4 ${look}`}>
      <p className={`text-sm font-medium ${tone ? 'text-white/80' : 'text-muted'}`}>{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
    </div>
  )
}

// Shop owner: order board (PDF page 14)
function OrderBoardPage() {
  // shop is null until the side menu has loaded it
  const { shop, refreshShop, refreshNewOrders } = useOutletContext()
  const [orders, setOrders] = useState(null) // null = the first load has not finished
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [busyId, setBusyId] = useState(null) // the order whose button was just pressed
  const [savingOpen, setSavingOpen] = useState(false)
  const [toast, showToast] = useToast()

  useEffect(() => {
    document.title = "Today's orders · Komşu"
  }, [])

  // Load now, then again every 20 seconds. After each action reloadKey changes,
  // so this starts again: a fresh load right away and a new 20-second timer.
  useEffect(() => {
    let ignore = false
    function load() {
      api
        .get('/my-shop/orders')
        .then((res) => {
          if (ignore) return
          setOrders(res.data.orders)
          setError('')
        })
        .catch((err) => {
          if (!ignore) setError(getErrorMessage(err))
        })
      refreshNewOrders() // keeps the number in the side menu the same as the board
    }

    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [reloadKey, refreshNewOrders])

  // the buttons on a card: accept, reject, next step, cancel
  async function changeStatus(order, status, reason) {
    setBusyId(order.id)
    try {
      await api.patch(`/my-shop/orders/${order.id}/status`, { status, reason })
      showToast(`Order #${order.id} ${DONE_TEXT[status]}`)
    } catch (err) {
      // for example 409: the customer cancelled the order a moment ago
      showToast(getErrorMessage(err))
    } finally {
      setBusyId(null)
      setReloadKey((key) => key + 1) // show the real state, also after an error
    }
  }

  async function toggleOpen(isOpen) {
    setSavingOpen(true)
    try {
      await api.patch('/my-shop/open', { isOpen })
      refreshShop()
      showToast(isOpen ? 'Your shop is open for orders' : 'Your shop is closed')
    } catch (err) {
      showToast(getErrorMessage(err))
    } finally {
      setSavingOpen(false)
    }
  }

  function retry() {
    setError('')
    setReloadKey((key) => key + 1)
  }

  if (!orders && error) return <ErrorState message={error} onRetry={retry} />

  if (!orders) return <Spinner label="Loading orders…" />

  // On the board: open orders from any day, and the ones delivered today.
  // Rejected and cancelled orders have no column.
  const shown = orders.filter((order) => order.status !== 'delivered' || isToday(order.status_changed_at))
  const inProgress = shown.filter((order) => IN_PROGRESS.includes(order.status))
  const count = (status) => shown.filter((order) => order.status === status).length
  // the cash the shop will get at the door for the orders it is working on
  const cashToCollect = inProgress.reduce((sum, order) => sum + order.total_amount, 0)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">{shop ? shop.name : 'Your shop'}</p>
          <h1 className="text-[28px] font-semibold tracking-tight">Today's orders</h1>
        </div>
        {/* only an approved shop can be open or closed for customers */}
        {shop && shop.status === 'approved' && (
          <div className="flex h-14 items-center gap-3 rounded-xl bg-ink px-4 text-white">
            <span className="font-semibold">{shop.is_open ? 'Open for orders' : 'Closed for orders'}</span>
            <Switch checked={shop.is_open} disabled={savingOpen} label="Open for orders" onChange={toggleOpen} />
          </div>
        )}
      </div>

      {/* a refresh failed, but the orders loaded before are still on the screen */}
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          Could not refresh the board: {error}
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Tile label="New" value={count('pending')} tone="brand" />
        <Tile label="In progress" value={inProgress.length} />
        <Tile label="Delivered" value={count('delivered')} />
        <Tile label="Cash to collect" value={formatMoney(cashToCollect)} tone="dark" />
      </div>

      {/* 1 column on phones and small tablets, 2 from 1024px, 4 on wide screens.
          (At 768px the side menu leaves too little room for two columns of cards.) */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4 xl:items-start">
        {COLUMNS.map((column) => {
          const list = shown.filter((order) => column.statuses.includes(order.status))
          return (
            <section key={column.title} className="rounded-xl bg-soft p-3">
              <div className="flex items-center justify-between px-1 pb-3">
                <h2 className="font-semibold">{column.title}</h2>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-white px-1.5 text-sm font-semibold">
                  {list.length}
                </span>
              </div>
              <div className="space-y-3">
                {list.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    busy={busyId === order.id}
                    onChange={(status, reason) => changeStatus(order, status, reason)}
                  />
                ))}
                {list.length === 0 && <p className="py-6 text-center text-sm text-muted">No orders</p>}
              </div>
            </section>
          )
        })}
      </div>

      <Toast message={toast} />
    </div>
  )
}

export default OrderBoardPage
