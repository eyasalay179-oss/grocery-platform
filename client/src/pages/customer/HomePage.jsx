import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import ImageFrame from '../../components/ui/ImageFrame'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import { ImageIcon, PinIcon, StoreIcon } from '../../components/ui/icons'
import Footer from '../../components/layout/Footer'
import { HeroPicture, HowItWorks, ShopOwnerBanner } from './HomeSections'
import WelcomeScreen from './WelcomeScreen'
import { useAuth } from '../../context/AuthContext'
import { DISTRICTS } from '../../utils/districts'
import { formatMoney } from '../../utils/formatMoney'
import { imageUrl } from '../../utils/imageUrl'
import { plural } from '../../utils/plural'

// Chips above the shop list. They filter the shops we already loaded (no new request).
const FILTERS = [
  { value: 'all', label: 'All shops', test: () => true },
  { value: 'open', label: 'Open now', test: (shop) => shop.is_open },
  { value: 'free', label: 'Free delivery', test: (shop) => shop.delivery_fee === 0 },
  { value: 'min100', label: `Min ≤ ${formatMoney(100)}`, test: (shop) => shop.min_order_amount <= 100 },
]

const FACTS = [
  { value: '0%', label: 'commission for shops' },
  { value: 'Cash', label: 'at your door' },
  { value: 'Live', label: 'order tracking' },
]

// The welcome screen is for a new visitor on a phone:
// a narrow screen, never seen before in this browser, and nobody is logged in.
function isFirstPhoneVisit() {
  return (
    window.matchMedia('(max-width: 639px)').matches &&
    !localStorage.getItem('welcomeSeen') &&
    !localStorage.getItem('token')
  )
}

