import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import PageLoader from "../components/common/PageLoader/PageLoader";
import ProtectedRoute from "./ProtectedRoute";
import { homePath } from "./homePath";
import { M1_PERMISSIONS } from "../config/access";

// Lazy-load per halaman: kode tiap halaman diunduh saat pertama kali dibuka,
// jadi halaman login tidak ikut memuat kode dashboard, tabel, dan form admin.
const SignInPage = lazy(() => import("../pages/Auth/SignInPage"));
const Forbidden = lazy(() => import("../pages/Auth/Forbidden"));
const NotFound = lazy(() => import("../pages/Auth/NotFound"));
const ProfilePage = lazy(() => import("../pages/User/ProfilePage"));
const AdminDashboardPage = lazy(() => import("../pages/Admin/DashboardPage"));
const UsersPage = lazy(() => import("../pages/Admin/UsersPage"));
const RolesPage = lazy(() => import("../pages/Admin/RolesPage"));
const RolePermissionsPage = lazy(() => import("../pages/Admin/RolePermissionsPage"));
const PermissionsPage = lazy(() => import("../pages/Admin/PermissionsPage"));
const DivisionsPage = lazy(() => import("../pages/Admin/DivisionsPage"));
const AuditLogsPage = lazy(() => import("../pages/Admin/AuditLogsPage"));

const AppRoutes = () => (
  <BrowserRouter>
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Navigate to={homePath()} replace />} />
        <Route path="/login" element={<SignInPage />} />
        <Route path="/forbidden" element={<Forbidden />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          {/* Alamat lama, supaya tautan yang tersimpan tetap berfungsi. */}
          <Route path="/dashboard" element={<Navigate to="/profile" replace />} />
          <Route path="/change-password" element={<Navigate to="/profile" replace />} />
        </Route>
        {/* Katalog hak akses: super admin dan admin modul (ditunjuk super admin). */}
        <Route element={<ProtectedRoute permission={M1_PERMISSIONS.registrySubmit} />}>
          <Route path="/admin/permissions" element={<PermissionsPage />} />
        </Route>
        {/* Menu pengelolaan M1 lainnya khusus super admin. */}
        <Route element={<ProtectedRoute superAdminOnly />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/roles" element={<RolesPage />} />
          <Route path="/admin/roles/:id/permissions" element={<RolePermissionsPage />} />
          <Route path="/admin/divisions" element={<DivisionsPage />} />
          <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          {/* Alamat lama menu platform. */}
          <Route path="/platform/audit-logs" element={<Navigate to="/admin/audit-logs" replace />} />
          <Route path="/platform/organizations" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRoutes;
