import { getOrderStatus } from '../../utils/orderStatus'
import { getShopStatus } from '../../utils/shopStatus'

// Coloured pill for a status, e.g. <StatusBadge status="out_for_delivery" />
// For a shop status pass type="shop": <StatusBadge type="shop" status="pending" />
function StatusBadge({ status, type = 'order' }) {
  const { label, className } = type === 'shop' ? getShopStatus(status) : getOrderStatus(status)
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

export default StatusBadge
