import { getOrderStatus } from '../../utils/orderStatus'
import { getShopStatus } from '../../utils/shopStatus'
import { getUserStatus } from '../../utils/userStatus'

// which helper knows the label and colours of each kind of status
const LOOKUPS = { order: getOrderStatus, shop: getShopStatus, user: getUserStatus }

// Coloured pill for a status, e.g. <StatusBadge status="out_for_delivery" />
// For a shop or a user pass the type: <StatusBadge type="shop" status="pending" />
function StatusBadge({ status, type = 'order' }) {
  const { label, className } = LOOKUPS[type](status)
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

export default StatusBadge
