// Hak akses milik M1 sendiri (domain iam), mengikuti kontrak slug domain.entitas.aksi.
// Dipakai untuk menampilkan menu & rute; penegakan tetap di backend.
export const M1_PERMISSIONS = {
  /** Admin modul (dan super admin): mendaftarkan domain & hak akses modulnya sendiri. */
  registrySubmit: "iam.permission.submit",
  /** Super admin: mengelola modul pengaju, menangguhkan domain, menyetujui aksi kustom. */
  registryManage: "iam.permission.manage",
} as const;

/** Halaman awal admin modul (bukan super admin) setelah login. */
export const MODULE_ADMIN_HOME = "/admin/permissions";
