// Peran global & katalog izin.

export interface Role {
  id: number;
  partner_id: number | null;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Permission {
  code: string;
  module: string;
  description: string;
  /** Nama singkat, mis. "Verify Vendor" (ada bila sumbernya Katalog Hak Akses). */
  name?: string;
}

export interface CreateRoleInput {
  code: string;
  name: string;
  description?: string;
  permission_codes: string[];
}

export interface RolePermissions {
  role_id: number;
  permission_codes: string[];
}

// Modal hanya untuk membuat peran; hak akses diatur di halaman /admin/roles/:id/permissions.
export type RoleDialog = { kind: "create" } | null;

export interface RoleForm {
  code: string;
  name: string;
  description: string;
}

// ---------- Halaman atur hak akses peran (matriks entitas × aksi per domain).

/** Satu baris matriks: entitas dalam satu domain, mis. `vendor` di domain `partner`. */
export interface PermissionMatrixRow {
  entity: string;
  /** aksi → hak akses dengan slug domain.entitas.aksi. */
  cells: Record<string, Permission>;
}

/** Satu domain beserta modul pemiliknya; kolom = aksi yang dipakai domain itu. */
export interface PermissionMatrixDomain {
  domain: string;
  module: string;
  moduleName: string;
  actions: string[];
  rows: PermissionMatrixRow[];
  /** Semua slug di domain ini (setelah filter), untuk hitungan & pilih semua. */
  codes: string[];
}

export interface PermissionChanges {
  added: string[];
  removed: string[];
}
