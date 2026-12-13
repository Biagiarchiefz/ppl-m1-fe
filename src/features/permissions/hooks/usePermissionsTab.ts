import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { deletePermission, listRegisteredPermissions, permissionRegistryKeys, reviewPermission } from "../services/permissions.service";
import { errorMessage } from "../../../services/api";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { useDebounce } from "../../../hooks/useDebounce";
import { toast } from "../../../store";
import { PAGE_SIZE } from "../../../utils/pagination";
import type { PermissionDialog } from "../../../types";
import type { RegistryAccess } from "./useRegistry";

export const STATUS_OPTIONS = [
  { value: "approved", label: "Disetujui" },
  { value: "pending", label: "Menunggu" },
  { value: "rejected", label: "Ditolak" },
];

// Tab "Hak akses": pencarian, filter, daftar, dan dialog. Admin modul melihat seluruh
// katalog (agar memakai ulang slug yang sudah ada, Bagian 4.5 no. 3), dengan filter
// awal modulnya sendiri; ia hanya bisa mengubah/menghapus milik modulnya.
export function usePermissionsTab(access: RegistryAccess) {
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("");
  const [module, setModule] = useState(access.ownModule ?? "");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<PermissionDialog>(null);
  const q = useDebounce(query.trim());

  const filter = { page, per_page: PAGE_SIZE, q, domain, module, status };
  const { data, error, isFetching } = useQuery({
    queryKey: permissionRegistryKeys.list(filter),
    queryFn: () => listRegisteredPermissions(filter),
    placeholderData: keepPreviousData,
  });

  const remove = useApiMutation(deletePermission, [permissionRegistryKeys.all]);
  const review = useApiMutation(
    ({ slug, decision }: { slug: string; decision: "approve" | "reject" }) => reviewPermission(slug, decision),
    [permissionRegistryKeys.all],
  );

  // Mengubah filter selalu kembali ke halaman pertama.
  const withReset = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  function onSaved(message: string) {
    setDialog(null);
    toast.success(message);
  }

  return {
    query,
    changeQuery: withReset(setQuery),
    domain,
    changeDomain: withReset(setDomain),
    module,
    changeModule: withReset(setModule),
    status,
    changeStatus: withReset(setStatus),
    setPage,
    data,
    permissions: data?.data ?? [],
    error: errorMessage(error),
    loading: isFetching,
    hasFilter: Boolean(q || domain || module || status),
    dialog,
    setDialog,
    closeDialog: () => setDialog(null),
    onSaved,
    deletePermission: remove.mutateAsync,
    reviewPermission: review.mutateAsync,
  };
}
