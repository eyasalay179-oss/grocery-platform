import { useCallback, useEffect, useState } from 'react'
import SideLayout from './SideLayout'
import api from '../../services/api'

// Admin panel (PDF page 25).
function AdminLayout() {
  const [pendingShops, setPendingShops] = useState(0)

  // the orange number next to "Shop applications"
  const refreshPendingShops = useCallback(() => {
    api
      .get('/admin/shops', { params: { status: 'pending' } })
      .then((res) => setPendingShops(res.data.shops.length))
      .catch(() => {}) // only a badge: the page itself shows any error
  }, [])

  useEffect(() => {
    refreshPendingShops()
  }, [refreshPendingShops])

  const links = [
    { to: '/admin', label: 'Overview' },
    { to: '/admin/shops', label: 'Shop applications', count: pendingShops },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/categories', label: 'Categories' },
    { to: '/admin/orders', label: 'All orders' },
  ]

  const bottomCard = (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-sm font-semibold text-white">
        AD
      </span>
      <div>
        <p className="font-semibold">Admin</p>
        <p className="text-xs text-muted">Platform manager</p>
      </div>
    </div>
  )

  // pages call refreshPendingShops() after they approve or reject a shop
  return (
    <SideLayout
      panelName="Admin panel"
      homePath="/admin"
      links={links}
      bottomCard={bottomCard}
      outletContext={{ refreshPendingShops }}
    />
  )
}

export default AdminLayout
