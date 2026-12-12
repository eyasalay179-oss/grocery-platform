import { CheckIcon } from '../../components/ui/icons'
import { formatTime } from '../../utils/formatDate'

// the 5 steps of a normal order, with the text shown under the step the order is at
const STEPS = [
  { status: 'pending', label: 'Order placed', hint: 'Waiting for the shop to accept' },
  { status: 'accepted', label: 'Accepted', hint: 'The shop will start preparing it soon' },
  { status: 'preparing', label: 'Preparing', hint: 'The shop is getting your items ready' },
  { status: 'out_for_delivery', label: 'On the way', hint: 'The shop is bringing your order' },
  { status: 'delivered', label: 'Delivered', hint: '' },
]

const DOT = 'relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full'

// done = green check, current = orange dot, next = grey ring
function StepDot({ state }) {
  if (state === 'done') {
    return (
      <span className={`${DOT} bg-success text-white`}>
        <CheckIcon className="h-4 w-4" />
      </span>
    )
  }
  if (state === 'current') return <span className={`${DOT} bg-brand`} />
  return <span className={`${DOT} border-2 border-gray-300 bg-white`} />
}

// Vertical timeline (PDF page 11). The times come from the status history.
function OrderTimeline({ order }) {
  // status -> when it happened, e.g. { pending: '2026-12-12T11:02:00.000Z' }
  const timeOf = {}
  order.history.forEach((row) => {
    timeOf[row.status] = row.changed_at
  })

  // where the order is now; -1 for rejected and cancelled orders (they are not one of the 5 steps)
  const currentIndex = STEPS.findIndex((step) => step.status === order.status)

  return (
    <ol>
      {STEPS.map((step, index) => {
        // done = before the current step, or (for a cancelled order) a step it reached earlier.
        // "delivered" is the end, so it is shown as done and not as current.
        let state = 'next'
        if (index === currentIndex && step.status !== 'delivered') state = 'current'
        else if (index <= currentIndex || timeOf[step.status]) state = 'done'

        return (
          <li key={step.status} className="relative flex gap-4 pb-6 last:pb-0">
            {/* the line down to the next step */}
            {index < STEPS.length - 1 && (
              <span className="absolute bottom-0 left-[11px] top-6 w-0.5 bg-line" aria-hidden="true" />
            )}
            <StepDot state={state} />
            <div className="min-w-0 flex-1">
              <p className={state === 'next' ? 'text-gray-400' : 'font-semibold'}>{step.label}</p>
              {state === 'current' && <p className="text-sm text-muted">{step.hint}</p>}
            </div>
            {timeOf[step.status] && (
              <time className="text-sm text-muted">{formatTime(timeOf[step.status])}</time>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default OrderTimeline
