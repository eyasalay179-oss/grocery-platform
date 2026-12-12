import { Link } from 'react-router-dom'
import ImageFrame from './ImageFrame'
import QuantityStepper from './QuantityStepper'
import { PlusIcon } from './icons'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'

// One product tile (shop page grid, and "More from" on the product page).
// quantity = how many are in the basket. Above 0 the card gets an orange border and − qty +.
// onAdd / onChangeQuantity are optional: without onAdd the card has no + button.
// canAdd=false greys the + out (closed shop), busy=true while the basket is saving.
function ProductCard({ product, quantity = 0, onAdd, onChangeQuantity, canAdd = true, busy = false }) {
  const stock = product.stock_quantity
  const soldOut = stock === 0
  const inBasket = quantity > 0

  return (
    <div
      className={`relative flex h-full flex-col rounded-xl border bg-white p-3 transition-colors ${
        inBasket ? 'border-brand' : 'border-line hover:border-gray-300'
      }`}
    >
      <div className="relative">
        <ImageFrame src={imageUrl(product.image_url)} className="aspect-square w-full" />
        {!soldOut && stock <= 3 && (
          <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-brand-dark">
            Only {stock} left
          </span>
        )}
      </div>

      {/* after:inset-0 stretches the link over the whole card, so a click anywhere opens the product */}
      <Link to={`/products/${product.id}`} className="mt-3 font-semibold leading-snug after:absolute after:inset-0">
        {product.name}
      </Link>
      <p className="text-sm text-muted">{product.unit}</p>

      {/* flex-wrap: on narrow cards the − qty + moves under the price */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
        <span className="text-lg font-semibold">{formatMoney(product.price)}</span>

        {/* relative z-10 puts the buttons above the stretched link, so they can still be clicked */}
        {inBasket && (
          <div className="relative z-10">
            <QuantityStepper
              soft
              value={quantity}
              min={0}
              max={stock}
              onChange={onChangeQuantity}
              disabled={busy}
              name={product.name}
            />
          </div>
        )}
        {!inBasket && soldOut && (
          <span className="rounded-lg bg-soft px-2.5 py-1.5 text-xs font-semibold text-muted">Sold out</span>
        )}
        {!inBasket && !soldOut && onAdd && (
          <button
            type="button"
            onClick={() => onAdd(product)}
            disabled={!canAdd || busy}
            aria-label={`Add ${product.name} to basket`}
            className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-soft disabled:text-gray-400"
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  )
}

export default ProductCard
