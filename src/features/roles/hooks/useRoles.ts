import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { listRoles, roleKeys } from "../services/roles.service";
import { errorMessage } from "../../../services/api";
import type { Role, RoleDialog } from "../../../types";
import { toast } from "../../../store";
import { PAGE_SIZE } from "../../../utils/pagination";

/** Alamat halaman atur hak akses peran. */
export const rolePermissionsPath = (id: number) => `/admin/roles/${id}/permissions`;

// Peran global platform (partner_id NULL). Hak akses tiap peran diatur di halaman sendiri.
export function useRoles() {
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<RoleDialog>(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Peran & Hak Akses";
  }, []);

  const { data, error, isFetching } = useQuery({
    queryKey: roleKeys.list({ page, per_page: PAGE_SIZE }),
    queryFn: () => listRoles({ page, per_page: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const roles = data?.data ?? [];

  // Peran baru langsung dilanjutkan ke pemilihan hak akses.
  function onCreated(role: Role) {
    setDialog(null);
    toast.success(`Peran ${role.name} ditambahkan. Pilih hak aksesnya.`);
    navigate(rolePermissionsPath(role.id));
  }

  const closeDialog = () => setDialog(null);

  return {
    setPage,
    data,
    roles,
    error: errorMessage(error),
    loading: isFetching,
    dialog,
    setDialog,
    closeDialog,
    onCreated,
  };
}
