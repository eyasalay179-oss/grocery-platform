import Button from './Button'

// Shown when loading a page's data failed. onRetry sends the request again.
function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <p className="font-semibold text-danger">Something went wrong</p>
      <p className="mt-1 text-sm text-gray-700">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export default ErrorState
