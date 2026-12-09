// White box with a thin border and 12px corners. Optional title at the top.
function Card({ title, className = '', children }) {
  return (
    <section className={`rounded-xl border border-line bg-white p-5 ${className}`}>
      {title && <h2 className="mb-4 text-lg font-semibold">{title}</h2>}
      {children}
    </section>
  )
}

export default Card
