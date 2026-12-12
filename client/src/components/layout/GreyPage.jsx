// Light grey page under the header (the header is 4rem high), used by checkout and the order pages.
// width = how wide the content may get, e.g. "max-w-5xl"
function GreyPage({ width = 'max-w-6xl', children }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-page">
      <div className={`mx-auto px-4 py-8 ${width}`}>{children}</div>
    </div>
  )
}

export default GreyPage
