import Logo from './Logo'

// Two columns for log in and sign up (PDF pages 8 and 9):
// the form on the left, a grey panel on the right that is hidden on small screens.
function AuthLayout({ aside, children }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <div className="px-6 py-6">
        <Logo />
        <div className="mx-auto w-full max-w-md py-10">{children}</div>
      </div>
      <aside className="hidden items-center bg-soft p-12 lg:flex">{aside}</aside>
    </div>
  )
}

export default AuthLayout
