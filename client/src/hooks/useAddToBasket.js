import { useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

// The "+" / "Add to basket" logic, shared by the shop page and the product page.
// - a guest is sent to Log in first (and comes back here afterwards)
// - a basket from another shop: ask the customer, then send again with replaceCart
// onError(message) shows a problem. Returns true when the product was added.
function useAddToBasket(onError) {
  const { user } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  return async function addToBasket(product, quantity = 1) {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return false
    }

    try {
      await addItem(product.id, quantity)
      return true
    } catch (err) {
      if (err.response?.data?.code !== 'DIFFERENT_SHOP') {
        onError(getErrorMessage(err))
        return false
      }
      // one shop per basket (FR-13). The server's message names the other shop.
      const question = `${err.response.data.message}. Clear it and start a new basket?`
      if (!window.confirm(question)) return false
    }

    // the customer said yes: send again, this time replacing the old basket
    try {
      await addItem(product.id, quantity, true)
      return true
    } catch (err) {
      onError(getErrorMessage(err))
      return false
    }
  }
}

export default useAddToBasket
