import { useEffect, useRef } from "react";
import type { PermissionMatrixDomain } from "../../../types";

interface PermissionMatrixProps {
  domain: PermissionMatrixDomain;
  isSelected: (code: string) => boolean;
  onToggle: (code: string) => void;
  onToggleMany: (codes: string[]) => void;
  /** Hitungan terpilih / total seluruh domain (tanpa filter). */
  selectedCount: number;
  totalCount: number;
}

/** Checkbox dengan keadaan "sebagian" (indeterminate) untuk baris entitas. */
const TriStateCheckbox = ({ checked, partial, label, onChange }: { checked: boolean; partial: boolean; label: string; onChange: () => void }) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = partial;
  }, [partial]);
  return <input ref={ref} type="checkbox" checked={checked} onChange={onChange} aria-label={label} className="size-4 shrink-0 cursor-pointer accent-brand-primary" />;
};

// Satu domain = satu tabel: baris entitas, kolom aksi yang dipakai domain itu.
// Sel tanpa hak akses (kombinasi entitas-aksi yang tidak terdaftar) ditandai "–".
const PermissionMatrix = ({ domain, isSelected, onToggle, onToggleMany, selectedCount, totalCount }: PermissionMatrixProps) => {
  const visibleSelected = domain.codes.filter(isSelected).length;
  const allVisible = domain.codes.length > 0 && visibleSelected === domain.codes.length;

  return (
    <section id={`domain-${domain.domain}`} className="scroll-mt-24 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-line px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <h2 className="font-mono text-sm font-semibold text-brand-primary">{domain.domain}</h2>
          <span className="truncate text-xs text-text-muted">{domain.moduleName}</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="rounded-full bg-neutral-soft px-2 py-0.5 font-medium text-text-muted tabular-nums">
            {selectedCount}/{totalCount} dipilih
          </span>
          <button type="button" onClick={() => onToggleMany(domain.codes)} className="font-medium text-link hover:underline">
            {allVisible ? "Kosongkan" : "Pilih semua"}
          </button>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-neutral-line bg-neutral-soft text-[11px] font-semibold tracking-[0.04em] text-text-muted">
              <th className="sticky left-0 z-10 min-w-44 bg-neutral-soft py-2 pr-3 pl-4 uppercase">Entitas</th>
              {domain.actions.map((action) => (
                <th key={action} className="min-w-20 px-2 py-2 text-center font-mono font-medium normal-case">
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {domain.rows.map((row) => {
              const codes = Object.values(row.cells).map((p) => p.code);
              const count = codes.filter(isSelected).length;
              return (
                <tr key={row.entity} className="border-b border-neutral-line last:border-0 hover:bg-neutral-bg/60">
                  <th scope="row" className="sticky left-0 z-10 bg-neutral-surface py-2 pr-3 pl-4 font-normal">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <TriStateCheckbox
                        checked={count === codes.length}
                        partial={count > 0 && count < codes.length}
                        label={`Semua aksi ${domain.domain}.${row.entity}`}
                        onChange={() => onToggleMany(codes)}
                      />
                      <span className="font-mono text-sm text-text-strong">{row.entity}</span>
                    </label>
                  </th>
                  {domain.actions.map((action) => {
                    const permission = row.cells[action];
                    if (!permission) {
                      return (
                        <td key={action} className="px-2 py-2 text-center text-text-subtle" aria-label="Tidak tersedia">
                          –
                        </td>
                      );
                    }
                    const checked = isSelected(permission.code);
                    // Nama & deskripsi tampil sebagai tooltip agar tabel tetap ringkas.
                    const tip = [permission.name, permission.description, permission.code].filter(Boolean).join("\n");
                    return (
                      <td key={action} className={`px-2 py-2 text-center ${checked ? "bg-brand-primary-soft/60" : ""}`}>
                        <label title={tip} className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-soft">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggle(permission.code)}
                            aria-label={permission.name ? `${permission.name} (${permission.code})` : permission.code}
                            className="size-4 cursor-pointer accent-brand-primary"
                          />
                        </label>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default PermissionMatrix;
