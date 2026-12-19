// Aturan Kontrak Standar Penulisan Slug Hak Akses (RBAC) v1.2 — docs/kontrak-standar-fitur-hak-akses.md:
// domain dan aksi kustom tidak lagi daftar tetap, melainkan didaftarkan tiap modul. Fungsi di sini murni (tanpa React) dan dipakai form, impor JSON, serta data contoh.
// Backend / Central Auth tetap penentu akhir; validasi di sini agar galat terlihat lebih awal.
import type {
  ContractIssue,
  PayloadValidation,
  PermissionEntry,
  PermissionRegistrationPayload,
  RegistryContext,
  ValidatedEntry,
} from "../../types";

export const CONTRACT_VERSION = "1.0";

/** Regex validasi sistem (Bagian 2.3). */
export const SLUG_PATTERN = /^[a-z0-9-]+\.[a-z0-9-]+\.[a-z0-9-]+$/;
export const SEGMENT_PATTERN = /^[a-z0-9-]+$/;
/** Kode domain, aksi kustom, dan modul: huruf kecil/angka, tanda hubung hanya di tengah. */
export const KEBAB_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const MAX_CODE_LENGTH = 30;

/** Kosakata aksi standar (Bagian 2.5): langsung disetujui. */
export const STANDARD_ACTIONS: { code: string; description: string }[] = [
  { code: "view", description: "Melihat atau membaca data" },
  { code: "create", description: "Membuat data atau entitas baru" },
  { code: "edit", description: "Mengubah data yang sudah ada" },
  { code: "delete", description: "Menghapus data" },
  { code: "manage", description: "Mengelola keseluruhan operasi entitas" },
  { code: "verify", description: "Verifikasi data atau status" },
  { code: "suspend", description: "Menangguhkan akses atau aktivitas" },
  { code: "activate", description: "Mengaktifkan akun, layanan, atau entitas" },
  { code: "deactivate", description: "Menonaktifkan akun, layanan, atau entitas" },
  { code: "approve", description: "Memberikan persetujuan" },
  { code: "reject", description: "Menolak permintaan atau pengajuan" },
  { code: "submit", description: "Mengirimkan data atau pengajuan" },
  { code: "update", description: "Memperbarui informasi atau status" },
  { code: "export", description: "Mengekspor data" },
  { code: "import", description: "Mengimpor data" },
  { code: "pay", description: "Melakukan pembayaran" },
  { code: "checkout", description: "Melakukan proses checkout" },
  { code: "cancel", description: "Membatalkan transaksi atau permintaan" },
  { code: "assign", description: "Menetapkan atau memberikan penugasan" },
  { code: "revoke", description: "Mencabut akses, hak, atau penugasan" },
  { code: "restore", description: "Memulihkan data atau entitas" },
  { code: "download", description: "Mengunduh berkas atau dokumen" },
  { code: "upload", description: "Mengunggah berkas atau dokumen" },
  { code: "publish", description: "Mempublikasikan konten atau layanan" },
  { code: "archive", description: "Mengarsipkan data" },
];

// Alias dari Bagian 3. [ASUMSI] Alias tidak boleh didaftarkan sebagai domain baru
// agar tidak terbentuk dua namespace untuk hak akses yang sama (Catatan implementasi).
const DOMAIN_ALIASES: Record<string, string> = { auth: "iam", tenant: "organization", finance: "billing", catalog: "storefront" };

// Sinonim umum → aksi standar ("Hindari sinonim", Bagian 2.5). Ditolak, bukan diajukan sebagai aksi kustom.
const ACTION_SYNONYMS: Record<string, string> = {
  read: "view", list: "view", show: "view", get: "view", detail: "view", see: "view", search: "view",
  add: "create", new: "create", insert: "create",
  remove: "delete", destroy: "delete", erase: "delete",
  modify: "edit", change: "edit",
  accept: "approve", decline: "reject", deny: "reject",
  send: "submit", enable: "activate", disable: "deactivate",
  grant: "assign", unassign: "revoke",
};

// Nama repositori/layanan bukan domain bisnis (Bagian 6.4), mis. finance-service.
const SERVICE_SUFFIX = /-(service|svc|api|app|fe|be|frontend|backend|repo|module)$/;

const error = (message: string): ContractIssue => ({ level: "error", message });
const warning = (message: string): ContractIssue => ({ level: "warning", message });
export const hasError = (issues: ContractIssue[]) => issues.some((i) => i.level === "error");
export const firstError = (issues: ContractIssue[]) => issues.find((i) => i.level === "error")?.message;

