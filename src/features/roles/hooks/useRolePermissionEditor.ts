import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useBlocker } from "react-router";
import { getRolePermissions, listPermissions, listRoles, roleKeys, setRolePermissions } from "../services/roles.service";
import { getRegistryReference, permissionRegistryKeys } from "../../permissions/services/permissions.service";
import { ApiError, errorMessage } from "../../../services/api";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { toast } from "../../../store";
import type { Permission, PermissionChanges, PermissionMatrixDomain, Role } from "../../../types";

// ---------- Fungsi murni: menyusun matriks dari daftar slug domain.entitas.aksi.

// Aksi baca/tulis dasar ditaruh di kiri agar kolom antardomain mudah dibandingkan;
// aksi lain menyusul urut abjad.
const ACTION_ORDER = ["view", "create", "update", "delete"];
const byActionOrder = (a: string, b: string) => {
  const ia = ACTION_ORDER.indexOf(a);
  const ib = ACTION_ORDER.indexOf(b);
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return a.localeCompare(b);
};

/** Pecah slug: segmen pertama = domain, terakhir = aksi, sisanya = entitas. */
export function splitSlug(code: string) {
  const parts = code.split(".");
  return { domain: parts[0], entity: parts.slice(1, -1).join(".") || "-", action: parts[parts.length - 1] };
}

export function buildMatrix(permissions: Permission[], moduleNames: Map<string, string>): PermissionMatrixDomain[] {
  const domains = new Map<string, PermissionMatrixDomain>();
  for (const p of permissions) {
    const { domain, entity, action } = splitSlug(p.code);
    const group =
      domains.get(domain) ??
      { domain, module: p.module, moduleName: moduleNames.get(p.module) ?? p.module, actions: [], rows: [], codes: [] };
    domains.set(domain, group);
    if (!group.actions.includes(action)) group.actions.push(action);
    let row = group.rows.find((r) => r.entity === entity);
    if (!row) {
      row = { entity, cells: {} };
      group.rows.push(row);
    }
    row.cells[action] = p;
    group.codes.push(p.code);
  }
  return [...domains.values()]
    .map((d) => ({ ...d, actions: d.actions.sort(byActionOrder), rows: d.rows.sort((a, b) => a.entity.localeCompare(b.entity)) }))
    .sort((a, b) => a.moduleName.localeCompare(b.moduleName) || a.domain.localeCompare(b.domain));
}

export function diffPermissions(baseline: string[], selected: string[]): PermissionChanges {
  return {
    added: selected.filter((code) => !baseline.includes(code)).sort(),
    removed: baseline.filter((code) => !selected.includes(code)).sort(),
  };
}

// Centang sekelompok slug; bila semuanya sudah tercentang, kosongkan kelompok itu.
export function toggleGroup(selected: string[], codes: string[]) {
  const all = codes.every((code) => selected.includes(code));
  return all ? selected.filter((code) => !codes.includes(code)) : [...new Set([...selected, ...codes])];
}

// ---------- Memuat data halaman.

// Backend tidak punya GET /roles/{id}, jadi peran dicari dari daftar (per_page maksimal 100).
// Nama modul diambil dari registry; bila gagal, kode modul yang ditampilkan.
export function useRolePermissionsPage(roleId: number) {
  const roles = useQuery({
    queryKey: roleKeys.list({ page: 1, per_page: 100 }),
    queryFn: () => listRoles({ page: 1, per_page: 100 }),
    select: (result) => result.data.find((r) => r.id === roleId) ?? null,
  });
  const permissions = useQuery({ queryKey: roleKeys.permissions, queryFn: listPermissions, select: (result) => result.data });
  const assigned = useQuery({
    queryKey: roleKeys.rolePermissions(roleId),
    queryFn: () => getRolePermissions(roleId),
    select: (result) => result.permission_codes,
  });
  const reference = useQuery({ queryKey: permissionRegistryKeys.reference, queryFn: getRegistryReference });

  const role = roles.data;
  useEffect(() => {
    document.title = role ? `Hak akses ${role.name}` : "Atur hak akses peran";
  }, [role]);

  const error = errorMessage(roles.error ?? permissions.error ?? assigned.error);
  const loading = roles.isPending || permissions.isPending || assigned.isPending;

  return {
    role: role ?? null,
    notFound: !loading && !error && !role,
    permissions: permissions.data ?? [],
    initial: assigned.data ?? null,
    moduleNames: new Map((reference.data?.modules ?? []).map((m) => [m.code, m.name])),
    loading,
    error,
  };
}

