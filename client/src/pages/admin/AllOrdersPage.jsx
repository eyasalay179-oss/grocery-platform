import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import { formatDate, formatTime, toDateInputValue } from '../../utils/formatDate'
import { formatMoney } from '../../utils/formatMoney'
import { shortName } from '../../utils/names'
import { ORDER_STATUS } from '../../utils/orderStatus'
import { plural } from '../../utils/plural'

// today's date the way the Date box wants it, e.g. "2026-12-31"
function todayValue() {
  return toDateInputValue(new Date())
}

// Admin: all orders (PDF page 22)
function AllOrdersPage() {
  const today = todayValue()
  const [shops, setShops] = useState([]) // for the Shop filter
  // the three filters. '' = no filter. The page starts with today's orders.
  const [shopId, setShopId] = useState('')
  const [status, setStatus] = useState('')
  const [date, setDate] = useState(today)
  const [data, setData] = useState(null) // { orders, total }
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    document.title = 'All orders · Komşu'
  }, [])

  // the shop names for the first filter (if this fails the box only has "All shops")
  useEffect(() => {
    api
      .get('/admin/shops')
      .then((res) => {
        const byName = [...res.data.shops].sort((a, b) => a.name.localeCompare(b.name, 'tr'))
        setShops(byName)
      })
      .catch(() => {})
  }, [])

  // the server filters; this runs again every time a filter changes
  useEffect(() => {
    let ignore = false
    api
      .get('/admin/orders', { params: { shopId, status, date } })
      .then((res) => {
        if (ignore) return
        setData(res.data)
        setError('')
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err))
      })
    // a slow answer for the old filters must not replace the answer for the new ones
    return () => {
      ignore = true
    }
  }, [shopId, status, date, reloadKey])

  function retry() {
    setError('')
    setReloadKey((key) => key + 1)
  }

  // "8 of 72 orders today", "72 orders today", "3 orders on 11 Dec 2026", "120 orders in total"
  function summary() {
    let when = 'in total'
    if (date === today) when = 'today'
    else if (date) when = `on ${formatDate(`${date}T00:00`)}`

    const filtered = shopId !== '' || status !== ''
    const count = filtered ? `${data.orders.length} of ${plural(data.total, 'order')}` : plural(data.total, 'order')
    return `${count} ${when}`
  }

  let content = <Spinner label="Loading orders…" />
  if (error) {
    content = <ErrorState message={error} onRetry={retry} />
  } else if (data && data.orders.length === 0) {
    content = (
      <EmptyState
        title="No orders found"
        text={date ? 'Nothing matches these filters on this date.' : 'Nothing matches these filters.'}
        action={
          date && (
            <Button variant="outline" onClick={() => setDate('')}>
              Show all dates
            </Button>
          )
        }
      />
    )
  } else if (data) {
    content = (
      // on phones the table scrolls sideways inside its card
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <th scope="col" className="px-5 py-3 font-medium">Order</th>
              <th scope="col" className="px-5 py-3 font-medium">Shop</th>
              <th scope="col" className="px-5 py-3 font-medium">Customer</th>
              <th scope="col" className="px-5 py-3 font-medium">Time</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.orders.map((order) => (
              <tr key={order.id}>
                <td className="px-5 py-3.5 font-semibold">#{order.id}</td>
                <td className="px-5 py-3.5">{order.shop_name}</td>
                <td className="whitespace-nowrap px-5 py-3.5 text-gray-600">{shortName(order.customer_name)}</td>
                <td className="whitespace-nowrap px-5 py-3.5 text-gray-600">
                  {/* one day: the time is enough. All dates: show the day too. */}
                  {date ? formatTime(order.created_at) : `${formatDate(order.created_at)}, ${formatTime(order.created_at)}`}
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-5 py-3.5 text-right font-semibold">
                  {formatMoney(order.total_amount, { decimals: true })}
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
      <h1 className="text-[28px] font-semibold tracking-tight">All orders</h1>
      {/* the non-breaking space keeps this line's height while the first answer loads */}
      <p className="mt-1 text-muted">{data && !error ? summary() : ' '}</p>

      <div className="mt-5 flex flex-wrap items-end gap-3">
        <Select label="Shop" className="w-full sm:w-52" value={shopId} onChange={(e) => setShopId(e.target.value)}>
          <option value="">All shops</option>
          {shops.map((shop) => (
            <option key={shop.id} value={shop.id}>
              {shop.name}
            </option>
          ))}
        </Select>
        <Select label="Status" className="w-full sm:w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(ORDER_STATUS).map(([value, info]) => (
            <option key={value} value={value}>
              {info.label}
            </option>
          ))}
        </Select>
        <Input
          label="Date"
          type="date"
          className="w-full sm:w-44"
          max={today}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        {date ? (
          <Button variant="outline" onClick={() => setDate('')}>
            All dates
          </Button>
        ) : (
          <Button variant="outline" onClick={() => setDate(today)}>
            Today
          </Button>
        )}
      </div>

      <div className="mt-5">{content}</div>
    </div>
  )
}

export default AllOrdersPage
