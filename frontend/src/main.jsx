import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './styles/global.css'
import { StoreProvider } from './store/StoreProvider.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { AdminRoute, ProtectedRoute } from './components/guards.jsx'
import StorefrontLayout from './layouts/StorefrontLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import Home from './pages/Home.jsx'
import Products from './pages/Products.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderSuccess from './pages/OrderSuccess.jsx'
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'
import AccountLayout from './pages/account/AccountLayout.jsx'
import Profile from './pages/account/Profile.jsx'
import Addresses from './pages/account/Addresses.jsx'
import Orders from './pages/account/Orders.jsx'
import OrderDetail from './pages/account/OrderDetail.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import AdminCustomers from './pages/admin/Customers.jsx'
import AdminCustomerDetail from './pages/admin/CustomerDetail.jsx'
import AdminTasks from './pages/admin/Tasks.jsx'
import AdminOrders from './pages/admin/Orders.jsx'
import AdminOrderDetail from './pages/admin/AdminOrderDetail.jsx'
import AdminProducts from './pages/admin/Products.jsx'
import AdminCategories from './pages/admin/Categories.jsx'
import AdminAnalytics from './pages/admin/Analytics.jsx'
import NotFound from './pages/NotFound.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<StorefrontLayout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="checkout/success" element={<OrderSuccess />} />
          <Route element={<AccountLayout />}>
            <Route path="account" element={<Profile />} />
            <Route path="account/addresses" element={<Addresses />} />
            <Route path="account/orders" element={<Orders />} />
            <Route path="account/orders/:id" element={<OrderDetail />} />
          </Route>
        </Route>
      </Route>

      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="admin" element={<Dashboard />} />
          <Route path="admin/customers" element={<AdminCustomers />} />
          <Route path="admin/customers/:id" element={<AdminCustomerDetail />} />
          <Route path="admin/tasks" element={<AdminTasks />} />
          <Route path="admin/orders" element={<AdminOrders />} />
          <Route path="admin/orders/:id" element={<AdminOrderDetail />} />
          <Route path="admin/products" element={<AdminProducts />} />
          <Route path="admin/categories" element={<AdminCategories />} />
          <Route path="admin/analytics" element={<AdminAnalytics />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <StoreProvider>
            <AppRoutes />
          </StoreProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
