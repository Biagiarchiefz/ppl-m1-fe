import { apiRequest } from "../../../services/api";
import { USE_PERMISSION_MOCK } from "../../../config/env";
import { mockAccessFor } from "../../permissions/services/permissions.service";
import type { LoginResult, Me } from "../../../types";

export function login(email: string, password: string) {
  return apiRequest<LoginResult>("/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

// token diisi saat dipanggil tepat setelah login, sebelum sesi disimpan.
// [MOCK /me] Backend belum mengirim `module` & `permissions`; selama mode contoh
// keduanya diisi dari registry hak akses tiruan (admin modul ditunjuk super admin).
export async function getMe(token?: string): Promise<Me> {
  const me = await apiRequest<Me>("/me", token ? { token } : {});
  if (!USE_PERMISSION_MOCK) return { ...me, module: me.module ?? null, permissions: me.permissions ?? [] };
  return { ...me, ...mockAccessFor(me.user_id, me.is_super_admin) };
}

// Token dikirim eksplisit karena sesi lokal langsung dihapus; auth: false agar
// 401 (token kedaluwarsa) tidak memicu logout/redirect ganda.
export function logout(token: string) {
  return apiRequest<null>("/auth/sessions/logout", { method: "POST", auth: false, token });
}

export function changePassword(oldPassword: string, newPassword: string, confirmPassword: string) {
  return apiRequest<{ changed_at: string }>("/auth/change-password", {
    method: "POST",
    body: { old_password: oldPassword, new_password: newPassword, confirm_password: confirmPassword },
  });
}

export const authKeys = {
  me: ["auth", "me"] as const,
};
