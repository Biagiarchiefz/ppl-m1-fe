// Backend tiruan registry hak akses selama endpoint asli belum tersedia (aktif bila
// USE_PERMISSION_MOCK, lihat src/config/env.ts). Data disimpan di localStorage browser
// ini, jadi demo admin modul harus login di browser yang sama dengan super admin.
// Aturan otorisasi di sini meniru yang WAJIB ditegakkan backend: admin modul hanya
// boleh mengubah data modulnya sendiri. Hapus berkas ini setelah backend siap.
import { ApiError } from "../../../services/api";
import { useAuthStore } from "../../../store";
import { M1_PERMISSIONS } from "../../../config/access";
import { codeIssues, entryIssues, firstError, hasError, isApprovedAction, moduleDomainIssue, newActionIssues, newDomainIssues, STANDARD_ACTIONS } from "../contract";
import type {
  ActionStatus,
  CreateDomainInput,
  CreateModuleInput,
  DomainStatus,
  ListResult,
  PermissionActionRecord,
  PermissionDomainRecord,
  PermissionModule,
  PermissionRegistrationPayload,
  PermissionRegistrationResult,
  PermissionRegistryFilter,
  ProposeActionInput,
  RegisteredPermission,
  RegistryContext,
  RegistryReference,
  UpdateModuleInput,
  UpdatePermissionInput,
} from "../../../types";

const STORAGE_KEY = "mock_permission_registry_v2";
const LATENCY_MS = 300;

interface StoredModule {
  code: string;
  name: string;
  admin_user_id: number | null;
  admin_name: string | null;
  created_at: string;
}
type StoredDomain = Omit<PermissionDomainRecord, "permission_count">;
interface StoredAction {
  code: string;
  description: string;
  module: string;
  status: ActionStatus;
}
/** Hak akses yang dipasang pada peran (peran-nya sendiri ada di backend asli M1). */
interface StoredRolePermissions {
  role_id: number;
  role_code: string;
  permission_codes: string[];
}
interface Db {
  modules: StoredModule[];
  domains: StoredDomain[];
  actions: StoredAction[]; // hanya aksi kustom; aksi standar dari kontrak
  permissions: RegisteredPermission[];
  role_permissions: StoredRolePermissions[];
}

const SEED_TIME = "2026-11-20T08:00:00.000Z";
const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
const nowIso = () => new Date().toISOString();

type SeedPermission = [slug: string, name: string, description: string, module: string, status?: RegisteredPermission["status"]];

// M1 sendiri + satu modul contoh (Bagian 4.2) termasuk satu aksi kustom yang menunggu persetujuan.
const SEED_PERMISSIONS: SeedPermission[] = [
  ["iam.user.view", "View User", "Melihat daftar dan detail pengguna", "identity-access"],
  ["iam.user.create", "Create User", "Menambahkan akun pengguna baru", "identity-access"],
  ["iam.user.edit", "Edit User", "Mengubah data akun pengguna", "identity-access"],
  ["iam.role.view", "View Role", "Melihat daftar peran", "identity-access"],
  ["iam.role.assign", "Assign Role", "Menetapkan peran ke pengguna", "identity-access"],
  ["iam.audit-log.view", "View Audit Log", "Melihat jejak audit aktivitas", "identity-access"],
  [M1_PERMISSIONS.registrySubmit, "Submit Permission", "Mendaftarkan domain & hak akses milik modul sendiri", "identity-access"],
  [M1_PERMISSIONS.registryManage, "Manage Permission", "Mengelola modul pengaju dan menyetujui aksi kustom", "identity-access"],
  ["partner.vendor.view", "View Vendor", "Melihat daftar dan detail data vendor", "partner-management"],
  ["partner.vendor.verify", "Verify Vendor", "Melakukan verifikasi data vendor", "partner-management"],
  ["partner.vendor.approve", "Approve Vendor", "Memberikan persetujuan pendaftaran vendor", "partner-management"],
  ["partner.vendor.blacklist", "Blacklist Vendor", "Memasukkan vendor ke daftar hitam", "partner-management", "pending"],
];

