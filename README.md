# Araya Business Hub – Modul M1 (Frontend)

Frontend **Modul M1** dari Araya Business Hub. M1 adalah modul inti platform. Di sinilah pengguna login, dan dari sini super admin mengelola **pengguna, peran, divisi, log audit, dan katalog hak akses** untuk semua modul. Modul kelompok lain (M2, M3, dst.) memakai login dan hak akses dari M1.

> Bahasa antarmuka dan komentar kode memakai **Bahasa Indonesia**.

---

## Daftar isi

1. [Fitur](#fitur)
2. [Peran pengguna dan akses menu](#peran-pengguna-dan-akses-menu)
3. [Teknologi](#teknologi)
4. [Menjalankan proyek](#menjalankan-proyek)
5. [Variabel lingkungan](#variabel-lingkungan)
6. [Struktur folder](#struktur-folder)
7. [Arsitektur singkat](#arsitektur-singkat)
8. [Katalog Hak Akses (masih memakai data contoh)](#katalog-hak-akses-masih-memakai-data-contoh)
9. [Deploy](#deploy)
10. [Dokumen terkait](#dokumen-terkait)
11. [Konvensi kontribusi](#konvensi-kontribusi)

---

## Fitur

| Halaman | Rute | Isi |
|---|---|---|
| Login | `/login` | Masuk dengan email dan kata sandi; opsi "Ingat saya". |
| Profil | `/profile` | Detail akun dan ganti kata sandi. Halaman awal untuk pengguna biasa. |
| Dashboard admin | `/admin` | Ringkasan jumlah pengguna, peran, divisi, dan aktivitas terbaru. |
| Pengguna | `/admin/users` | Daftar, cari, tambah, ubah, dan nonaktifkan pengguna. |
| Peran | `/admin/roles` | Kelola peran beserta hak akses yang melekat padanya. |
| Divisi | `/admin/divisions` | Kelola divisi organisasi. |
| Log audit | `/admin/audit-logs` | Riwayat aktivitas penting di sistem. |
| Katalog Hak Akses | `/admin/permissions` | Registry hak akses lintas modul: modul, domain bisnis, aksi, dan hak akses (`domain.entitas.aksi`). |

Fitur pendukung lain: mode gelap/terang, sidebar yang bisa diciutkan, drawer di layar kecil, notifikasi toast, dan halaman `403`/`404`.

## Peran pengguna dan akses menu

| Peran | Cara dikenali | Halaman awal setelah login | Menu yang terlihat |
|---|---|---|---|
| **Super admin** | `is_super_admin` dari `GET /me` | `/admin` | Semua menu admin |
| **Admin modul** | Punya hak akses `iam.permission.submit` | `/admin/permissions` | Hanya Katalog Hak Akses |
| **Pengguna biasa** | Selain dua di atas | `/profile` | Profil |

Akun admin modul dibuat oleh super admin, satu akun untuk tiap modul. Setelah login, admin modul mendaftarkan domain, aksi, dan hak akses milik modulnya sendiri.

> Penyembunyian menu dan rute di frontend **hanya tampilan**. Pembatasan akses yang sebenarnya tetap dilakukan backend.

## Teknologi

- **React 19** + **TypeScript** (mode strict) + **Vite 8**
- **Tailwind CSS 4**, dengan design token di `src/index.css`
- **React Compiler**, sehingga `useMemo`/`useCallback` manual umumnya tidak perlu
- **TanStack Query 5** untuk data dari server
- **zustand** untuk state global di sisi klien (sesi login, tema, toast)
- **react-hook-form** + **zod** untuk form dan validasi
- **axios** untuk HTTP
- **react-router 7** untuk routing, **lucide-react** untuk ikon

## Menjalankan proyek

Prasyarat: **Node.js 20+** dan npm.

```bash
npm install
npm run dev
```

Aplikasi terbuka di `http://localhost:5173`. Saat development, semua panggilan `/api` diteruskan (proxy) oleh Vite ke backend M1, jadi tidak perlu mengatur CORS.

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Menjalankan dev server |
| `npm run build` | Cek tipe (`tsc -b`) lalu build produksi ke `dist/` |
| `npm run lint` | Menjalankan ESLint |
| `npm run preview` | Menyajikan hasil build secara lokal |

Belum ada test runner. Sebelum push, pastikan `npm run build` dan `npm run lint` lolos.

## Variabel lingkungan

Semuanya opsional. Salin `.env.example` menjadi `.env` bila ingin mengubah nilai bawaan.

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `VITE_BACKEND_URL` | `https://ppl-m1-be.vercel.app` | Tujuan proxy `/api` saat `npm run dev`. Isi `http://localhost:8080` bila backend dijalankan lokal. |
| `VITE_API_BASE_URL` | `/api/m1/v1` | Base URL API. Ubah hanya bila backend berada di alamat lain saat deploy. |
| `VITE_PERMISSION_MOCK` | aktif | Katalog Hak Akses memakai data contoh. Isi `false` bila endpoint backend sudah siap. |

> `.env.example` berisi `VITE_BACKEND_URL=http://localhost:8080`. Jika kamu menyalinnya tanpa menjalankan backend lokal, ganti nilainya atau hapus baris itu agar kembali memakai backend di Vercel.

Dokumentasi API backend (OpenAPI): <https://ppl-m1-be.vercel.app/api/m1/v1/docs>

## Struktur folder

```
src/
├── features/          # Satu folder per fitur: auth, users, roles, divisions, audit, dashboard, permissions
│   └── <fitur>/
│       ├── services/      # Semua panggilan API + query key TanStack Query
│       ├── schemas/       # Skema zod untuk form
│       ├── hooks/         # Logika dan state (useQuery, useApiMutation, useForm)
│       └── components/    # Modal & komponen; views/ = tampilan satu halaman
├── pages/             # Pembungkus tipis: layout + view fitur
├── layouts/           # AdminLayout (sidebar, navbar, drawer) dan AuthLayout
├── routes/            # AppRoutes (lazy-load), ProtectedRoute, homePath
├── components/common/ # Komponen UI bersama: Button, Input, Select, Combobox, Modal, ...
├── hooks/             # Hook bersama: useApiMutation, useDebounce, useFocusTrap, ...
├── services/api.ts    # Instance axios + penanganan error dan 401
├── store/             # zustand: auth, ui (tema/sidebar), toast
├── context/           # AppProviders (QueryClientProvider + Toaster)
├── config/            # env, navigasi menu, akses, queryClient, modules.json
├── types/             # Tipe domain/API per berkas, diekspor lewat index.ts
└── utils/             # Validator zod bersama, pemetaan error form, dll.
docs/                  # Panduan integrasi, kontrak hak akses, catatan backend
```

## Arsitektur singkat

- **Alur data.** Halaman memanggil view fitur. View memakai satu hook. Hook memanggil fungsi di `services/`, dan hanya `services/` yang berbicara dengan backend.
- **Respons API.** Backend membungkus respons dalam bentuk `{ success, data, meta?, error? }`. Respons gagal diubah menjadi `ApiError`. Respons `401` otomatis me-logout pengguna dan mengarahkannya ke `/login`.
- **State server vs klien.** Data dari backend dikelola TanStack Query. Setelah aksi berhasil, `useApiMutation` me-refresh data yang terkait. State global di sisi klien seperti sesi, tema, dan toast disimpan di zustand.
- **Sesi login.** Dengan "Ingat saya", sesi disimpan di `localStorage`. Tanpa opsi itu, sesi disimpan di `sessionStorage` dan hilang saat tab ditutup.
- **Form.** Form memakai react-hook-form + zod. Error validasi dari backend dipetakan ke field yang sesuai.

Detail lebih lengkap untuk developer ada di [CLAUDE.md](CLAUDE.md).

## Katalog Hak Akses (masih memakai data contoh)

Katalog Hak Akses adalah tempat setiap modul mendaftarkan hak aksesnya dengan format `domain.entitas.aksi`, misalnya `logistics.shipment.dispatch`. Alurnya:

1. Super admin membuat **modul pengaju** dan menunjuk satu akun admin untuk modul itu.
2. Admin modul mendaftarkan **domain bisnis** miliknya. Satu modul boleh punya banyak domain.
3. Admin modul mendaftarkan hak akses. Aksi diambil dari daftar 25 aksi standar. Aksi baru bisa **diusulkan** dan harus disetujui super admin.
4. Hanya hak akses berstatus **disetujui** yang bisa dipasang ke peran.

Form memvalidasi kontrak secara langsung: format slug, sinonim yang dilarang, alias domain, dan deteksi salah ketik (misalnya `veiw` akan disarankan menjadi `view`).

**Batasan saat ini.** Backend registry belum tersedia, jadi data katalog disimpan di **localStorage browser** (`permissions.mock.ts`). Akibatnya:

- Data tidak dibagi antar-browser atau antar-perangkat.
- `module` dan `permissions` pada sesi pengguna diisi oleh data contoh, bukan oleh `GET /me`.
- Peran tetap dibuat di backend, tetapi daftar hak akses yang dipasang ke peran disimpan di data contoh.

Usulan endpoint untuk backend ada di [docs/catatan-backend.md](docs/catatan-backend.md). Setelah backend siap, set `VITE_PERMISSION_MOCK=false`.

## Deploy

Proyek di-deploy ke **Vercel**. Aturan di `vercel.json`:

- `/api/*` diteruskan ke backend `https://ppl-m1-be.vercel.app`.
- Rute lain diarahkan ke `index.html` agar routing SPA berjalan.

Modul kelompok lain juga ditampilkan lewat rewrite di domain yang sama, sehingga sesi login bisa dipakai bersama. Caranya dijelaskan di panduan integrasi di bawah.

## Dokumen terkait

| Dokumen | Untuk siapa | Isi |
|---|---|---|
| [docs/PANDUAN-INTEGRASI-MODUL.md](docs/PANDUAN-INTEGRASI-MODUL.md) | Kelompok modul lain | Cara memasang menu modul ke dashboard M1, memakai login M1, dan memverifikasi token. |
| [docs/kontrak-standar-fitur-hak-akses.md](docs/kontrak-standar-fitur-hak-akses.md) | Semua kelompok | Kontrak slug RBAC v1.2: format `domain.entitas.aksi`, aksi standar, aturan domain, alur pendaftaran, dan isi JWT. |
| [docs/catatan-backend.md](docs/catatan-backend.md) | Tim backend M1 | Perubahan yang dibutuhkan di backend, model data, dan endpoint registry hak akses. |

## Konvensi kontribusi

- Tulis teks UI dan komentar kode dalam Bahasa Indonesia.
- Ikuti pola folder fitur di atas. Logika ditempatkan di hook, bukan di komponen atau halaman.
- Gunakan design token, seperti `bg-neutral-surface` dan `text-text-muted`, bukan warna mentah.
- Gunakan `import type` untuk impor tipe, karena `verbatimModuleSyntax` aktif.
- Pastikan `npm run build` dan `npm run lint` lolos sebelum membuat commit atau PR.
