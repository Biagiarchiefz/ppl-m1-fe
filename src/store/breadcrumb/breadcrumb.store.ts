import { create } from "zustand";
import type { BreadcrumbState } from "../../types";

// Ekor breadcrumb halaman bertingkat (mis. /admin/roles/3/permissions). Navbar merangkainya
// di belakang "grup › menu". Diisi dan dibersihkan lewat hook usePageTrail, bukan langsung.
export const useBreadcrumbStore = create<BreadcrumbState>((set) => ({
  trail: [],
  setTrail: (trail) => set({ trail }),
  clear: () => set({ trail: [] }),
}));
