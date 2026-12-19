import { useLocation } from "react-router";
import PageLoader from "../components/common/PageLoader/PageLoader";
import AdminShellSkeleton from "../layouts/AdminLayout/components/AdminShellSkeleton";
import { useUiStore } from "../store";

// Awal alamat yang dibuka di dalam AdminLayout (lihat AppRoutes): /admin/*, /profile.
const ADMIN_SHELL_PATHS = ["/admin", "/profile"];

// Tampil selama kode halaman (lazy) diunduh. Halaman di dalam AdminLayout menampilkan
// kerangka sidebar + navbar agar tata letak tidak berganti total saat halaman tiba;
// halaman lain (login, 403, 404) cukup memakai penunjuk memuat sederhana.
const RouteFallback = () => {
  const { pathname } = useLocation();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const inAdminShell = ADMIN_SHELL_PATHS.some((base) => pathname === base || pathname.startsWith(`${base}/`));
  return inAdminShell ? <AdminShellSkeleton collapsed={collapsed} /> : <PageLoader />;
};

export default RouteFallback;
