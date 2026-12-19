import { Link, useParams } from "react-router";
import Alert from "../../../../components/common/Alert/Alert";
import RolePermissionEditor from "../RolePermissionEditor";
import RolePermissionsSkeleton from "../RolePermissionsSkeleton";
import { useRolePermissionsPage } from "../../hooks/useRolePermissionEditor";

// /admin/roles/:id/permissions: memuat peran, katalog hak akses, dan hak akses peran,
// lalu menampilkan editor setelah semuanya siap (agar nilai awal centang benar).
const RolePermissions = () => {
  const { id } = useParams();
  const page = useRolePermissionsPage(Number(id));

  if (page.error || page.notFound) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert>{page.error || "Peran tidak ditemukan."}</Alert>
        <Link to="/admin/roles" className="text-sm font-medium text-link hover:underline">
          Kembali ke daftar peran
        </Link>
      </div>
    );
  }
  if (page.loading || !page.role || page.initial === null) {
    return <RolePermissionsSkeleton />;
  }
  return <RolePermissionEditor role={page.role} permissions={page.permissions} initial={page.initial} moduleNames={page.moduleNames} />;
};

export default RolePermissions;
