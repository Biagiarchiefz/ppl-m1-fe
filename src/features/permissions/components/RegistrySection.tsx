import type { ReactNode } from "react";

interface RegistrySectionProps {
  title: string;
  /** Jumlah data, tampil sebagai pil kecil di samping judul. */
  count?: number;
  /** Penjelasan satu-dua kalimat untuk anggota modul lain. */
  description?: ReactNode;
  /** Tombol di kanan kepala kartu. */
  actions?: ReactNode;
  /** Baris pencarian/filter di bawah kepala kartu. */
  toolbar?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

// Satu kartu untuk setiap bagian katalog: kepala (judul, jumlah, penjelasan, tombol),
// toolbar opsional, lalu isi (biasanya tabel yang bisa digeser horizontal).
const RegistrySection = ({ title, count, description, actions, toolbar, footer, children }: RegistrySectionProps) => (
  <section className="overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-line px-4 py-3">
      <div className="min-w-0 max-w-3xl">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-text-strong">
          {title}
          {count !== undefined && (
            <span className="rounded-full bg-neutral-soft px-2 py-0.5 text-xs font-medium text-text-muted tabular-nums">{count}</span>
          )}
        </h2>
        {description && <p className="mt-0.5 text-xs leading-[18px] text-text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
    {toolbar && <div className="flex flex-wrap items-center gap-2 border-b border-neutral-line px-4 py-2.5">{toolbar}</div>}
    <div className="overflow-x-auto">{children}</div>
    {footer}
  </section>
);

export default RegistrySection;
