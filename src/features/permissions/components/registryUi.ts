import { tableUi } from "../../../components/common/Table/tableUi";

// Kelas Tailwind bersama untuk halaman Katalog Hak Akses (tampilan ringkas).
// Disatukan di sini agar keempat tab memakai ukuran tombol dan kepadatan tabel yang sama.
export const ui = {
  primaryButton:
    "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand-primary px-3.5 text-sm font-semibold text-brand-on-primary efek-tekan hover:bg-brand-primary-strong",
  secondaryButton:
    "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-neutral-line-strong bg-neutral-surface px-3.5 text-sm font-medium text-text-default efek-tekan hover:bg-neutral-soft",
  // Gaya dasar tabel sama dengan halaman admin lain (components/common/Table/tableUi.ts).
  table: tableUi.table,
  headRow: `${tableUi.headRow} text-[11px]`,
  th: `${tableUi.headCell} px-3 py-2`,
  divider: tableUi.divider,
  row: tableUi.row,
  td: "px-3 py-2 align-middle",
  // Baris induk yang bisa dibuka: tanpa garis bawah sendiri, karena garis pemisah antarbaris
  // ada di DetailRow (selalu dirender), jadi detail menyatu dengan barisnya saat dibuka.
  expandableRow: "transition-colors duration-200 hover:bg-neutral-bg/60",
  // Sel kolom Aksi: isi (tombol "Tinjau" bila ada + menu ⋯) dipusatkan di kolom, jadi saat
  // tidak ada "Tinjau" menu ⋯ tepat di tengah, selaras dengan judul kolom.
  actionCell: "mx-auto flex w-[132px] items-center justify-center gap-1",
  reviewButton:
    "inline-flex min-h-8 items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 text-xs font-semibold text-brand-primary efek-tekan hover:bg-brand-primary hover:text-brand-on-primary active:scale-95",
  empty: "px-4 py-8 text-center text-sm text-text-muted",
  searchInput:
    "h-10 w-full rounded-field border border-neutral-line bg-neutral-surface pr-3 pl-9 text-sm text-text-default outline-none placeholder:text-text-muted hover:border-neutral-line-strong focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30",
} as const;

/** Teks pratinjau di baris induk: memudar saat detail dibuka (tinggi baris tetap, tidak melompat). */
export const previewClass = (open: boolean) =>
  `transition-opacity duration-200 motion-reduce:transition-none ${open ? "opacity-0" : "opacity-100"}`;