function seed(): Db {
  return {
    modules: [
      { code: "identity-access", name: "Identity & Access (M1)", admin_user_id: null, admin_name: null, created_at: SEED_TIME },
      { code: "partner-management", name: "Manajemen Mitra (contoh)", admin_user_id: null, admin_name: null, created_at: SEED_TIME },
    ],
    domains: [
      { code: "iam", name: "Identity & Access Management", description: "Autentikasi, akun, peran, audit log", module: "identity-access", status: "active", created_at: SEED_TIME },
      { code: "partner", name: "Partner", description: "Kemitraan dan verifikasi vendor", module: "partner-management", status: "active", created_at: SEED_TIME },
    ],
    actions: [{ code: "blacklist", description: "Memasukkan ke daftar hitam", module: "partner-management", status: "pending" }],
    permissions: SEED_PERMISSIONS.map(([slug, name, description, module, status = "approved"]) => ({
      slug,
      name,
      description,
      domain: slug.split(".")[0],
      module,
      status,
      role_count: 0, // dihitung dari role_permissions saat dibaca
      created_at: SEED_TIME,
      updated_at: SEED_TIME,
    })),
    role_permissions: [],
  };
}

function load(): Db {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const db = JSON.parse(raw) as Db;
      db.role_permissions ??= []; // data versi sebelumnya belum punya field ini
      return db;
    }
  } catch {
    // Data rusak: mulai lagi dari data awal.
  }
  const initial = seed();
  save(initial);
  return initial;
}

