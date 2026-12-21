import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';

import HomePage from '../pages/customer/HomePage';
import ProductsPage from '../pages/customer/ProductsPage';
import ProductDetailPage from '../pages/customer/ProductDetailPage';
import CategoriesPage from '../pages/customer/CategoriesPage';
import ProjectsPage from '../pages/customer/ProjectsPage';
import AboutPage from '../pages/customer/AboutPage';
import ReviewsPage from '../pages/customer/ReviewsPage';
import ContactPage from '../pages/customer/ContactPage';
import CartPage from '../pages/customer/CartPage';

import AdminLoginPage from '../pages/admin/AdminLoginPage';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage';
import AdminProductsPage from '../pages/admin/AdminProductsPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';
import AdminEnquiriesPage from '../pages/admin/AdminEnquiriesPage';
import AdminQuotationsPage from '../pages/admin/AdminQuotationsPage';
import AdminBillingPage from '../pages/admin/AdminBillingPage';
import AdminCustomersPage from '../pages/admin/AdminCustomersPage';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage';
import AdminProjectsPage from '../pages/admin/AdminProjectsPage';
import AdminCompanyPage from '../pages/admin/AdminCompanyPage';
import AdminContentPage from '../pages/admin/AdminContentPage';
import AdminStatisticsPage from '../pages/admin/AdminStatisticsPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

function ProtectedAdminRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-charcoal/60">
        Verifying session...
      </div>
    );
  }
  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer Website */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/cart" element={<CartPage />} />
      </Route>

      {/* Admin Authentication */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Admin Dashboard */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedAdminRoute>
            <AdminLayout />
          </ProtectedAdminRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="enquiries" element={<AdminEnquiriesPage />} />
        <Route path="quotations" element={<AdminQuotationsPage />} />
        <Route path="billing" element={<AdminBillingPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="projects" element={<AdminProjectsPage />} />
        <Route path="company" element={<AdminCompanyPage />} />
        <Route path="content" element={<AdminContentPage />} />
        <Route path="statistics" element={<AdminStatisticsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
