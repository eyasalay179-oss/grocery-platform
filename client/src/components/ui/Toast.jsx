// Short success message at the bottom of the screen (use it with the useToast hook).
// The outer div is always there, so screen readers notice when a message appears.
function Toast({ message }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {message && (
        <p className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-lg">{message}</p>
      )}
    </div>
  )
}

export default Toast