function save(db: Db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

// ---------- Otorisasi tiruan (yang nanti dijaga backend dari JWT).

const forbidden = (message: string) => new ApiError(403, "FORBIDDEN", message, null);

function actor() {
  const user = useAuthStore.getState().user;
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Sesi berakhir", null);
  return { isSuper: user.is_super_admin, module: user.module };
}

function requireSuper() {
  if (!actor().isSuper) throw forbidden("Hanya super admin yang boleh melakukan aksi ini");
}

function requireModule(module: string) {
  const me = actor();
  if (!me.isSuper && me.module !== module) throw forbidden(`Anda hanya boleh mengelola data modul ${me.module ?? "-"}`);
}

function validationError(fields: Record<string, string>, message = "Data tidak sesuai kontrak hak akses") {
  return new ApiError(422, "VALIDATION_ERROR", message, fields);
}

// ---------- Bentuk respons (jumlah dihitung saat dibaca).

/** Jumlah peran yang memakai slug ini, dari penetapan hak akses peran. */
const roleCount = (db: Db, slug: string) => db.role_permissions.filter((r) => r.permission_codes.includes(slug)).length;
const withUsage = (db: Db, p: RegisteredPermission): RegisteredPermission => ({ ...p, role_count: roleCount(db, p.slug) });

function actionRecords(db: Db): PermissionActionRecord[] {
  const count = (code: string) => db.permissions.filter((p) => p.slug.split(".")[2] === code).length;
  return [
    ...STANDARD_ACTIONS.map((a) => ({ ...a, is_standard: true, module: null, status: "approved" as const, permission_count: count(a.code) })),
    ...db.actions.map((a) => ({ ...a, is_standard: false, permission_count: count(a.code) })),
  ];
}

function context(db: Db): RegistryContext {
  return {
    domains: db.domains.map((d) => ({ ...d, permission_count: 0 })),
    actions: actionRecords(db),
    existingSlugs: new Set(db.permissions.map((p) => p.slug)),
  };
}

export async function reference(): Promise<RegistryReference> {
  await delay();
  const db = load();
  const modules: PermissionModule[] = db.modules.map((m) => ({
    ...m,
    domain_count: db.domains.filter((d) => d.module === m.code).length,
    permission_count: db.permissions.filter((p) => p.module === m.code).length,
  }));
  return {
    modules,
    domains: db.domains.map((d) => ({ ...d, permission_count: db.permissions.filter((p) => p.domain === d.code).length })),
    actions: actionRecords(db),
    permissions: db.permissions.map(({ slug, domain, module, status }) => ({ slug, domain, module, status })),
  };
}

export async function list(filter: PermissionRegistryFilter): Promise<ListResult<RegisteredPermission>> {
  await delay();
  const q = filter.q?.toLowerCase() ?? "";
  const db = load();
  const rows = db.permissions
    .map((p) => withUsage(db, p))
    .filter((p) => !filter.domain || p.domain === filter.domain)
    .filter((p) => !filter.module || p.module === filter.module)
    .filter((p) => !filter.status || p.status === filter.status)
    .filter((p) => !q || [p.slug, p.name, p.description].some((text) => text.toLowerCase().includes(q)))
    .sort((a, b) => a.slug.localeCompare(b.slug));
  const start = (filter.page - 1) * filter.per_page;
  return {
    data: rows.slice(start, start + filter.per_page),
    meta: { page: filter.page, per_page: filter.per_page, total: rows.length, total_pages: Math.ceil(rows.length / filter.per_page) },
  };
}

// ---------- Hak akses.

// Atomik: satu entri gagal = seluruh payload ditolak (dikembalikan untuk diperbaiki, Bagian 5.3).
export async function register(payload: PermissionRegistrationPayload): Promise<PermissionRegistrationResult> {
  await delay();
  requireModule(payload.module);
  const db = load();
  if (!db.modules.some((m) => m.code === payload.module)) throw validationError({ module: `Modul "${payload.module}" belum terdaftar` });

  const ctx = context(db);
  const fields: Record<string, string> = {};
  const seen = new Set<string>();
  payload.permissions.forEach((entry, i) => {
    const problems = entryIssues(entry, ctx, payload.module, seen);
    seen.add(entry.slug);
    if (hasError(problems)) fields[`permissions.${i}.slug`] = problems.filter((p) => p.level === "error").map((p) => p.message).join("; ");
  });
  if (Object.keys(fields).length > 0) {
    const duplicate = Object.values(fields).some((m) => m.includes("sudah terdaftar"));
    if (duplicate) throw new ApiError(409, "PERMISSION_CONFLICT", "Sebagian slug sudah terdaftar", fields);
    throw validationError(fields, "Payload tidak sesuai kontrak hak akses");
  }

  const timestamp = nowIso();
  const registered = payload.permissions.map((entry): RegisteredPermission => {
    const action = entry.slug.split(".")[2];
    // Aksi kustom yang belum dikenal diajukan otomatis ke super admin.
    if (!isApprovedAction(action, ctx) && !db.actions.some((a) => a.code === action)) {
      db.actions.push({ code: action, description: entry.action_description?.trim() || "Diusulkan lewat registrasi hak akses", module: payload.module, status: "pending" });
    }
    return {
      slug: entry.slug,
      name: entry.name.trim(),
      description: entry.description.trim(),
      domain: entry.domain,
      module: payload.module,
      // Hanya super admin yang langsung disetujui; ajuan admin modul menunggu persetujuan.
      status: actor().isSuper && isApprovedAction(action, ctx) ? "approved" : "pending",
      role_count: 0,
      created_at: timestamp,
      updated_at: timestamp,
    };
  });
  db.permissions.push(...registered);
  save(db);
  return { registered };
}

function findPermission(db: Db, slug: string) {
  const item = db.permissions.find((p) => p.slug === slug);
  if (!item) throw new ApiError(404, "NOT_FOUND", "Hak akses tidak ditemukan", null);
  return item;
}

export async function update(slug: string, input: UpdatePermissionInput): Promise<RegisteredPermission> {
  await delay();
  const db = load();
  const target = findPermission(db, slug);
  requireModule(target.module);
  Object.assign(target, { name: input.name.trim(), description: input.description.trim(), updated_at: nowIso() });
  save(db);
  return withUsage(db, target);
}

export async function remove(slug: string): Promise<null> {
  await delay();
  const db = load();
  const target = findPermission(db, slug);
  requireModule(target.module);
  const used = roleCount(db, slug);
  if (used > 0) {
    throw new ApiError(409, "PERMISSION_IN_USE", `Hak akses masih dipakai ${used} peran; cabut dari peran terlebih dahulu`, null);
  }
  db.permissions = db.permissions.filter((p) => p.slug !== slug);
  save(db);
  return null;
}

// ---------- Domain (MVP: langsung aktif bila lolos validasi).

export async function createDomain(input: CreateDomainInput): Promise<PermissionDomainRecord> {
  await delay();
  requireModule(input.module);
  const db = load();
  if (!db.modules.some((m) => m.code === input.module)) throw validationError({ module: `Modul "${input.module}" belum terdaftar` });
  const owned = moduleDomainIssue(input.module, context(db));
  if (owned) throw validationError({ code: owned.message });
  const problem = firstError(newDomainIssues(input.code, context(db)));
  if (problem) throw validationError({ code: problem });
  if (input.name.trim() === "") throw validationError({ name: "Nama domain wajib diisi" });

  const domain: StoredDomain = { ...input, name: input.name.trim(), status: "active", created_at: nowIso() };
  db.domains.push(domain);
  save(db);
  return { ...domain, permission_count: 0 };
}

export async function setDomainStatus(code: string, status: DomainStatus): Promise<null> {
  await delay();
  requireSuper();
  const db = load();
  const domain = db.domains.find((d) => d.code === code);
  if (!domain) throw new ApiError(404, "NOT_FOUND", "Domain tidak ditemukan", null);
  domain.status = status;
  save(db);
  return null;
}

// ---------- Aksi kustom.

export async function proposeAction(input: ProposeActionInput): Promise<PermissionActionRecord> {
  await delay();
  requireModule(input.module);
  const db = load();
  if (!db.modules.some((m) => m.code === input.module)) throw validationError({ module: `Modul "${input.module}" belum terdaftar` });
  const problem = firstError(newActionIssues(input.code, { actions: actionRecords(db) }));
  if (problem) throw validationError({ code: problem });
  if (input.description.trim() === "") throw validationError({ description: "Arti aksi wajib diisi" });
  // Aksi yang pernah ditolak diajukan ulang: status kembali pending dan deskripsinya diganti.
  const rejected = db.actions.find((a) => a.code === input.code && a.status === "rejected");
  const action: StoredAction = rejected ?? { code: input.code, description: "", module: input.module, status: "pending" };
  action.description = input.description.trim();
  action.status = "pending";
  if (!rejected) db.actions.push(action);
  save(db);
  return { ...action, is_standard: false, permission_count: 0 };
}

// Menyetujui/menolak aksi ikut mengubah status hak akses yang menunggu aksi tersebut.
export async function reviewAction(code: string, decision: "approve" | "reject"): Promise<null> {
  await delay();
  requireSuper();
  const db = load();
  const action = db.actions.find((a) => a.code === code);
  if (!action) throw new ApiError(404, "NOT_FOUND", "Aksi kustom tidak ditemukan", null);
  action.status = decision === "approve" ? "approved" : "rejected";
  // Aksi ditolak → hak akses yang memakainya ikut ditolak. Aksi disetujui → hak akses
  // tetap menunggu persetujuannya sendiri.
  if (action.status === "rejected") {
    db.permissions
      .filter((p) => p.slug.split(".")[2] === code && p.status === "pending")
      .forEach((p) => {
        p.status = "rejected";
        p.updated_at = nowIso();
      });
  }
  save(db);
  return null;
}

export async function reviewPermission(slug: string, decision: "approve" | "reject"): Promise<null> {
  await delay();
  requireSuper();
  const db = load();
  const permission = db.permissions.find((p) => p.slug === slug);
  if (!permission) throw new ApiError(404, "NOT_FOUND", "Hak akses tidak ditemukan", null);
  if (permission.status !== "pending") throw new ApiError(409, "PERMISSION_ALREADY_REVIEWED", "Hak akses ini sudah ditinjau", null);
  const action = slug.split(".")[2];
  if (decision === "approve" && !isApprovedAction(action, context(db))) {
    throw new ApiError(409, "ACTION_NOT_APPROVED", `Aksi kustom "${action}" belum disetujui; setujui aksinya dulu di tab Aksi`, null);
  }
  permission.status = decision === "approve" ? "approved" : "rejected";
  permission.updated_at = nowIso();
  save(db);
  return null;
}

// ---------- Modul pengaju (khusus super admin).

function checkAdmin(db: Db, adminUserId: number | null, exceptModule: string | null) {
  if (adminUserId === null) return;
  const other = db.modules.find((m) => m.admin_user_id === adminUserId && m.code !== exceptModule);
  if (other) throw validationError({ admin_user_id: `Akun ini sudah menjadi admin modul ${other.code}` });
}

// `adminName` hanya untuk data contoh; backend asli mengambil nama dari tabel pengguna.
export async function createModule(input: CreateModuleInput, adminName: string | null): Promise<null> {
  await delay();
  requireSuper();
  const db = load();
  const problem = firstError(codeIssues(input.code, "Kode modul"));
  if (problem) throw validationError({ code: problem });
  if (db.modules.some((m) => m.code === input.code)) throw validationError({ code: "Kode modul sudah dipakai" });
  checkAdmin(db, input.admin_user_id, null);
  db.modules.push({ ...input, name: input.name.trim(), admin_name: adminName, created_at: nowIso() });
  save(db);
  return null;
}

export async function updateModule(code: string, input: UpdateModuleInput, adminName: string | null): Promise<null> {
  await delay();
  requireSuper();
  const db = load();
  const module = db.modules.find((m) => m.code === code);
  if (!module) throw new ApiError(404, "NOT_FOUND", "Modul tidak ditemukan", null);
  checkAdmin(db, input.admin_user_id, code);
  Object.assign(module, { name: input.name.trim(), admin_user_id: input.admin_user_id, admin_name: adminName });
  save(db);
  return null;
}

// ---------- Hak akses peran (pengganti katalog izin lama backend selama mode contoh).

/** Hak akses yang boleh dipasang ke peran: hanya yang disetujui (hanya ini yang masuk JWT). */
export async function assignable(): Promise<RegisteredPermission[]> {
  await delay();
  const db = load();
  return db.permissions
    .filter((p) => p.status === "approved")
    .map((p) => withUsage(db, p))
    .sort((a, b) => a.module.localeCompare(b.module) || a.slug.localeCompare(b.slug));
}

export async function getRolePermissions(roleId: number): Promise<{ role_id: number; permission_codes: string[] }> {
  await delay();
  const found = load().role_permissions.find((r) => r.role_id === roleId);
  return { role_id: roleId, permission_codes: found?.permission_codes ?? [] };
}

// Mengganti seluruh daftar (sama seperti PUT /roles/{id}/permissions). Galat memakai kode & pesan backend M1.
export async function setRolePermissions(roleId: number, roleCode: string, codes: string[]): Promise<{ role_id: number; permission_codes: string[] }> {
  await delay();
  requireSuper();
  const db = load();
  if (new Set(codes).size !== codes.length) throw validationError({ permission_codes: "Terdapat kode permission duplikat" }, "Data permission tidak valid");
  const approved = new Set(db.permissions.filter((p) => p.status === "approved").map((p) => p.slug));
  const unknown = codes.filter((c) => !approved.has(c));
  if (unknown.length > 0) {
    throw validationError({ permission_codes: `Permission tidak terdaftar atau belum disetujui: ${unknown.join(", ")}` }, "Data permission tidak valid");
  }
  db.role_permissions = [...db.role_permissions.filter((r) => r.role_id !== roleId), { role_id: roleId, role_code: roleCode, permission_codes: codes }];
  save(db);
  return { role_id: roleId, permission_codes: codes };
}

// ---------- [MOCK /me] Klaim akses akun (nanti dikirim backend di GET /me / JWT).

/**
 * `permissions` = slug dari peran akun (hanya yang masih disetujui) + izin M1 untuk
 * super admin / admin modul. Ini meniru klaim "permissions" JWT (Bagian 6.2).
 */
export function accessFor(user: { user_id: number; is_super_admin: boolean; role: string }): { module: string | null; permissions: string[] } {
  const db = load();
  const approved = new Set(db.permissions.filter((p) => p.status === "approved").map((p) => p.slug));
  const fromRole = (db.role_permissions.find((r) => r.role_code === user.role)?.permission_codes ?? []).filter((c) => approved.has(c));
  const module = user.is_super_admin ? undefined : db.modules.find((m) => m.admin_user_id === user.user_id);
  const extra = user.is_super_admin
    ? [M1_PERMISSIONS.registrySubmit, M1_PERMISSIONS.registryManage]
    : module
      ? [M1_PERMISSIONS.registrySubmit]
      : [];
  // Tanpa duplikat (Bagian 6.2).
  return { module: module?.code ?? null, permissions: [...new Set([...fromRole, ...extra])] };
}
