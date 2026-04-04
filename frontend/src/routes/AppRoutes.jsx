import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import LandingPage from "../pages/landing/LandingPage";
import UserLoginPage from "../pages/user/UserLoginPage";
import UserRegisterPage from "../pages/user/UserRegisterPage";
import UserDashboardPage from "../pages/user/UserDashboardPage";
import UserAddMoneyPage from "../pages/user/UserAddMoneyPage";
import UserWithdrawPage from "../pages/user/UserWithdrawPage";
import UserProfilePage from "../pages/user/UserProfilePage";
import UserChangePasswordPage from "../pages/user/UserChangePasswordPage";
import UserTransactionsPage from "../pages/user/UserTransactionsPage";
import UserFingerprintRegistrationPage from "../pages/user/UserFingerprintRegistrationPage";
import MerchantLoginPage from "../pages/merchant/MerchantLoginPage";
import MerchantRegisterPage from "../pages/merchant/MerchantRegisterPage";
import MerchantDashboardPage from "../pages/merchant/MerchantDashboardPage";
import MerchantWithdrawPage from "../pages/merchant/MerchantWithdrawPage";
import MerchantProfilePage from "../pages/merchant/MerchantProfilePage";
import MerchantChangePasswordPage from "../pages/merchant/MerchantChangePasswordPage";
import MerchantTransactionsPage from "../pages/merchant/MerchantTransactionsPage";
import MerchantCreatePaymentPage from "../pages/merchant/MerchantCreatePaymentPage";
import AdminLoginPage from "../pages/admin/AdminLoginPage";
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminMerchantsPage from "../pages/admin/AdminMerchantsPage";
import AdminWithdrawRequestsPage from "../pages/admin/AdminWithdrawRequestsPage";
import AdminTransactionsPage from "../pages/admin/AdminTransactionsPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/user/login" element={<UserLoginPage />} />
      <Route path="/user/register" element={<UserRegisterPage />} />
      <Route element={<ProtectedRoute allowedRole="user" />}>
        <Route path="/user/dashboard" element={<UserDashboardPage />} />
        <Route path="/user/add-money" element={<UserAddMoneyPage />} />
        <Route path="/user/withdraw" element={<UserWithdrawPage />} />
        <Route path="/user/profile" element={<UserProfilePage />} />
        <Route path="/user/change-password" element={<UserChangePasswordPage />} />
        <Route path="/user/transactions" element={<UserTransactionsPage />} />
        <Route path="/user/register-fingerprint" element={<UserFingerprintRegistrationPage />} />
      </Route>
      <Route path="/user" element={<Navigate to="/user/login" replace />} />

      <Route path="/merchant/login" element={<MerchantLoginPage />} />
      <Route path="/merchant/register" element={<MerchantRegisterPage />} />
      <Route element={<ProtectedRoute allowedRole="merchant" />}>
        <Route path="/merchant/dashboard" element={<MerchantDashboardPage />} />
        <Route path="/merchant/withdraw" element={<MerchantWithdrawPage />} />
        <Route path="/merchant/profile" element={<MerchantProfilePage />} />
        <Route path="/merchant/change-password" element={<MerchantChangePasswordPage />} />
        <Route path="/merchant/transactions" element={<MerchantTransactionsPage />} />
        <Route path="/merchant/create-payment" element={<MerchantCreatePaymentPage />} />
      </Route>
      <Route path="/merchant" element={<Navigate to="/merchant/login" replace />} />

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/merchants" element={<AdminMerchantsPage />} />
        <Route path="/admin/withdraw-requests" element={<AdminWithdrawRequestsPage />} />
        <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
      </Route>
      <Route path="/admin" element={<Navigate to="/admin/login" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
