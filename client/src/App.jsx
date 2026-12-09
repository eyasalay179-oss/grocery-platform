import { ORDER_STATUS } from './utils/orderStatus'

// Step 0 test page: checks that Tailwind and our design tokens work.
// It will be replaced by the real routes in Step 2.
function App() {
  return (
    <main className="min-h-screen bg-page px-4 py-10">
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <p className="text-2xl font-semibold">
            komşu<span className="text-brand">.</span>
          </p>
          <h1 className="text-[28px] font-semibold tracking-tight">Design tokens test</h1>
          <p className="text-muted">Every colour on this page comes from @theme in index.css.</p>
        </div>

        {/* Card */}
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-lg font-semibold">Buttons</h2>
          <div className="mt-4 space-y-3">
            <button
              type="button"
              className="h-11 w-full rounded-lg bg-brand font-semibold text-white hover:bg-brand-dark"
            >
              Primary button
            </button>
            <button
              type="button"
              className="h-11 w-full rounded-lg bg-ink font-semibold text-white hover:bg-ink/90"
            >
              Secondary button
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-lg font-semibold">Input with error</h2>
          <label htmlFor="email" className="mt-4 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            defaultValue="eyas@example"
            className="mt-1 h-11 w-full rounded-lg border border-danger px-3 outline-none focus:ring-2 focus:ring-danger/20"
          />
          <p className="mt-1 text-sm text-danger">Enter a valid email address.</p>
        </section>

        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-lg font-semibold">Order status pills</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(ORDER_STATUS).map(([key, status]) => (
              <span
                key={key}
                className={`rounded-full px-3 py-1 text-sm font-medium ${status.className}`}
              >
                {status.label}
              </span>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default App
