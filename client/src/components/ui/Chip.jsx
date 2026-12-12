// A filter chip or tab (home page filters, shop page categories). The chosen one is dark navy.
function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-11 rounded-lg px-4 text-sm font-semibold transition-colors ${
        active ? 'bg-ink text-white' : 'bg-soft text-ink hover:bg-line'
      }`}
    >
      {children}
    </button>
  )
}

export default Chip
