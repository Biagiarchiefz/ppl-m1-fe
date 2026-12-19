// Base URL API M1. Saat development, Vite mem-proxy `/api` ke backend
// (lihat vite.config.ts), jadi nilai bawaan cukup path relatif.
// Untuk deploy, isi VITE_API_BASE_URL, misalnya https://server/api/m1/v1
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? "/api/m1/v1";

// Katalog Hak Akses memakai backend M1 (endpoint /permission-registry, OpenAPI v1.3.0).
// Isi VITE_PERMISSION_MOCK=true untuk memakai data contoh di localStorage, misalnya
// saat demo tanpa backend atau saat mencoba fitur yang endpoint-nya belum ada.
export const USE_PERMISSION_MOCK: boolean =
  import.meta.env.VITE_PERMISSION_MOCK === "true";
