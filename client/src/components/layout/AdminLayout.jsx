import SideLayout from './SideLayout'

// Admin panel (PDF page 25). pendingShops is filled from the API in Step 6.
function AdminLayout({ pendingShops = 0 }) {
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

  return <SideLayout panelName="Admin panel" homePath="/admin" links={links} bottomCard={bottomCard} />
}

export default AdminLayout
