// Membuat akun admin modul untuk setiap kelompok (M2–M5) lalu mendaftarkan modulnya
// di Katalog Hak Akses dengan akun tersebut sebagai admin. Akun yang ditunjuk sebagai
// admin modul otomatis mendapat iam.permission.submit (lihat GET /me), jadi bisa
// membuka /admin/permissions dan mengajukan hak akses untuk modulnya sendiri.
//
// Pemakaian (PowerShell):
//   $env:SUPERADMIN_EMAIL="..."; $env:SUPERADMIN_PASSWORD="..."
//   node scripts/seed-module-admins.mjs           # pratinjau saja, tidak mengubah apa pun
//   node scripts/seed-module-admins.mjs --apply   # benar-benar membuat akun & modul
//
// Aman dijalankan ulang: akun (berdasarkan email) dan modul (berdasarkan kode) yang sudah
// ada dilewati. Password akun baru dibuat acak dan HANYA dicetak sekali di terminal;
// tidak disimpan ke file mana pun. Bagikan ke tiap kelompok lewat chat pribadi.

import { randomBytes } from "node:crypto";

const API = process.env.API_URL ?? "https://ppl-m1-be.vercel.app/api/m1/v1";

// Peran untuk akun admin modul. Hak akses ke katalog datang dari penunjukan sebagai admin
// modul, bukan dari peran ini, jadi perannya boleh tanpa hak akses apa pun.
const ROLE = { code: "admin_modul", name: "Admin Modul", description: "Admin kelompok modul lain; mengajukan hak akses di Katalog Hak Akses" };

// Sesuaikan sebelum --apply: kode modul (huruf kecil, maks. 30 karakter), nama, dan email admin.
const MODULES = [
  { code: "m2-unit-usaha", name: "M2 · Unit Usaha & Dashboard", admin: { name: "Admin Modul M2", email: "admin.m2@araya.example" } },
  { code: "m3-partner", name: "M3 · Manajemen Partner", admin: { name: "Admin Modul M3", email: "admin.m3@araya.example" } },
  { code: "m4-transaksi", name: "M4 · Transaksi & Invoice", admin: { name: "Admin Modul M4", email: "admin.m4@araya.example" } },
  { code: "m5-storefront", name: "M5 · Storefront Pelanggan", admin: { name: "Admin Modul M5", email: "admin.m5@araya.example" } },
];

const APPLY = process.argv.includes("--apply");

async function call(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || json?.success === false) {
    const err = json?.error;
    const fields = err?.fields ? ` ${JSON.stringify(err.fields)}` : "";
    throw new Error(`${method} ${path} → ${res.status} ${err?.message ?? ""}${fields}`);
  }
  return json?.data;
}

// Huruf + angka (aturan password backend), 16 karakter.
function randomPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(16);
  const pw = Array.from(bytes, (b) => chars[b % chars.length]).join("");
  return /[a-zA-Z]/.test(pw) && /\d/.test(pw) ? pw : randomPassword();
}

async function main() {
  const { SUPERADMIN_EMAIL: email, SUPERADMIN_PASSWORD: password } = process.env;
  if (!email || !password) throw new Error("Isi env SUPERADMIN_EMAIL dan SUPERADMIN_PASSWORD lebih dulu.");

  const { access_token: token } = await call("/auth/login", { method: "POST", body: { email, password } });
  console.log(`Masuk sebagai ${email}. Mode: ${APPLY ? "APPLY (mengubah data)" : "PRATINJAU (tanpa perubahan)"}\n`);

  // Peran admin_modul
  const roles = await call("/roles?per_page=100", { token });
  if (roles.some((r) => r.code === ROLE.code)) {
    console.log(`= Peran ${ROLE.code} sudah ada`);
  } else {
    console.log(`+ Buat peran ${ROLE.code}`);
    if (APPLY) await call("/roles", { method: "POST", token, body: { ...ROLE, permission_codes: [] } });
  }

  const reference = await call("/permission-registry/reference", { token });
  const existingModules = new Map((reference.modules ?? []).map((m) => [m.code, m]));
  const created = [];

  for (const mod of MODULES) {
    console.log(`\n[${mod.code}] ${mod.name}`);

    // Akun admin (dicari lewat email)
    const found = (await call(`/users?q=${encodeURIComponent(mod.admin.email)}&per_page=100`, { token })).find(
      (u) => u.email.toLowerCase() === mod.admin.email.toLowerCase(),
    );
    let userId = found?.id ?? null;
    if (found) {
      console.log(`  = Akun ${mod.admin.email} sudah ada (id ${found.id})`);
    } else {
      const pw = randomPassword();
      console.log(`  + Buat akun ${mod.admin.email}`);
      if (APPLY) {
        const user = await call("/users", { method: "POST", token, body: { name: mod.admin.name, email: mod.admin.email, password: pw, role: ROLE.code } });
        userId = user.id;
        created.push({ modul: mod.code, email: mod.admin.email, password: pw });
      }
    }

    // Modul pengaju + penunjukan admin
    const existing = existingModules.get(mod.code);
    if (!existing) {
      console.log(`  + Daftarkan modul ${mod.code} dengan admin ${mod.admin.email}`);
      if (APPLY) await call("/permission-registry/modules", { method: "POST", token, body: { code: mod.code, name: mod.name, admin_user_id: userId } });
    } else if (existing.admin_user_id !== userId) {
      console.log(`  ~ Modul sudah ada; tunjuk ${mod.admin.email} sebagai admin (sebelumnya: ${existing.admin_name ?? "kosong"})`);
      if (APPLY) await call(`/permission-registry/modules/${encodeURIComponent(mod.code)}`, { method: "PATCH", token, body: { name: existing.name, admin_user_id: userId } });
    } else {
      console.log(`  = Modul sudah ada dengan admin yang sama`);
    }
  }

  if (!APPLY) {
    console.log("\nPratinjau selesai. Jalankan ulang dengan --apply untuk membuat data di atas.");
  } else if (created.length > 0) {
    console.log("\nAkun baru (password hanya tampil sekali, simpan sekarang):");
    console.table(created);
  } else {
    console.log("\nTidak ada akun baru.");
  }
}

main().catch((err) => {
  console.error(`\nGagal: ${err.message}`);
  process.exit(1);
});
