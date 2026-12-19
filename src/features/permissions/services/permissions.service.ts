import { apiList, apiRequest } from "../../../services/api";
import { USE_PERMISSION_MOCK } from "../../../config/env";
import * as mock from "./permissions.mock";
import type {
  CreateDomainInput,
  CreateModuleInput,
  DomainStatus,
  PermissionDomainRecord,
  PermissionRegistrationPayload,
  PermissionRegistrationResult,
  PermissionActionRecord,
  PermissionRegistryFilter,
  ProposeActionInput,
  RegisteredPermission,
  RegistryReference,
  UpdateModuleInput,
  UpdatePermissionInput,
} from "../../../types";

// Registry hak akses backend M1 (OpenAPI v1.4.0, tag "Permission Registry"). Selama
// USE_PERMISSION_MOCK aktif, semua fungsi memakai permissions.mock.ts. Backend menolak
// (403) bila admin modul mengubah data modul lain; penyembunyian tombol di UI hanya tampilan.
const BASE = "/permission-registry";
const enc = encodeURIComponent;

// ---------- Data acuan & daftar hak akses.

/** Modul, domain, aksi (standar + kustom), dan index slug: kecil, tanpa paginasi. */
export function getRegistryReference() {
  if (USE_PERMISSION_MOCK) return mock.reference();
  return apiRequest<RegistryReference>(`${BASE}/reference`);
}

export function listRegisteredPermissions(filter: PermissionRegistryFilter) {
  if (USE_PERMISSION_MOCK) return mock.list(filter);
  return apiList<RegisteredPermission>(`${BASE}/permissions`, { ...filter });
}

// ---------- Hak akses.

// Payload Bagian 4.2; tambah satu hak akses juga dikirim dalam bentuk ini.
// Aksi kustom yang belum dikenal otomatis diajukan dan hak aksesnya berstatus `pending`.
export function registerPermissions(payload: PermissionRegistrationPayload) {
  if (USE_PERMISSION_MOCK) return mock.register(payload);
  return apiRequest<PermissionRegistrationResult>(`${BASE}/permissions`, { method: "POST", body: payload });
}

// Hanya nama & deskripsi yang boleh diubah; slug adalah identitas global (Bagian 4.5).
export function updatePermission(slug: string, input: UpdatePermissionInput) {
  if (USE_PERMISSION_MOCK) return mock.update(slug, input);
  return apiRequest<RegisteredPermission>(`${BASE}/permissions/${enc(slug)}`, { method: "PATCH", body: input });
}

export function deletePermission(slug: string) {
  if (USE_PERMISSION_MOCK) return mock.remove(slug);
  return apiRequest<null>(`${BASE}/permissions/${enc(slug)}`, { method: "DELETE" });
}

// ---------- Domain (MVP: langsung aktif bila lolos validasi; super admin bisa menangguhkan).

export function createDomain(input: CreateDomainInput) {
  if (USE_PERMISSION_MOCK) return mock.createDomain(input);
  return apiRequest<PermissionDomainRecord>(`${BASE}/domains`, { method: "POST", body: input });
}

export function setDomainStatus(code: string, status: DomainStatus) {
  if (USE_PERMISSION_MOCK) return mock.setDomainStatus(code, status);
  return apiRequest<null>(`${BASE}/domains/${enc(code)}/status`, { method: "PATCH", body: { status } });
}

// ---------- Aksi kustom: diusulkan modul, ditinjau super admin.

// Usulan eksplisit dari tab Aksi, termasuk mengajukan ulang aksi yang ditolak (status kembali
// pending, deskripsi diganti). Aksi baru juga bisa diusulkan lewat registrasi hak akses
// (form "Usulkan aksi baru" atau impor JSON dengan `action_description`).
export function proposeAction(input: ProposeActionInput) {
  if (USE_PERMISSION_MOCK) return mock.proposeAction(input);
  return apiRequest<PermissionActionRecord>(`${BASE}/actions`, { method: "POST", body: input });
}

// Khusus super admin.

export function reviewAction(code: string, decision: "approve" | "reject") {
  if (USE_PERMISSION_MOCK) return mock.reviewAction(code, decision);
  return apiRequest<null>(`${BASE}/actions/${enc(code)}/${decision}`, { method: "POST" });
}

/** Menyetujui atau menolak hak akses yang diajukan admin modul. */
export function reviewPermission(slug: string, decision: "approve" | "reject") {
  if (USE_PERMISSION_MOCK) return mock.reviewPermission(slug, decision);
  return apiRequest<null>(`${BASE}/permissions/${enc(slug)}/${decision}`, { method: "POST" });
}

// ---------- Modul pengaju (khusus super admin).

// `adminName` hanya dipakai data contoh; backend mengambil nama dari tabel pengguna.
export function createModule(input: CreateModuleInput, adminName: string | null) {
  if (USE_PERMISSION_MOCK) return mock.createModule(input, adminName);
  return apiRequest<null>(`${BASE}/modules`, { method: "POST", body: input });
}

export function updateModule(code: string, input: UpdateModuleInput, adminName: string | null) {
  if (USE_PERMISSION_MOCK) return mock.updateModule(code, input, adminName);
  return apiRequest<null>(`${BASE}/modules/${enc(code)}`, { method: "PATCH", body: input });
}

// ---------- Hak akses untuk form peran.

/** Hak akses berstatus disetujui (hanya ini yang boleh dipasang ke peran). */
export function listAssignablePermissions() {
  if (USE_PERMISSION_MOCK) return mock.assignable();
  return apiList<RegisteredPermission>(`${BASE}/permissions`, { status: "approved", per_page: 100 }).then((r) => r.data);
}

// [MOCK] Backend M1 baru menerima kode dari katalog izin lamanya, jadi selama mode contoh
// penetapan hak akses peran disimpan di registry tiruan (dipakai roles.service).
export const mockRolePermissions = { get: mock.getRolePermissions, set: mock.setRolePermissions };

// ---------- [MOCK /me] dipakai auth.service selama backend belum mengirim module & permissions.

export const mockAccessFor = mock.accessFor;

export const permissionRegistryKeys = {
  all: ["permission-registry"] as const,
  reference: ["permission-registry", "reference"] as const,
  list: (filter: PermissionRegistryFilter) => ["permission-registry", "list", filter] as const,
};
