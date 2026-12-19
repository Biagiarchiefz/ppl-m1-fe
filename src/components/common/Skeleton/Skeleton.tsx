import type { ReactNode } from "react";
import { tableUi } from "../Table/tableUi";

// Kerangka saat data dimuat. Bentuk dan ukurannya meniru isi aslinya supaya halaman
// tidak melompat ketika data tiba. Elemen kerangka disembunyikan dari pembaca layar;
// wadahnya yang memberi tahu lewat aria-busy / role="status".

/** Satu batang kerangka. Atur ukuran lewat className, mis. "h-4 w-36"; "mx-auto" untuk rata tengah. */
export const Skeleton = ({ className = "" }: { className?: string }) => (
  <span aria-hidden className={`block animate-pulse rounded bg-neutral-recessed motion-reduce:animate-none ${className}`} />
);

interface SkeletonRowsProps {
  /** Isi tiap kolom (urut sesuai kepala tabel). */
  cells: ReactNode[];
  rows?: number;
  /** Kelas padding sel, samakan dengan sel data asli, mis. "px-4 py-3". */
  cellClassName?: string;
  /** Tinggi baris, agar sama dengan baris asli (default h-16 untuk dua baris teks). */
  rowClassName?: string;
}

/** Baris-baris kerangka di dalam <tbody>, memakai garis pemisah yang sama dengan baris data. */
export const SkeletonRows = ({ cells, rows = 6, cellClassName = "px-4 py-3", rowClassName = "h-16" }: SkeletonRowsProps) => (
  <>
    {Array.from({ length: rows }, (_, row) => (
      <tr key={row} aria-hidden className={`${tableUi.divider} ${rowClassName}`}>
        {cells.map((cell, column) => (
          <td key={column} className={cellClassName}>
            {cell}
          </td>
        ))}
      </tr>
    ))}
  </>
);

/** Pil status (Aktif / Disetujui, dst.). */
export const SkeletonPill = ({ className = "w-16" }: { className?: string }) => <Skeleton className={`h-6 rounded-full ${className}`} />;

/** Dua baris teks: judul + keterangan kecil (nama + email, nama + kode, dst.). */
export const SkeletonTitle = ({ title = "w-36", subtitle = "w-44" }: { title?: string; subtitle?: string }) => (
  <>
    <Skeleton className={`h-4 ${title}`} />
    <Skeleton className={`mt-2 h-3 ${subtitle}`} />
  </>
);