/** Jarak edit sederhana, untuk peringatan domain yang mirip (mis. "billing" vs "biling"). */
function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length];
}

/** Aturan kode bersama (domain, aksi kustom, modul). */
export function codeIssues(code: string, label: string): ContractIssue[] {
  if (code.trim() === "") return [error(`${label} wajib diisi`)];
  if (/[A-Z]/.test(code)) return [error(`${label} wajib huruf kecil`)];
  if (code.includes("_")) return [error(`${label} memakai tanda hubung (-), bukan underscore`)];
  if (!KEBAB_PATTERN.test(code)) return [error(`${label} hanya huruf kecil, angka, dan tanda hubung (tidak di awal/akhir)`)];
  if (code.length > MAX_CODE_LENGTH) return [error(`${label} maksimal ${MAX_CODE_LENGTH} karakter`)];
  return [];
}

/** Validasi domain BARU yang akan didaftarkan (Bagian 1.3, 3, 6.4). */
export function newDomainIssues(code: string, ctx: Pick<RegistryContext, "domains">): ContractIssue[] {
  const base = codeIssues(code, "Kode domain");
  if (base.length > 0) return base;
  if (/^m\d+$/.test(code)) return [error(`"${code}" adalah kode modul; gunakan nama domain bisnis, mis. logistics`)];
  if (SERVICE_SUFFIX.test(code)) return [error("Jangan memakai nama repositori/layanan; gunakan nama fungsi bisnis")];
  const canonical = DOMAIN_ALIASES[code];
  if (canonical) return [error(`"${code}" adalah alias dari domain "${canonical}"; gunakan "${canonical}"`)];
  const taken = ctx.domains.find((d) => d.code === code);
  if (taken) return [error(`Domain "${code}" sudah dimiliki modul ${taken.module}`)];
  const similar = ctx.domains.find(
    (d) => code.length >= 4 && d.code.length >= 4 && (editDistance(code, d.code) <= 2 || code.includes(d.code) || d.code.includes(code)),
  );
  return similar ? [warning(`Mirip domain "${similar.code}" milik modul ${similar.module}; pastikan bukan fungsi bisnis yang sama`)] : [];
}

/** Satu modul hanya boleh memiliki satu domain bisnis (Bagian 3.1). */
export function moduleDomainIssue(module: string, ctx: Pick<RegistryContext, "domains">): ContractIssue | null {
  const owned = ctx.domains.find((d) => d.module === module);
  return owned ? error(`Modul ${module} sudah punya domain "${owned.code}"; satu modul hanya boleh memiliki satu domain bisnis`) : null;
}

/** Domain pada slug harus terdaftar, aktif, dan milik modul pengaju (Bagian 4.4 no. 3 & 9). */
export function domainIssues(domain: string, ctx: RegistryContext, module: string | null): ContractIssue[] {
  const record = ctx.domains.find((d) => d.code === domain);
  if (!record) {
    const canonical = DOMAIN_ALIASES[domain];
    if (canonical) return [error(`"${domain}" adalah alias; gunakan domain "${canonical}"`)];
    if (/^m\d+$/.test(domain)) return [error(`"${domain}" adalah kode modul; gunakan domain bisnis`)];
    return [error(`Domain "${domain}" belum terdaftar; daftarkan dulu di tab Domain`)];
  }
  if (record.status === "suspended") return [error(`Domain "${domain}" sedang ditangguhkan super admin`)];
  if (module && record.module !== module) return [error(`Domain "${domain}" milik modul ${record.module}, bukan ${module}`)];
  return [];
}

/**
 * Aksi terdaftar yang mirip (kemungkinan salah ketik), mis. "veiw" → "view".
 * Ambang: jarak edit ≤ 1 untuk kata ≤ 4 huruf (selain tukar dua huruf), ≤ 2 untuk yang lebih panjang.
 */
export function similarActions(action: string, ctx: Pick<RegistryContext, "actions">): string[] {
  if (action.length < 3) return [];
  const sorted = (text: string) => [...text].sort().join("");
  return ctx.actions
    .filter((a) => a.status !== "rejected" && a.code !== action)
    .filter((a) => {
      const distance = editDistance(action, a.code);
      const swapped = action.length === a.code.length && sorted(action) === sorted(a.code) && distance <= 2;
      return swapped || distance <= (Math.min(action.length, a.code.length) <= 4 ? 1 : 2);
    })
    .map((a) => a.code);
}

