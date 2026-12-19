// Gaya tabel bersama untuk semua halaman admin (Pengguna, Peran, Divisi, Audit log,
// Katalog Hak Akses, matriks hak akses peran). Padding sel tetap diatur tiap tabel.
//
// Memakai border-separate (bukan collapse) agar sel kepala bisa dibulatkan menjadi pil;
// karena itu garis pemisah baris dipasang di sel, bukan di <tr>.
export const tableUi = {
  /** px-2 pt-2 = jarak kepala tabel (dan baris) dari tepi kiri-kanan kartu. */
  table: "w-full border-separate border-spacing-0 px-2 pt-2 pb-1 text-left",
  /** Teks kepala tabel; latarnya ada di setiap <th> (headCell). */
  headRow: "font-semibold tracking-[0.04em] text-brand-primary uppercase",
  /** Latar kepala tabel berbentuk pil: biru lembut, ujung kiri-kanan membulat. */
  headCell: "bg-brand-primary-soft first:rounded-l-lg last:rounded-r-lg",
  /** Garis pemisah di bawah setiap baris, kecuali baris terakhir. */
  divider: "[&>*]:border-b [&>*]:border-neutral-line [&:last-child>*]:border-b-0",
  /** Baris data biasa: garis pemisah + sorotan halus saat hover. */
  row: "transition-colors duration-200 hover:bg-neutral-bg/60 [&>*]:border-b [&>*]:border-neutral-line [&:last-child>*]:border-b-0",
} as const;
