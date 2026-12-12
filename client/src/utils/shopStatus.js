// Label and pill colours for each shop status (admin pages, and later the owner's shop profile).
export const SHOP_STATUS = {
  pending: { label: 'Pending', className: 'bg-amber-100 text-amber-800' },
  approved: { label: 'Approved', className: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-800' },
  suspended: { label: 'Suspended', className: 'bg-gray-100 text-gray-700' },
}

export function getShopStatus(status) {
  return SHOP_STATUS[status] || { label: status, className: 'bg-gray-100 text-gray-700' }
}
