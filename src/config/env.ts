// Base URL API M1. Saat development, Vite mem-proxy `/api` ke backend
// (lihat vite.config.ts), jadi nilai bawaan cukup path relatif.
// Untuk deploy, isi VITE_API_BASE_URL, misalnya https://server/api/m1/v1
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? "/api/m1/v1";

// Backend registrasi hak akses (Kontrak Standar Slug RBAC) belum tersedia, jadi
// fitur Katalog Hak Akses memakai data contoh yang disimpan di localStorage.
// Isi VITE_PERMISSION_MOCK=false setelah endpoint backend siap.
export const USE_PERMISSION_MOCK: boolean =
  import.meta.env.VITE_PERMISSION_MOCK !== "false";
