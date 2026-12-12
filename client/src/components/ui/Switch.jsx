// On/off switch. role="switch" + aria-checked tell screen readers what it is and its state.
// label is read out loud, because the switch has no visible text.
// color="success" makes it green when on (used for "Accepting orders").
function Switch({ checked, onChange, label, disabled = false, color = 'brand' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:cursor-wait disabled:opacity-60 ${
        checked ? (color === 'success' ? 'bg-success' : 'bg-brand') : 'bg-gray-300'
      }`}
    >
      <span
        className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

export default Switch
