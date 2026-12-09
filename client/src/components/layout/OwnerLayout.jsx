import SideLayout from './SideLayout'

// Shop owner panel (PDF page 24).
// The shop name, open state and new-order count are placeholders until Steps 8 and 14 load them from the API.
function OwnerLayout({ shopName = 'My shop', isOpen = true, newOrders = 0 }) {
  const links = [
    { to: '/shop', label: 'Overview' },
    { to: '/shop/orders', label: 'Orders', count: newOrders },
    { to: '/shop/products', label: 'Products' },
    { to: '/shop/profile', label: 'Shop profile' },
  ]

  const bottomCard = (
    <>
      <p className="font-semibold">{shopName}</p>
      <p className={`mt-1 flex items-center gap-1.5 text-sm ${isOpen ? 'text-success' : 'text-muted'}`}>
        <span className={`h-2 w-2 rounded-full ${isOpen ? 'bg-success' : 'bg-gray-400'}`} />
        {isOpen ? 'Open for orders' : 'Closed'}
      </p>
    </>
  )

  return <SideLayout panelName="Shop panel" homePath="/shop" links={links} bottomCard={bottomCard} />
}

export default OwnerLayout
