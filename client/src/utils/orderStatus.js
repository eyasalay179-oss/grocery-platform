// Label and colours for each order status (database value -> what the user sees).
// Used everywhere a status is shown, so the colours stay the same on every page.
// className = the pill, bar = the stronger colour of the bars on the admin overview.
export const ORDER_STATUS = {
  pending: { label: 'Pending', className: 'bg-amber-100 text-amber-800', bar: 'bg-amber-500' },
  accepted: { label: 'Accepted', className: 'bg-blue-100 text-blue-800', bar: 'bg-blue-600' },
  preparing: { label: 'Preparing', className: 'bg-violet-100 text-violet-800', bar: 'bg-violet-600' },
  out_for_delivery: { label: 'On the way', className: 'bg-orange-100 text-orange-800', bar: 'bg-orange-600' },
  delivered: { label: 'Delivered', className: 'bg-green-100 text-green-800', bar: 'bg-green-700' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-800', bar: 'bg-red-600' },
  cancelled: { label: 'Cancelled', className: 'bg-gray-100 text-gray-700', bar: 'bg-gray-400' },
}

// Safe lookup: an unknown status still shows something instead of crashing
export function getOrderStatus(status) {
  return ORDER_STATUS[status] || { label: status, className: 'bg-gray-100 text-gray-700', bar: 'bg-gray-400' }
}

// nothing more happens to an order in one of these (CLAUDE.md section 9)
const FINAL_STATUSES = ['delivered', 'rejected', 'cancelled']

export function isFinished(status) {
  return FINAL_STATUSES.includes(status)
}
