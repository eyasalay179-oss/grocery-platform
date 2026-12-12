import { Route, Routes } from 'react-router-dom'
import CustomerLayout from './components/layout/CustomerLayout'
import OwnerLayout from './components/layout/OwnerLayout'
import AdminLayout from './components/layout/AdminLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import HomePage from './pages/customer/HomePage'
import ShopPage from './pages/customer/ShopPage'
import ProductPage from './pages/customer/ProductPage'
import CheckoutPage from './pages/customer/CheckoutPage'
import OrdersPage from './pages/customer/OrdersPage'
import OrderDetailsPage from './pages/customer/OrderDetailsPage'
import ProfilePage from './pages/customer/ProfilePage'
import AdminOverviewPage from './pages/admin/AdminOverviewPage'
import ShopApplicationsPage from './pages/admin/ShopApplicationsPage'
import UsersPage from './pages/admin/UsersPage'
import CategoriesPage from './pages/admin/CategoriesPage'
import AllOrdersPage from './pages/admin/AllOrdersPage'
import OverviewPage from './pages/shop/OverviewPage'
import OrderBoardPage from './pages/shop/OrderBoardPage'
import ProductsPage from './pages/shop/ProductsPage'
import ProductFormPage from './pages/shop/ProductFormPage'
import ShopProfilePage from './pages/shop/ShopProfilePage'
import NotFoundPage from './pages/NotFoundPage'

// All routes from CLAUDE.md section 12.
// ProtectedRoute in front of a group = only those roles can open those pages.
function App() {
  return (
    <Routes>
      {/* login and sign up have their own full-page layout, no header */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* pages with the WebHeader */}
      <Route element={<CustomerLayout />}>
        {/* public: guests can open these */}
        <Route path="/" element={<HomePage />} />
        <Route path="/shops/:id" element={<ShopPage />} />
        <Route path="/products/:id" element={<ProductPage />} />

        {/* customers only */}
        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* shop owner panel */}
      <Route element={<ProtectedRoute roles={['shop_owner']} />}>
        <Route path="/shop" element={<OwnerLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="orders" element={<OrderBoardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:id/edit" element={<ProductFormPage />} />
          <Route path="profile" element={<ShopProfilePage />} />
        </Route>
      </Route>

      {/* admin panel */}
      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="shops" element={<ShopApplicationsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="orders" element={<AllOrdersPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
