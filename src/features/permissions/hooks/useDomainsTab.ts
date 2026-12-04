import { useState } from "react";
import { permissionRegistryKeys, setDomainStatus } from "../services/permissions.service";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { toast } from "../../../store";
import type { DomainDialog, PermissionDomainRecord } from "../../../types";

// Tab "Domain": daftar domain + dialog tambah / tangguhkan (tangguhkan khusus super admin).
export function useDomainsTab() {
  const [dialog, setDialog] = useState<DomainDialog>(null);
  const toggle = useApiMutation(
    (domain: PermissionDomainRecord) => setDomainStatus(domain.code, domain.status === "active" ? "suspended" : "active"),
    [permissionRegistryKeys.all],
  );

  function onSaved(message: string) {
    setDialog(null);
    toast.success(message);
  }

  return { dialog, setDialog, closeDialog: () => setDialog(null), onSaved, toggleDomain: toggle.mutateAsync };
}
