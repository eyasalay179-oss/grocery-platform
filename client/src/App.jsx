import { Route, Routes } from 'react-router-dom'
import CustomerLayout from './components/layout/CustomerLayout'
import OwnerLayout from './components/layout/OwnerLayout'
import AdminLayout from './components/layout/AdminLayout'
import HomePage from './pages/customer/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import NotFoundPage from './pages/NotFoundPage'

// All routes from CLAUDE.md section 12.
// Pages are placeholders until their build step. ProtectedRoute (roles) is added in Step 4.
function App() {
  return (
    <Routes>
      {/* login and sign up have their own full-page layout, no header */}
      <Route path="/login" element={<PlaceholderPage title="Log in" step={4} />} />
      <Route path="/register" element={<PlaceholderPage title="Sign up" step={4} />} />

      {/* customer and public pages, with the WebHeader */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shops/:id" element={<PlaceholderPage title="Shop" step={10} />} />
        <Route path="/products/:id" element={<PlaceholderPage title="Product details" step={10} />} />
        <Route path="/checkout" element={<PlaceholderPage title="Checkout" step={12} />} />
        <Route path="/orders" element={<PlaceholderPage title="My orders" step={13} />} />
        <Route path="/orders/:id" element={<PlaceholderPage title="Order details" step={13} />} />
        <Route path="/profile" element={<PlaceholderPage title="Personal info" step={16} />} />
      </Route>

      {/* shop owner panel */}
      <Route path="/shop" element={<OwnerLayout />}>
        <Route index element={<PlaceholderPage title="Overview" step={14} />} />
        <Route path="orders" element={<PlaceholderPage title="Today's orders" step={14} />} />
        <Route path="products" element={<PlaceholderPage title="Products" step={7} />} />
        <Route path="products/new" element={<PlaceholderPage title="Add product" step={7} />} />
        <Route path="products/:id/edit" element={<PlaceholderPage title="Edit product" step={7} />} />
        <Route path="profile" element={<PlaceholderPage title="Shop profile" step={8} />} />
      </Route>

      {/* admin panel */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<PlaceholderPage title="Overview" step={15} />} />
        <Route path="shops" element={<PlaceholderPage title="Shop applications" step={6} />} />
        <Route path="users" element={<PlaceholderPage title="Users" step={15} />} />
        <Route path="categories" element={<PlaceholderPage title="Categories" step={6} />} />
        <Route path="orders" element={<PlaceholderPage title="All orders" step={15} />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
