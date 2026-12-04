import { useQuery } from "@tanstack/react-query";
import { getRegistryReference, permissionRegistryKeys } from "../services/permissions.service";
import { errorMessage } from "../../../services/api";
import { hasPermission, isSuperAdmin, selectUser, useAuthStore } from "../../../store";
import { M1_PERMISSIONS } from "../../../config/access";
import type { RegistryContext, RegistryReference } from "../../../types";

const EMPTY: RegistryReference = { modules: [], domains: [], actions: [], permissions: [] };

export function toContext(reference: RegistryReference): RegistryContext {
  return {
    domains: reference.domains,
    actions: reference.actions,
    existingSlugs: new Set(reference.permissions.map((p) => p.slug)),
  };
}

export interface RegistryAccess {
  isSuper: boolean;
  /** Modul milik admin modul; null untuk super admin. */
  ownModule: string | null;
  canManage: boolean;
  /** Boleh mengubah data milik modul ini? (hanya tampilan; backend tetap menegakkan) */
  canEdit: (module: string) => boolean;
}

// Siapa yang sedang login: super admin (semua modul) atau admin satu modul.
export function useRegistryAccess(): RegistryAccess {
  const user = useAuthStore(selectUser);
  const isSuper = isSuperAdmin(user);
  const ownModule = isSuper ? null : (user?.module ?? null);
  return {
    isSuper,
    ownModule,
    canManage: hasPermission(user, M1_PERMISSIONS.registryManage),
    canEdit: (module) => isSuper || module === ownModule,
  };
}

// Modul, domain, aksi, dan index slug untuk validasi & dropdown. Di-cache TanStack Query
// dan disegarkan oleh setiap mutation (permissionRegistryKeys.all).
export function useRegistryReference() {
  const { data, error, isPending } = useQuery({ queryKey: permissionRegistryKeys.reference, queryFn: getRegistryReference });
  const reference = data ?? EMPTY;
  return { reference, ctx: toContext(reference), loading: isPending, error: errorMessage(error) };
}
