import { useCallback, useEffect, useState } from 'react'
import SideLayout from './SideLayout'
import api from '../../services/api'

// the line under the shop name in the bottom card
function shopState(shop) {
  if (shop.status === 'pending') return { text: 'Waiting for approval', color: 'text-amber-700', dot: 'bg-amber-500' }
  if (shop.status === 'rejected') return { text: 'Not approved', color: 'text-danger', dot: 'bg-danger' }
  if (shop.status === 'suspended') return { text: 'Suspended', color: 'text-muted', dot: 'bg-gray-400' }
  if (shop.is_open) return { text: 'Open for orders', color: 'text-success', dot: 'bg-success' }
  return { text: 'Closed', color: 'text-muted', dot: 'bg-gray-400' }
}

// Shop owner panel (PDF page 24).
function OwnerLayout() {
  const [shop, setShop] = useState(null)
  const [newOrders, setNewOrders] = useState(0)

  // loads the shop for the bottom card; pages call it again after they change the shop
  const refreshShop = useCallback(() => {
    api
      .get('/my-shop')
      .then((res) => setShop(res.data.shop))
      .catch(() => {}) // only the bottom card: the pages show their own errors
  }, [])

  // the orange number next to "Orders": orders that still wait for an answer
  const refreshNewOrders = useCallback(() => {
    api
      .get('/my-shop/stats')
      .then((res) => setNewOrders(res.data.stats.new_orders))
      .catch(() => {}) // only a badge: the pages show their own errors
  }, [])

  useEffect(() => {
    refreshShop()
    refreshNewOrders()
  }, [refreshShop, refreshNewOrders])

  const links = [
    { to: '/shop', label: 'Overview' },
    { to: '/shop/orders', label: 'Orders', count: newOrders },
    { to: '/shop/products', label: 'Products' },
    { to: '/shop/profile', label: 'Shop profile' },
  ]

  let bottomCard = <p className="text-sm text-muted">Loading…</p>
  if (shop) {
    const state = shopState(shop)
    bottomCard = (
      <>
        <p className="font-semibold">{shop.name}</p>
        <p className={`mt-1 flex items-center gap-1.5 text-sm ${state.color}`}>
          <span className={`h-2 w-2 rounded-full ${state.dot}`} />
          {state.text}
        </p>
      </>
    )
  }

  // the pages inside read these with useOutletContext(); shop is null until it has loaded
  return (
    <SideLayout
      panelName="Shop panel"
      homePath="/shop"
      links={links}
      bottomCard={bottomCard}
      outletContext={{ shop, refreshShop, refreshNewOrders }}
    />
  )
}

export default OwnerLayout
