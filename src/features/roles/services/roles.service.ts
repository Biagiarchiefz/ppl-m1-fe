import { apiList, apiRequest } from "../../../services/api";
import { USE_PERMISSION_MOCK } from "../../../config/env";
import { listAssignablePermissions, mockRolePermissions } from "../../permissions/services/permissions.service";
import type { CreateRoleInput, ListResult, Permission, Role, RolePermissions } from "../../../types";

// [MOCK] Selama USE_PERMISSION_MOCK aktif, daftar hak akses di form peran diambil dari
// Katalog Hak Akses (slug yang sudah disetujui), bukan katalog izin lama backend.
// Backend M1 menolak kode di luar katalog lamanya (422 "Permission tidak terdaftar"),
// jadi peran tetap dibuat di backend asli, sedangkan penetapan hak aksesnya disimpan
// di registry tiruan sampai backend mendukung slug registry.

export function listRoles(params: { page?: number; per_page?: number; is_active?: boolean }) {
  return apiList<Role>("/roles", { ...params });
}

// Katalog izin; per_page maksimal 100.
export async function listPermissions(): Promise<ListResult<Permission>> {
  if (!USE_PERMISSION_MOCK) return apiList<Permission>("/permissions", { per_page: 100 });
  const data = (await listAssignablePermissions()).map((p) => ({ code: p.slug, module: p.module, name: p.name, description: p.description }));
  return { data, meta: { page: 1, per_page: data.length, total: data.length, total_pages: 1 } };
}

export async function createRole(input: CreateRoleInput) {
  if (!USE_PERMISSION_MOCK) return apiRequest<Role>("/roles", { method: "POST", body: input });
  const role = await apiRequest<Role>("/roles", { method: "POST", body: { ...input, permission_codes: [] } });
  await mockRolePermissions.set(role.id, role.code, input.permission_codes);
  return role;
}

export function getRolePermissions(id: number) {
  if (USE_PERMISSION_MOCK) return mockRolePermissions.get(id);
  return apiRequest<RolePermissions>(`/roles/${id}/permissions`);
}

// Mengganti seluruh daftar izin peran; array kosong menghapus semua izin.
export function setRolePermissions(role: Pick<Role, "id" | "code">, permissionCodes: string[]) {
  if (USE_PERMISSION_MOCK) return mockRolePermissions.set(role.id, role.code, permissionCodes);
  return apiRequest<RolePermissions>(`/roles/${role.id}/permissions`, {
    method: "PUT",
    body: { permission_codes: permissionCodes },
  });
}

export const roleKeys = {
  all: ["roles"] as const,
  list: (params: Parameters<typeof listRoles>[0]) => ["roles", "list", params] as const,
  permissions: ["roles", "permissions"] as const,
  rolePermissions: (id: number) => ["roles", "permissions", id] as const,
};
