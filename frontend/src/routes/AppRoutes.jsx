
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

// Main pages
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Cart from "../pages/Cart";
import NotFound from "../pages/NotFound";
import Products from "../pages/Products.jsx";
import ProductDetail from "../pages/ProductDetail";
import PublicCategories from "../pages/Categories";
import Contactpage from "../pages/Contact";
import NewArrivals from "../pages/NewArrivals";
import ForgotPassword from "../pages/ForgotPassword";
import Checkout from "../pages/Checkout";
import PaymentSuccess from "../pages/PaymentSuccess";
import Order from "../pages/Order";
import About from "../pages/About";
import CustomerProfile from "../pages/Profile.jsx";

// Admin Layout and Pages
import AdminLayout from "../layouts/AdminLayout.jsx";
import Dashboard from "../pages/admin/Dashboard";
import AdminProducts from "../pages/admin/AdminProduct.jsx";
import AddProduct from "../pages/admin/AddProduct";
import EditProduct from "../pages/admin/EditProduct.jsx";
import Orders from "../pages/admin/Orders";
import Users from "../pages/admin/Users";
import UserDetails from "../pages/admin/UserDetails.jsx";
import Analytics from "../pages/admin/Analytics";
import Settings from "../pages/admin/Settings";
import Profile from "../pages/admin/Profile";
import AdminCategories from "../pages/admin/Categories";
import AdminContacts from "../pages/admin/AdminContacts";

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/categories" element={<PublicCategories />} />
      <Route path="/contact" element={<Contactpage />} />
      <Route path="/new-arrivals" element={<NewArrivals />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/about" element={<About />} />

      {/* Protected Routes */}
      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        }
      />

      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      <Route
        path="/paymentsuccess"
        element={
          <ProtectedRoute>
            <PaymentSuccess />
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Order />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <CustomerProfile />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="add-product" element={<AddProduct />} />
        <Route path="edit-product/:id" element={<EditProduct />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<Orders />} />

        {/* Customers */}
        <Route path="users" element={<Users />} />
        <Route path="users/:id" element={<UserDetails />} />

        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
        <Route path="contacts" element={<AdminContacts />} />
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
