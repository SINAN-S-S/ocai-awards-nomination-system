import { Navigate, Route, Routes } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

import HomePage from '../pages/customer/HomePage';
import RegisterPage from '../pages/customer/RegisterPage';
import LoginPage from '../pages/customer/LoginPage';
import AwardsListPage from '../pages/customer/AwardsListPage';
import AwardDetailsPage from '../pages/customer/AwardDetailsPage';
import CustomerDashboardPage from '../pages/customer/CustomerDashboardPage';
import NominationFormPage from '../pages/customer/NominationFormPage';
import MyNominationsPage from '../pages/customer/MyNominationsPage';
import ProfilePage from '../pages/customer/ProfilePage';

import AdminLoginPage from '../pages/admin/AdminLoginPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminNominationsPage from '../pages/admin/AdminNominationsPage';
import AdminNominationDetailPage from '../pages/admin/AdminNominationDetailPage';
import AdminAwardsPage from '../pages/admin/AdminAwardsPage';
import AdminAwardFormPage from '../pages/admin/AdminAwardFormPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminUserDetailPage from '../pages/admin/AdminUserDetailPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer & Public Routes */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/awards" element={<AwardsListPage />} />
        <Route path="/awards/:id" element={<AwardDetailsPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<CustomerDashboardPage />} />
          <Route path="/nominate" element={<NominationFormPage />} />
          <Route path="/my-nominations" element={<MyNominationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Admin Login */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Protected Admin Routes */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="nominations" element={<AdminNominationsPage />} />
          <Route path="nominations/:id" element={<AdminNominationDetailPage />} />
          <Route path="awards" element={<AdminAwardsPage />} />
          <Route path="awards/new" element={<AdminAwardFormPage />} />
          <Route path="awards/:id/edit" element={<AdminAwardFormPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="users/:id" element={<AdminUserDetailPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