// ---------- State editor (dirender setelah data termuat, agar nilai awal benar).

export function usePermissionEditor(role: Role, permissions: Permission[], initial: string[], moduleNames: Map<string, string>) {
  const [baseline, setBaseline] = useState(initial);
  const [selected, setSelected] = useState(initial);
  const [query, setQuery] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);
  const [showChanges, setShowChanges] = useState(false);
  const changes = diffPermissions(baseline, selected);
  const dirty = changes.added.length + changes.removed.length > 0;

  // Perubahan belum disimpan menahan semua perpindahan di dalam aplikasi: sidebar,
  // breadcrumb, tautan kembali, maupun tombol back browser. Pindah ke /login (logout)
  // dan perubahan query string di halaman yang sama tidak ditahan.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && nextLocation.pathname !== currentLocation.pathname && nextLocation.pathname !== "/login",
  );

  // Peringatan bawaan browser bila tab ditutup/dimuat ulang saat ada perubahan belum disimpan.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const needle = query.trim().toLowerCase();
  const visible = permissions.filter(
    (p) =>
      (!onlySelected || selected.includes(p.code)) &&
      (needle === "" || [p.code, p.name ?? "", p.description].some((text) => text.toLowerCase().includes(needle))),
  );
  const allDomains = buildMatrix(permissions, moduleNames);

  const mutation = useApiMutation(
    (codes: string[]) => setRolePermissions(role, codes),
    // Jumlah "dipakai N peran" di Katalog Hak Akses ikut berubah.
    [roleKeys.all, permissionRegistryKeys.all],
  );

  async function save() {
    try {
      await mutation.mutateAsync(selected);
      setBaseline(selected);
      setShowChanges(false);
      toast.success(`Hak akses peran ${role.name} disimpan.`);
    } catch {
      // Pesan galat dibaca dari mutation.error.
    }
  }

  // 422 dari backend menyebut field permission_codes (slug belum disetujui/duplikat).
  const saveError = mutation.error instanceof ApiError ? (mutation.error.fields?.permission_codes ?? mutation.error.message) : errorMessage(mutation.error);

  return {
    selected,
    isSelected: (code: string) => selected.includes(code),
    toggle: (code: string) => setSelected((current) => toggleGroup(current, [code])),
    toggleMany: (codes: string[]) => setSelected((current) => toggleGroup(current, codes)),
    reset: () => setSelected(baseline),
    query,
    setQuery,
    onlySelected,
    setOnlySelected,
    hasFilter: needle !== "" || onlySelected,
    /** Domain setelah pencarian/filter (isi halaman). */
    domains: buildMatrix(visible, moduleNames),
    /** Semua domain, untuk navigasi dan hitungan x/y. */
    allDomains,
    countIn: (codes: string[]) => codes.filter((code) => selected.includes(code)).length,
    changes,
    dirty,
    showChanges,
    setShowChanges,
    /** true = ada perpindahan halaman yang menunggu konfirmasi. */
    leaving: blocker.state === "blocked",
    confirmLeave: () => blocker.proceed?.(),
    cancelLeave: () => blocker.reset?.(),
    save,
    saving: mutation.isPending,
    saveError,
    /** Nama & deskripsi untuk daftar perubahan. */
    describe: (code: string) => permissions.find((p) => p.code === code),
  };
}
