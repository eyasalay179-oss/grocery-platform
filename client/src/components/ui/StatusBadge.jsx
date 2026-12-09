import { getOrderStatus } from '../../utils/orderStatus'

// Coloured pill for an order status, e.g. <StatusBadge status="out_for_delivery" />
function StatusBadge({ status }) {
  const { label, className } = getOrderStatus(status)
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

export default StatusBadge
