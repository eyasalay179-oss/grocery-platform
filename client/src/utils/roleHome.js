// Where each role lands after logging in
export function homeForRole(role) {
  if (role === 'shop_owner') return '/shop'
  if (role === 'admin') return '/admin'
  return '/' // customer
}