/** true bila aksi boleh langsung dipakai (standar atau kustom yang sudah disetujui). */
export const isApprovedAction = (action: string, ctx: Pick<RegistryContext, "actions">) =>
  ctx.actions.some((a) => a.code === action && a.status === "approved");

/** true bila aksi belum dikenal sama sekali (akan diajukan sebagai aksi kustom baru). */
export const isNewAction = (action: string, ctx: Pick<RegistryContext, "actions">) =>
  action !== "" && !ctx.actions.some((a) => a.code === action) && !ACTION_SYNONYMS[action];

/** Aksi: standar/disetujui lolos, sinonim ditolak, kustom diajukan ke super admin (Bagian 2.5). */
export function actionIssues(action: string, ctx: RegistryContext): ContractIssue[] {
  if (isApprovedAction(action, ctx)) return [];
  const synonym = ACTION_SYNONYMS[action];
  if (synonym) return [error(`Aksi "${action}" adalah sinonim; gunakan aksi standar "${synonym}"`)];
  const base = codeIssues(action, "Aksi");
  if (base.length > 0) return base;
  const record = ctx.actions.find((a) => a.code === action);
  if (record?.status === "rejected") return [error(`Aksi "${action}" ditolak super admin; ajukan ulang aksinya di tab Aksi lebih dulu`)];
  if (record?.status === "pending") return [warning(`Aksi kustom "${action}" masih menunggu persetujuan; hak akses berstatus menunggu`)];
  const similar = similarActions(action, ctx);
  if (similar.length > 0) return [warning(`Aksi "${action}" belum ada; mirip "${similar.join('", "')}" — periksa salah ketik`)];
  return [warning(`Aksi kustom baru "${action}": akan diajukan ke super admin, hak akses berstatus menunggu`)];
}

/** Validasi usulan aksi kustom dari tab Aksi (Bagian 2.5: aksi baru wajib disetujui pengelola). */
export function newActionIssues(code: string, ctx: Pick<RegistryContext, "actions">): ContractIssue[] {
  const synonym = ACTION_SYNONYMS[code];
  if (synonym) return [error(`"${code}" adalah sinonim; gunakan aksi standar "${synonym}"`)];
  const base = codeIssues(code, "Kode aksi");
  if (base.length > 0) return base;
  const existing = ctx.actions.find((a) => a.code === code);
  if (existing?.is_standard) return [error(`"${code}" sudah ada di kosakata standar`)];
  if (existing?.status === "approved") return [error(`Aksi kustom "${code}" sudah disetujui dan bisa langsung dipakai`)];
  if (existing?.status === "pending") return [error(`Aksi "${code}" sudah diusulkan modul ${existing.module} dan menunggu persetujuan`)];
  // Aksi yang ditolak boleh diajukan ulang dengan arti baru; statusnya kembali menunggu.
  if (existing?.status === "rejected") return [warning(`Aksi "${code}" pernah ditolak; usulan ini mengajukannya ulang dengan arti yang baru`)];
  const similar = similarActions(code, ctx);
  return similar.length > 0 ? [warning(`Mirip aksi "${similar.join('", "')}"; pastikan bukan salah ketik atau makna yang sama`)] : [];
}

/** Validasi sintaks slug (Bagian 2.2–2.3) lalu domain & aksi terhadap registry. */
export function slugIssues(slug: string, ctx: RegistryContext, module: string | null): ContractIssue[] {
  if (slug.trim() === "") return [error("Slug wajib diisi")];

  const syntax: ContractIssue[] = [];
  if (/\s/.test(slug)) syntax.push(error("Mengandung spasi"));
  if (/[A-Z]/.test(slug)) syntax.push(error("Mengandung huruf kapital; wajib lowercase"));
  if (slug.includes("_")) syntax.push(error("Mengandung underscore; pisahkan kata dengan tanda hubung (-)"));
  if (/[^A-Za-z0-9.\-_\s]/.test(slug)) syntax.push(error("Mengandung karakter khusus selain titik dan tanda hubung"));
  const segments = slug.split(".");
  if (segments.length !== 3) syntax.push(error(`Harus tepat tiga segmen domain.entitas.aksi (ditemukan ${segments.length})`));
  else if (segments.some((s) => s === "")) syntax.push(error("Segmen tidak boleh kosong"));
  if (syntax.length === 0 && !SLUG_PATTERN.test(slug)) syntax.push(error("Tidak lolos regex validasi"));
  if (syntax.length > 0) return syntax;

  const [domain, entity, action] = segments;
  const issues = [...domainIssues(domain, ctx, module), ...actionIssues(action, ctx)];
  if (!KEBAB_PATTERN.test(entity)) issues.push(warning("Hindari tanda hubung di awal/akhir entitas atau berurutan"));
  if (entity === action) issues.push(warning(`Entitas dan aksi sama ("${entity}"); pastikan namanya tepat`));
  return issues;
}

