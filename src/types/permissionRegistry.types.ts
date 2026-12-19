import type { LucideIcon } from "lucide-react";
// Katalog & registrasi hak akses lintas modul (Kontrak Standar Slug RBAC v1.1).
// Berbeda dari `Permission` (role.types.ts) yang merupakan katalog izin lama M1.
//
// Alur MVP: super admin membuat modul pengaju + menunjuk admin modul. Admin modul
// mendaftarkan domain bisnis miliknya (langsung aktif bila lolos validasi), lalu
// hak akses. Aksi standar langsung disetujui; aksi kustom menunggu persetujuan super admin.

export type PermissionStatus = "approved" | "pending" | "rejected";
export type DomainStatus = "active" | "suspended";
export type ActionStatus = "approved" | "pending" | "rejected";

/** Modul/tim pengaju yang memiliki domain dan hak akses. */
export interface PermissionModule {
  code: string;
  name: string;
  admin_user_id: number | null;
  admin_name: string | null;
  domain_count: number;
  permission_count: number;
  created_at: string;
}

/** Domain bisnis (segmen pertama slug), dimiliki tepat satu modul. */
export interface PermissionDomainRecord {
  code: string;
  name: string;
  description: string | null;
  module: string;
  status: DomainStatus;
  permission_count: number;
  created_at: string;
}

/** Aksi (segmen ketiga slug): kosakata standar kontrak atau aksi kustom usulan modul. */
export interface PermissionActionRecord {
  code: string;
  description: string;
  is_standard: boolean;
  /** Modul pengusul; null untuk aksi standar. */
  module: string | null;
  status: ActionStatus;
  permission_count: number;
}

/** Satu hak akses yang terdaftar. Hanya yang `approved` boleh masuk klaim JWT. */
export interface RegisteredPermission {
  slug: string;
  name: string;
  description: string;
  domain: string;
  module: string;
  status: PermissionStatus;
  /** Jumlah peran yang memakai hak akses ini; > 0 berarti tidak boleh dihapus (Bagian 4.5 no. 5). */
  role_count: number;
  created_at: string;
  updated_at: string;
}

export interface PermissionIndexItem {
  slug: string;
  domain: string;
  module: string;
  status: PermissionStatus;
}

/** Data acuan registry (kecil, tanpa paginasi): validasi form, dropdown, dan tab Domain/Aksi/Modul. */
export interface RegistryReference {
  modules: PermissionModule[];
  domains: PermissionDomainRecord[];
  actions: PermissionActionRecord[];
  permissions: PermissionIndexItem[];
}

/** Satu entri payload registrasi (Bagian 4.2). `action_description` hanya untuk aksi kustom baru. */
export interface PermissionEntry {
  slug: string;
  name: string;
  description: string;
  domain: string;
  action_description?: string;
}

export interface PermissionRegistrationPayload {
  version: string;
  module: string;
  permissions: PermissionEntry[];
}

export interface PermissionRegistrationResult {
  registered: RegisteredPermission[];
}

export interface PermissionRegistryFilter {
  page: number;
  per_page: number;
  q?: string;
  domain?: string;
  module?: string;
  status?: string;
}

export interface UpdatePermissionInput {
  name: string;
  description: string;
}

export interface CreateDomainInput {
  module: string;
  code: string;
  name: string;
  description: string | null;
}

/** Usulan aksi kustom dari tab Aksi; berstatus menunggu sampai disetujui super admin. */
export interface ProposeActionInput {
  module: string;
  code: string;
  description: string;
}

export interface ActionForm {
  module: string;
  code: string;
  description: string;
}

export interface CreateModuleInput {
  code: string;
  name: string;
  admin_user_id: number | null;
}

export interface UpdateModuleInput {
  name: string;
  admin_user_id: number | null;
}

// ---------- State halaman & form.

export type RegistryTab = "permissions" | "domains" | "actions" | "modules";

/** Kartu pemilih bagian di halaman Katalog Hak Akses. */
export interface RegistryTabItem {
  value: RegistryTab;
  label: string;
  /** Penjelasan singkat sesuai peran (admin modul / super admin). */
  description: string;
  icon: LucideIcon;
  /** Jumlah yang perlu perhatian, mis. { count: 3, label: "menunggu" }. */
  badge: { count: number; label: string } | null;
}

/** Keputusan super admin atas ajuan (hak akses atau aksi kustom). */
export type ReviewDecision = "approve" | "reject";

export type PermissionDialog =
  | { kind: "create" }
  | { kind: "import" }
  | { kind: "edit"; permission: RegisteredPermission }
  | { kind: "delete"; permission: RegisteredPermission }
  | { kind: "review"; permission: RegisteredPermission }
  | null;

export type DomainDialog = { kind: "create" } | { kind: "toggle"; domain: PermissionDomainRecord } | null;

export type ActionDialog =
  | { kind: "propose"; resubmit?: PermissionActionRecord } // resubmit = ajukan ulang aksi yang ditolak
  | { kind: "review"; action: PermissionActionRecord }
  | null;

export type ModuleDialog = { kind: "create" } | { kind: "edit"; module: PermissionModule } | null;

/** Form tambah satu hak akses; slug disusun dari domain + entity + action. */
export interface PermissionForm {
  module: string;
  domain: string;
  entity: string;
  action: string;
  /**
   * true bila pengguna sengaja memilih "Usulkan aksi baru" di combobox. Aksi yang belum
   * dikenal tanpa flag ini ditolak, agar salah ketik tidak berubah menjadi usulan aksi.
   */
  proposeAction: boolean;
  /** Wajib hanya bila aksi kustom baru. */
  actionDescription: string;
  name: string;
  description: string;
}

export interface DomainForm {
  module: string;
  code: string;
  name: string;
  description: string;
}

export interface ModuleForm {
  code: string;
  name: string;
  /** "" = belum ada admin. */
  adminUserId: string;
}

// ---------- Hasil validasi kontrak.

export type ContractIssueLevel = "error" | "warning";

export interface ContractIssue {
  level: ContractIssueLevel;
  message: string;
}

/** Konteks validasi: domain & aksi yang sudah terdaftar serta slug yang sudah dipakai. */
export interface RegistryContext {
  domains: PermissionDomainRecord[];
  actions: PermissionActionRecord[];
  existingSlugs: Set<string>;
}

export interface ValidatedEntry {
  index: number;
  entry: PermissionEntry;
  issues: ContractIssue[];
}

export interface PayloadValidation {
  issues: ContractIssue[];
  payload: PermissionRegistrationPayload | null;
  entries: ValidatedEntry[];
}
