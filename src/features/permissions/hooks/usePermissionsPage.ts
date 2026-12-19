import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useRegistryAccess, useRegistryReference } from "./useRegistry";
import { Boxes, Globe, KeyRound, Zap, type LucideIcon } from "lucide-react";
import { USE_PERMISSION_MOCK } from "../../../config/env";
import type { RegistryTab, RegistryTabItem } from "../../../types";

// Bagian katalog. Admin modul tidak melihat tab Domain (modulnya hanya punya satu domain,
// yang ditampilkan di judul halaman) dan tab Modul (khusus super admin).
// Penjelasan dibedakan per peran agar anggota modul lain tahu fungsi tiap bagian.
const TABS: {
  value: RegistryTab;
  label: string;
  icon: LucideIcon;
  moduleAdmin: string;
  superAdmin: string;
  manageOnly?: boolean;
  superOnly?: boolean;
}[] = [
  {
    value: "permissions",
    label: "Hak akses",
    icon: KeyRound,
    moduleAdmin: "Daftarkan hak akses modul Anda dan pantau status persetujuannya.",
    superAdmin: "Lihat semua hak akses, lalu setujui atau tolak ajuan modul.",
  },
  {
    value: "domains",
    label: "Domain",
    icon: Globe,
    moduleAdmin: "Domain bisnis milik modul Anda.",
    superAdmin: "Domain bisnis tiap modul; tangguhkan bila melanggar kontrak.",
    superOnly: true,
  },
  {
    value: "actions",
    label: "Aksi",
    icon: Zap,
    moduleAdmin: "Lihat 25 aksi standar, atau usulkan aksi baru bila belum ada.",
    superAdmin: "Aksi standar dan usulan aksi kustom yang perlu ditinjau.",
  },
  {
    value: "modules",
    label: "Modul",
    icon: Boxes,
    moduleAdmin: "",
    superAdmin: "Daftar modul pengaju dan akun admin tiap modul.",
    manageOnly: true,
  },
];

/** id elemen tab, dipakai aria-labelledby panel isi. */
export const tabId = (tab: RegistryTab) => `registry-tab-${tab}`;

// Halaman Katalog Hak Akses: tab aktif (disimpan di ?tab= agar bisa dibagikan), akses akun, dan data acuan.
export function usePermissionsPage() {
  const access = useRegistryAccess();
  const { reference, ctx, error, loading } = useRegistryReference();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    document.title = "Katalog Hak Akses";
  }, []);

  const isModuleAdmin = access.ownModule !== null;
  const mine = (module: string | null) => !isModuleAdmin || module === access.ownModule;
  // Modal daftar domain untuk admin modul yang belum punya domain.
  const [addingDomain, setAddingDomain] = useState(false);

  // Jumlah yang perlu perhatian: bagi super admin = ajuan yang harus ditinjau, bagi admin
  // modul = ajuan modulnya yang masih menunggu.
  const pendingPermissions = reference.permissions.filter((p) => p.status === "pending" && mine(p.module)).length;
  const pendingActions = reference.actions.filter((a) => a.status === "pending" && mine(a.module)).length;
  const ownDomains = access.ownModule ? reference.domains.filter((d) => d.module === access.ownModule) : reference.domains;
  const badgeLabel = access.canManage ? "perlu ditinjau" : "menunggu";
  const counts: Partial<Record<RegistryTab, number>> = { permissions: pendingPermissions, actions: pendingActions };

  const tabs: RegistryTabItem[] = TABS.filter((t) => (!t.manageOnly || access.canManage) && (!t.superOnly || !isModuleAdmin)).map((t) => ({
    value: t.value,
    label: t.label,
    icon: t.icon,
    description: isModuleAdmin ? t.moduleAdmin : t.superAdmin,
    badge: counts[t.value] ? { count: counts[t.value] ?? 0, label: badgeLabel } : null,
  }));
  const requested = searchParams.get("tab");
  const tab = tabs.find((t) => t.value === requested)?.value ?? "permissions";
  const changeTab = (value: RegistryTab) => setSearchParams(value === "permissions" ? {} : { tab: value }, { replace: true });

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
    ownModule,
    ownDomain: access.ownModule ? (ownDomains[0] ?? null) : null,
    addingDomain,
    setAddingDomain,
    // Admin modul yang belum punya domain diarahkan ke langkah pertama.
    needsDomain: access.ownModule !== null && !loading && ownDomains.length === 0,
  };
}
