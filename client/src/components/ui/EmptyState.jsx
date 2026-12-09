import { BagIcon } from './icons'

// Shown when a list has nothing in it. "action" is an optional button or link.
function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-xl border border-line bg-white px-6 py-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-soft text-gray-400">
        <BagIcon className="h-7 w-7" />
      </div>
      <p className="mt-4 font-semibold">{title}</p>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState
