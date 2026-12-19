import { FolderTree, History, KeyRound, LayoutDashboard, Shield, Users } from "lucide-react";
import { hasPermission, isSuperAdmin } from "../store";
import { M1_PERMISSIONS } from "./access";
import type { ActivePage, NavSection, SessionUser } from "../types";

// Menu M1. Menu pengelolaan khusus super admin, kecuali Katalog hak akses yang juga
// terbuka untuk admin modul (akun yang memiliki iam.permission.submit).
export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Utama",
    superAdminOnly: true,
    items: [{ icon: LayoutDashboard, label: "Dashboard", to: "/admin", exact: true }],
  },
  {
    title: "Pengguna & akses",
    items: [
      { icon: Users, label: "Pengguna", to: "/admin/users", superAdminOnly: true },
      { icon: Shield, label: "Peran & hak akses", to: "/admin/roles", superAdminOnly: true },
      { icon: KeyRound, label: "Katalog hak akses", to: "/admin/permissions", permission: M1_PERMISSIONS.registrySubmit },
      { icon: FolderTree, label: "Divisi", to: "/admin/divisions", superAdminOnly: true },
      { icon: History, label: "Audit log", to: "/admin/audit-logs", superAdminOnly: true },
    ],
  },
];

/** Section dan item yang boleh dilihat pengguna ini; section kosong dibuang. */
export function visibleSections(user: SessionUser | null): NavSection[] {
  const admin = isSuperAdmin(user);
  return NAV_SECTIONS.filter((section) => !section.superAdminOnly || admin)
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => (!item.superAdminOnly || admin) && (!item.permission || hasPermission(user, item.permission))),
    }))
    .filter((section) => section.items.length > 0);
}

/** true bila pathname berada di bawah `to` (dengan batas "/": /admin/users ≠ /admin/users-baru). */
export function matchesPath(pathname: string, to: string, exact = false): boolean {
  if (pathname === to) return true;
  return !exact && pathname.startsWith(to.endsWith("/") ? to : `${to}/`);
}

/** Halaman aktif untuk breadcrumb, dari section yang sudah difilter. */
export function activePage(sections: NavSection[], pathname: string): ActivePage | null {
  for (const section of sections) {
    const item = section.items.find((it) => matchesPath(pathname, it.to, it.exact));
    if (item) return { section: section.title, label: item.label, to: item.to };
  }
  // Profil tidak ada di sidebar (dibuka dari menu akun di navbar).
  if (matchesPath(pathname, "/profile")) return { section: "Akun", label: "Profil saya", to: "/profile" };
  return null;
}