/** Validasi satu entri payload (Bagian 4.4 no. 1–9). `seen` = slug sebelumnya di payload yang sama. */
export function entryIssues(entry: PermissionEntry, ctx: RegistryContext, module: string | null, seen: Set<string>): ContractIssue[] {
  const issues = slugIssues(entry.slug, ctx, module);
  if (entry.name.trim() === "") issues.push(error("name wajib diisi"));
  if (entry.description.trim() === "") issues.push(error("description wajib diisi"));
  if (entry.domain.trim() === "") issues.push(error("domain wajib diisi"));
  else if (entry.slug.split(".")[0] !== entry.domain) issues.push(error(`Field domain "${entry.domain}" tidak sama dengan segmen pertama slug`));
  if (seen.has(entry.slug)) issues.push(error("Slug duplikat di dalam payload"));
  else if (ctx.existingSlugs.has(entry.slug)) issues.push(error("Slug sudah terdaftar; gunakan hak akses yang ada bila maknanya sama"));
  return issues;
}

const asText = (value: unknown) => (typeof value === "string" ? value : "");

/**
 * Validasi payload JSON registrasi (Bagian 4.2 & 4.4). `ownModule` diisi untuk admin modul:
 * payload hanya boleh atas nama modulnya sendiri. Super admin (null) boleh atas nama modul terdaftar mana pun.
 */
export function validatePayloadText(text: string, ctx: RegistryContext, ownModule: string | null, modules: string[]): PayloadValidation {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (err) {
    return { issues: [error(`JSON tidak valid: ${(err as Error).message}`)], payload: null, entries: [] };
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { issues: [error('Payload harus berupa objek { "version", "module", "permissions" }')], payload: null, entries: [] };
  }

  const obj = raw as Record<string, unknown>;
  const issues: ContractIssue[] = [];
  const version = asText(obj.version);
  const module = asText(obj.module);
  if (version.trim() === "") issues.push(error("version wajib diisi (string)"));
  else if (version !== CONTRACT_VERSION) issues.push(warning(`version "${version}" berbeda dari versi kontrak payload ${CONTRACT_VERSION}`));
  if (module.trim() === "") issues.push(error("module wajib diisi"));
  else if (ownModule && module !== ownModule) issues.push(error(`module harus "${ownModule}" (modul akun Anda)`));
  else if (!modules.includes(module)) issues.push(error(`Modul "${module}" belum terdaftar`));
  if (!Array.isArray(obj.permissions)) {
    issues.push(error("permissions wajib berupa array"));
    return { issues, payload: null, entries: [] };
  }
  if (obj.permissions.length === 0) issues.push(error("permissions tidak boleh kosong"));

  const seen = new Set<string>();
  const entries: ValidatedEntry[] = obj.permissions.map((item, index) => {
    const rawEntry = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const entry: PermissionEntry = {
      slug: asText(rawEntry.slug),
      name: asText(rawEntry.name),
      description: asText(rawEntry.description),
      domain: asText(rawEntry.domain),
      action_description: asText(rawEntry.action_description) || undefined,
    };
    const problems = entryIssues(entry, ctx, module || null, seen);
    seen.add(entry.slug);
    return { index, entry, issues: problems };
  });

  return { issues, payload: { version, module, permissions: entries.map((e) => e.entry) }, entries };
}

/** Payload contoh untuk tombol "Isi contoh", memakai domain milik modul bila ada. */
export function examplePayload(module: string, domain: string): PermissionRegistrationPayload {
  return {
    version: CONTRACT_VERSION,
    module,
    permissions: [
      { slug: `${domain}.shipment.view`, name: "View Shipment", description: "Melihat daftar dan detail pengiriman", domain },
      { slug: `${domain}.shipment.create`, name: "Create Shipment", description: "Membuat data pengiriman baru", domain },
      {
        slug: `${domain}.shipment.dispatch`,
        name: "Dispatch Shipment",
        description: "Memberangkatkan pengiriman ke kurir",
        domain,
        action_description: "Memberangkatkan barang ke pihak pengirim",
      },
    ],
  };
}