// Home page (PDF pages 3–4).
// The chosen district is kept in the URL (/?district=Başakşehir), so refresh and Back keep it.
function HomePage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const district = searchParams.get('district') || ''

  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [filter, setFilter] = useState('all')
  const [categories, setCategories] = useState([])
  const [showWelcome, setShowWelcome] = useState(isFirstPhoneVisit) // checked once, when the page opens

  useEffect(() => {
    document.title = 'Komşu · Groceries from the shop next door'
    // the category row is only for show, so if it fails we simply hide it
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch(() => {})
  }, [])

  // runs again whenever the district (or reloadKey) changes
  useEffect(() => {
    // if the district changes before the answer arrives, this answer is old: ignore it
    let ignore = false
    api
      .get('/shops', { params: { district: district || undefined } })
      .then((res) => {
        if (ignore) return
        setShops(res.data.shops)
        setError('')
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [district, reloadKey])

  // changing the URL changes `district`, and that runs the effect above
  function chooseDistrict(chosen) {
    if (chosen === district) return
    setLoading(true)
    setSearchParams(chosen ? { district: chosen } : {})
  }

  function handleFind(e) {
    e.preventDefault()
    chooseDistrict(new FormData(e.currentTarget).get('district'))
    document.getElementById('shops').scrollIntoView({ behavior: 'smooth' })
  }

  function retry() {
    setError('')
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  // the flag in localStorage is why the welcome screen only ever shows once
  function closeWelcome() {
    localStorage.setItem('welcomeSeen', '1')
    setShowWelcome(false)
  }

  const visibleShops = shops.filter(FILTERS.find((f) => f.value === filter).test)
  const openCount = shops.filter((shop) => shop.is_open).length
  const place = district || 'Istanbul'
  const ready = !loading && !error

  // what to show under the "Shops in ..." title
  function renderShops() {
    if (loading) return <Spinner label="Loading shops…" />
    if (error) return <ErrorState message={error} onRetry={retry} />
    if (shops.length === 0) {
      return (
        <EmptyState
          title={`No shops in ${place} yet`}
          text="New shops join every week. Try another district for now."
          action={district && <Button variant="outline" onClick={() => chooseDistrict('')}>Show all districts</Button>}
        />
      )
    }
    if (visibleShops.length === 0) {
      return (
        <EmptyState
          title="No shops match this filter"
          text="Try another filter or see all shops."
          action={<Button variant="outline" onClick={() => setFilter('all')}>Show all shops</Button>}
        />
      )
    }
    return (
      // grid-cols-1 lets the column shrink on phones, so a long shop name can't widen the page
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleShops.map((shop) => (
          <li key={shop.id}>
            <ShopCard shop={shop} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      {showWelcome && <WelcomeScreen onClose={closeWelcome} />}

      <div className="mx-auto max-w-6xl px-4">
        <section className="grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
          <div>
            {/* invisible (not removed) while loading, so the title below does not jump */}
            <p className={`inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-sm font-semibold text-success ${ready ? '' : 'invisible'}`}>
              <span className="h-2 w-2 rounded-full bg-success" />
              {plural(openCount, 'shop')} open near you
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-[56px]">
              Groceries from the shop <span className="text-brand">next door.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted">
              Local shops, their own prices, no commission. Your neighbour prepares the order and brings it
              to you. Pay in cash at the door.
            </p>

            {/* key: when the URL district changes (e.g. Back button) the select shows it again */}
            <form key={district} onSubmit={handleFind} className="mt-8 flex max-w-xl items-center gap-2 rounded-xl bg-soft p-2">
              <PinIcon className="ml-2 h-5 w-5 shrink-0 text-brand" />
              <label htmlFor="hero-district" className="sr-only">Your district</label>
              <select
                id="hero-district"
                name="district"
                defaultValue={district}
                className="h-11 min-w-0 flex-1 cursor-pointer bg-transparent font-medium outline-none"
              >
                <option value="">All districts</option>
                {DISTRICTS.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <Button type="submit" className="shrink-0">Find shops</Button>
            </form>

            <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {FACTS.map((fact) => (
                <li key={fact.value}>
                  <p className="text-xl font-semibold">{fact.value}</p>
                  <p className="text-sm text-muted">{fact.label}</p>
                </li>
              ))}
            </ul>
          </div>

          <HeroPicture />
        </section>

        {categories.length > 0 && (
          <section className="mt-4">
            <h2 className="text-2xl font-semibold tracking-tight">Shop by category</h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {categories.map((category) => (
                <li key={category.id} className="flex h-32 flex-col items-center justify-between rounded-xl bg-soft p-4 text-center">
                  <ImageIcon className="h-8 w-8 text-gray-400" />
                  <span className="text-sm font-semibold leading-snug">{category.name}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="shops" className="mt-14 scroll-mt-4 pb-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Shops in {place}</h2>
              {ready && (
                <p className="mt-1 text-muted">
                  {plural(shops.length, 'shop')} {district ? 'deliver to your district' : 'on Komşu'}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <Chip key={f.value} active={filter === f.value} onClick={() => setFilter(f.value)}>
                  {f.label}
                </Chip>
              ))}
            </div>
          </div>
          <div className="mt-6">{renderShops()}</div>
        </section>
      </div>

      <HowItWorks />

      {/* only guests can sign up, so a logged-in user doesn't need this banner */}
      {!user && (
        <div className="mx-auto max-w-6xl px-4 pt-16">
          <ShopOwnerBanner />
        </div>
      )}

      <Footer />
    </>
  )
}

// One shop in the grid. Closed shops are faded, but they can still be opened.
function ShopCard({ shop }) {
  const freeDelivery = shop.delivery_fee === 0

  return (
    <Link
      to={`/shops/${shop.id}`}
      className={`block overflow-hidden rounded-xl border border-line bg-white transition hover:border-gray-300 hover:shadow-sm ${
        shop.is_open ? '' : 'opacity-70'
      }`}
    >
      <div className="relative flex h-36 items-center justify-center bg-soft text-gray-400">
        {shop.logo_url ? (
          <ImageFrame src={imageUrl(shop.logo_url)} icon="store" bg="bg-white" className="h-20 w-20" />
        ) : (
          <StoreIcon className="h-9 w-9" />
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
            shop.is_open ? 'bg-white text-success' : 'bg-gray-500 text-white'
          }`}
        >
          {shop.is_open ? 'Open' : 'Closed'}
        </span>
        {freeDelivery && (
          <span className="absolute right-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white">
            Free delivery
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate text-lg font-semibold">{shop.name}</h3>
        {/* a long address gets cut with "…", the product count always stays visible */}
        <p className="mt-0.5 flex text-sm text-muted">
          <span className="truncate">{shop.address}</span>
          <span className="shrink-0">&nbsp;· {plural(shop.product_count, 'product')}</span>
        </p>
        <p className="mt-2 text-sm text-muted">
          Delivery <span className="font-semibold text-ink">{freeDelivery ? 'Free' : formatMoney(shop.delivery_fee)}</span>
          <span className="ml-4">
            Min <span className="font-semibold text-ink">{formatMoney(shop.min_order_amount)}</span>
          </span>
        </p>
      </div>
    </Link>
  )
}

export default HomePage
