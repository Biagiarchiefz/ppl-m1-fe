import { useEffect } from "react";
import { useBreadcrumbStore } from "../store";
import type { BreadcrumbItem } from "../types";

/**
 * Dipakai halaman bertingkat untuk menambah ekor breadcrumb navbar, mis.
 * `usePageTrail([{ label: role.name }, { label: "Hak akses" }])` di /admin/roles/:id/permissions
 * → "Pengguna & akses › Peran & hak akses › Kasir Toko › Hak akses".
 * Ekor dibersihkan otomatis saat halaman ditinggalkan.
 */
export function usePageTrail(trail: BreadcrumbItem[]) {
  const setTrail = useBreadcrumbStore((s) => s.setTrail);
  const clear = useBreadcrumbStore((s) => s.clear);
  // Isi array dibandingkan lewat teks, agar array baru di tiap render tidak memicu update.
  const key = JSON.stringify(trail);

  useEffect(() => {
    setTrail(JSON.parse(key) as BreadcrumbItem[]);
  }, [key, setTrail]);

  useEffect(() => clear, [clear]);
}
