import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useRegistryAccess, useRegistryReference } from "./useRegistry";
import { USE_PERMISSION_MOCK } from "../../../config/env";
import type { RegistryTab } from "../../../types";

// Admin modul tidak melihat tab Domain: modulnya hanya punya satu domain, yang ditampilkan
// di judul halaman. Tab itu hanya untuk super admin yang melihat domain semua modul.
const TABS: { value: RegistryTab; label: string; manageOnly?: boolean; superOnly?: boolean }[] = [
  { value: "permissions", label: "Hak akses" },
  { value: "domains", label: "Domain", superOnly: true },
  { value: "actions", label: "Aksi" },
  { value: "modules", label: "Modul", manageOnly: true },
];

// Halaman Katalog Hak Akses: tab aktif (disimpan di ?tab= agar bisa dibagikan), akses akun, dan data acuan.
export function usePermissionsPage() {
  const access = useRegistryAccess();
  const { reference, ctx, error, loading } = useRegistryReference();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    document.title = "Katalog Hak Akses";
  }, []);

  const tabs = TABS.filter((t) => (!t.manageOnly || access.canManage) && (!t.superOnly || access.ownModule === null));
  // Modal daftar domain untuk admin modul yang belum punya domain.
  const [addingDomain, setAddingDomain] = useState(false);
  const requested = searchParams.get("tab");
  const tab = tabs.find((t) => t.value === requested)?.value ?? "permissions";
  const changeTab = (value: RegistryTab) => setSearchParams(value === "permissions" ? {} : { tab: value }, { replace: true });

  // Angka kecil di tab: yang perlu perhatian.
  const pendingActions = reference.actions.filter((a) => a.status === "pending" && (!access.ownModule || a.module === access.ownModule)).length;
  const ownDomains = access.ownModule ? reference.domains.filter((d) => d.module === access.ownModule) : reference.domains;
  const counts: Partial<Record<RegistryTab, number>> = { actions: pendingActions };

  const ownModule = reference.modules.find((m) => m.code === access.ownModule) ?? null;

  return {
    isMock: USE_PERMISSION_MOCK,
    access,
    reference,
    ctx,
    error,
    loading,
    tabs,
    tab,
    changeTab,
    counts,
    ownModule,
    ownDomain: access.ownModule ? (ownDomains[0] ?? null) : null,
    addingDomain,
    setAddingDomain,
    // Admin modul yang belum punya domain diarahkan ke langkah pertama.
    needsDomain: access.ownModule !== null && !loading && ownDomains.length === 0,
  };
}
