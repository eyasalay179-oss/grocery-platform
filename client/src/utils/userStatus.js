// Label and pill colours for an account's status (admin Users page)
export const USER_STATUS = {
  active: { label: 'Active', className: 'bg-green-100 text-green-800' },
  suspended: { label: 'Suspended', className: 'bg-red-100 text-red-800' },
}

export function getUserStatus(status) {
  return USER_STATUS[status] || { label: status, className: 'bg-gray-100 text-gray-700' }
}

// database value -> what the admin reads in the Role column
export const ROLE_LABELS = {
  customer: 'Customer',
  shop_owner: 'Shop owner',
  admin: 'Admin',
}
