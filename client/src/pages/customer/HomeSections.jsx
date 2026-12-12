import ButtonLink from '../../components/ui/ButtonLink'
import { BagIcon, ImageIcon, StoreIcon } from '../../components/ui/icons'

// Parts of the home page that never change (no data from the API).

// Right side of the hero: a picture frame with two small example cards.
// Only decoration, so screen readers skip it (aria-hidden).
export function HeroPicture() {
  return (
    <div className="relative mx-6 hidden lg:block" aria-hidden="true">
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-soft text-gray-400">
        <BagIcon className="h-16 w-16" />
      </div>

      <div className="absolute -left-6 top-10 flex items-center gap-3 rounded-xl bg-white py-3 pl-3 pr-5 shadow-lg">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-soft text-gray-400">
          <ImageIcon className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold">Apples · 1 kg</span>
          <span className="block text-sm font-semibold text-brand">₺52</span>
        </span>
      </div>

      <div className="absolute -right-4 bottom-12 rounded-xl bg-ink px-4 py-3 text-white shadow-lg">
        <p className="text-xs text-gray-400">Order #1042</p>
        <p className="font-semibold">On the way · 10 min</p>
      </div>
    </div>
  )
}

const STEPS = [
  { title: 'Pick a shop nearby', text: 'Only approved shops that are open right now, with their real prices.' },
  { title: 'Fill your basket', text: 'See what is in stock, so nothing is missing when it arrives.' },
  { title: 'Your neighbour delivers', text: 'Follow each step live and pay in cash at the door.' },
]

// Grey band with the 3 steps. The footer link "How it works" jumps here (the id).
export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-soft py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-xl bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft font-semibold text-brand-dark">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-1 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// Dark banner that invites shop owners to sign up.
// The link opens Sign up with "Shop owner" already chosen.
export function ShopOwnerBanner() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-ink px-6 py-10 sm:px-12 sm:py-14">
      <StoreIcon className="absolute right-12 top-12 hidden h-12 w-12 text-gray-500 md:block" />
      <h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        Run a grocery shop? <span className="text-orange-400">Go online today.</span>
      </h2>
      <p className="mt-3 max-w-2xl text-gray-400">
        No commission. Keep your prices, your customers and your delivery. Add products from your phone in a minute.
      </p>
      <ButtonLink to="/register?role=shop_owner" className="mt-7">
        Register your shop
      </ButtonLink>
    </section>
  )
}
