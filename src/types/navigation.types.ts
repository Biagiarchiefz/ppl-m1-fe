import type { LucideIcon } from "lucide-react";

// Menu sidebar AdminLayout (lihat src/config/navigation.ts).

export interface NavItem {
  icon: LucideIcon;
  label: string;
  to: string;
  superAdminOnly?: boolean; // tampil hanya untuk super admin
  permission?: string; // tampil hanya bila akun memiliki slug hak akses ini
  exact?: boolean; // aktif hanya bila path persis sama (mis. /admin)
}

export interface NavSection {
  title: string;
  // true: seluruh item di section ini khusus super admin.
  superAdminOnly?: boolean;
  items: NavItem[];
}

// Halaman aktif untuk breadcrumb navbar.
export interface ActivePage {
  section: string;
  label: string;
  /** Alamat menu aktif; jadi tautan breadcrumb saat pengguna berada di halaman turunannya. */
  to: string;
}

/** Satu langkah breadcrumb; `to` kosong = halaman saat ini atau label tanpa tautan. */
export interface BreadcrumbItem {
  label: string;
  to?: string;
}

// Isi store `useBreadcrumbStore`: ekor breadcrumb dari halaman bertingkat.
export interface BreadcrumbState {
  /** Langkah setelah menu aktif, mis. [Kasir Toko, Hak akses]. Kosong di halaman biasa. */
  trail: BreadcrumbItem[];
  setTrail: (trail: BreadcrumbItem[]) => void;
  clear: () => void;
}
