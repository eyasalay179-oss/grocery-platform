import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'

// same shape the server sends for an empty basket
const EMPTY_CART = {
  shop: null,
  items: [],
  item_count: 0,
  subtotal: 0,
  delivery_fee: 0,
  total: 0,
  can_checkout: false,
}

// Keeps the customer's basket for the whole app (shop page, product page, header badge).
// The real basket is in the database; this is the latest copy the server sent us.
const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.role === 'customer' ? user.id : null

  // we remember WHOSE basket we loaded, so after logout/login nobody sees an old basket
  const [saved, setSaved] = useState({ userId: null, cart: EMPTY_CART })
  const [busy, setBusy] = useState(false)
  const cart = userId && saved.userId === userId ? saved.cart : EMPTY_CART

  const reloadCart = useCallback(async () => {
    if (!userId) return
    const res = await api.get('/cart')
    setSaved({ userId, cart: res.data.cart })
  }, [userId])

  // load the basket after login (and again if another customer logs in)
  useEffect(() => {
    if (!userId) return
    api
      .get('/cart')
      .then((res) => setSaved({ userId, cart: res.data.cart }))
      .catch(() => {}) // if it fails the badge just stays empty
  }, [userId])

  // Every change: send the request, then show the basket the server sends back.
  // busy stops double clicks while a request is on its way.
  async function send(request) {
    setBusy(true)
    try {
      const res = await request()
      setSaved({ userId, cart: res.data.cart })
    } finally {
      setBusy(false)
    }
  }

  const value = {
    cart,
    busy,
    reloadCart,
    addItem: (productId, quantity = 1, replaceCart = false) =>
      send(() => api.post('/cart/items', { productId, quantity, replaceCart })),
    updateItem: (itemId, quantity) => send(() => api.patch(`/cart/items/${itemId}`, { quantity })),
    removeItem: (itemId) => send(() => api.delete(`/cart/items/${itemId}`)),
    clearCart: () => send(() => api.delete('/cart')),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext)
}
