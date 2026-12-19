import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { tableUi } from "./tableUi";

interface ExpandButtonProps {
  open: boolean;
  onToggle: () => void;
  /** Nama baris untuk pembaca layar, mis. slug. */
  label: string;
  /** id baris detail yang dikendalikan tombol ini. */
  controls: string;
}

/** Tombol chevron di awal baris tabel untuk membuka/menutup baris detail di bawahnya. */
export const ExpandButton = ({ open, onToggle, label, controls }: ExpandButtonProps) => (
  <button
    type="button"
    onClick={onToggle}
    aria-expanded={open}
    aria-controls={controls}
    aria-label={`${open ? "Tutup" : "Lihat"} detail ${label}`}
    title={open ? "Tutup detail" : "Lihat detail"}
    className={`-ml-1 grid size-7 shrink-0 place-items-center rounded-full efek-tekan hover:bg-neutral-soft hover:text-text-strong active:scale-90 ${open ? "text-brand-primary" : "text-text-muted"}`}
  >
    <ChevronRight
      size={16}
      strokeWidth={1.8}
      aria-hidden
      className={`transition-transform duration-250 ease-(--ease-standard) motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
    />
  </button>
);

/** Ruang kosong selebar tombol chevron, agar baris tanpa detail tetap sejajar. */
export const ExpandSpacer = () => <span aria-hidden className="-ml-1 size-7 shrink-0" />;

interface DetailRowProps {
  id: string;
  open: boolean;
  colSpan: number;
  /** Judul kecil di atas isi; kosongkan bila isinya sudah punya judul sendiri. */
  title?: string;
  /** true = isi selebar penuh (mis. tabel/grid), bukan kolom teks ±80 karakter. */
  wide?: boolean;
  children: ReactNode;
}

/**
 * Baris detail selebar tabel di bawah baris induk. Selalu dirender agar buka/tutup bisa
 * dianimasikan (tinggi grid 0fr ↔ 1fr + opacity); saat tertutup isinya `inert`.
 */
export const DetailRow = ({ id, open, colSpan, title = "Deskripsi", wide = false, children }: DetailRowProps) => (
  <tr id={id} className={tableUi.divider}>
    <td colSpan={colSpan} className="p-0">
      <div
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-(--ease-standard) motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          {/* Garis vertikal di kiri menandai deskripsi milik baris di atasnya. */}
          <div className="mr-3 mb-3 ml-[42px] border-l-2 border-brand-primary/40 pl-3">
            {title && <p className="text-[11px] font-semibold tracking-[0.04em] text-text-subtle uppercase">{title}</p>}
            <div className={`${title ? "mt-0.5 " : ""}${wide ? "" : "max-w-[80ch] "}text-sm leading-6 whitespace-pre-line text-text-default`}>{children}</div>
          </div>
        </div>
      </div>
    </td>
  </tr>
);
