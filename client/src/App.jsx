import { useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import OrderConfirmation from './pages/OrderConfirmation';
import NotFound from './pages/NotFound';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import AccountDashboard from './pages/account/AccountDashboard';
import Profile from './pages/account/Profile';
import Addresses from './pages/account/Addresses';
import MyOrders from './pages/account/MyOrders';
import OrderDetail from './pages/account/OrderDetail';
import Wishlist from './pages/account/Wishlist';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import ProductForm from './pages/admin/ProductForm';
import AdminCategories from './pages/admin/AdminCategories';
import CategoryForm from './pages/admin/CategoryForm';
import AdminOrders from './pages/admin/AdminOrders';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminUsers from './pages/admin/AdminUsers';

const CUSTOMER_LINKS = [
  { to: '/account', label: 'Overview', icon: 'dashboard', end: true },
  { to: '/orders', label: 'My orders', icon: 'truck' },
  { to: '/wishlist', label: 'Wishlist', icon: 'heart' },
  { to: '/account/addresses', label: 'Addresses', icon: 'pin' },
  { to: '/account/profile', label: 'Profile & security', icon: 'user' },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/products', label: 'Products', icon: 'box' },
  { to: '/admin/categories', label: 'Categories', icon: 'tag' },
  { to: '/admin/orders', label: 'Orders', icon: 'truck' },
  { to: '/admin/users', label: 'Users', icon: 'users' },
  { to: '/admin/profile', label: 'Profile & security', icon: 'user' },
];

function SiteLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

const Customer = ({ children }) => <ProtectedRoute roles={['customer']}>{children}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        {/* Public */}
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="category/:category" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />

        {/* Customer shopping flow */}
        <Route path="cart" element={<Customer><Cart /></Customer>} />
        <Route path="checkout" element={<Customer><Checkout /></Customer>} />
        <Route path="orders/:id/pay" element={<Customer><Payment /></Customer>} />
        <Route path="orders/:id/confirmation" element={<Customer><OrderConfirmation /></Customer>} />

        {/* Customer dashboard (sidebar) */}
        <Route element={<Customer><DashboardLayout title="My account" links={CUSTOMER_LINKS} /></Customer>}>
          <Route path="account" element={<AccountDashboard />} />
          <Route path="account/profile" element={<Profile />} />
          <Route path="account/addresses" element={<Addresses />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="wishlist" element={<Wishlist />} />
        </Route>

        {/* Admin dashboard (sidebar) */}
        <Route path="admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout title="Admin" links={ADMIN_LINKS} /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="categories/new" element={<CategoryForm />} />
          <Route path="categories/:id/edit" element={<CategoryForm />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
