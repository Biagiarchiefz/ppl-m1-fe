import { Link, useNavigate } from "react-router";
import { Minus, Plus, Search } from "lucide-react";
import Alert from "../../../components/common/Alert/Alert";
import Breadcrumb from "../../../components/common/Breadcrumb/Breadcrumb";
import Button from "../../../components/common/Button/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog/ConfirmDialog";
import PermissionMatrix from "./PermissionMatrix";
import { usePermissionEditor } from "../hooks/useRolePermissionEditor";
import type { Permission, Role } from "../../../types";

interface RolePermissionEditorProps {
  role: Role;
  permissions: Permission[];
  initial: string[];
  moduleNames: Map<string, string>;
}

const scrollToDomain = (domain: string) => document.getElementById(`domain-${domain}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

// Halaman atur hak akses satu peran: navigasi domain di kiri, matriks entitas × aksi di
// kanan, dan bilah simpan yang menempel di bawah berisi ringkasan perubahan.
const RolePermissionEditor = ({ role, permissions, initial, moduleNames }: RolePermissionEditorProps) => {
  const e = usePermissionEditor(role, permissions, initial, moduleNames);
  const navigate = useNavigate();
  const totals = new Map(e.allDomains.map((d) => [d.domain, d.codes]));

  return (
    <div className="flex flex-col gap-4">
      {/* Kepala halaman */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          {/* Halaman bertingkat: jejak kembali ke daftar peran. Perubahan yang belum
              disimpan ditahan dulu lewat dialog konfirmasi. */}
          <Breadcrumb
            items={[{ label: "Peran & hak akses", to: "/admin/roles" }, { label: role.name }, { label: "Hak akses" }]}
            onNavigate={(event, to) => {
              if (!e.dirty) return;
              event.preventDefault();
              e.requestLeave(to);
            }}
          />
          <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl leading-tight font-medium text-text-strong">
            {role.name}
            <code className="rounded-full bg-neutral-soft px-2.5 py-0.5 font-mono text-xs font-normal text-text-muted">{role.code}</code>
            {!role.is_active && <span className="rounded-full bg-neutral-soft px-2.5 py-0.5 text-xs font-semibold text-text-muted">Nonaktif</span>}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {role.description ? `${role.description}. ` : ""}Centang hak akses yang dimiliki pengguna dengan peran ini. Arahkan kursor ke kotak centang untuk melihat artinya.
          </p>
        </div>
        <span className="rounded-full bg-brand-primary-soft px-3 py-1 text-sm font-medium text-brand-primary tabular-nums">
          {e.selected.length} dari {permissions.length} hak akses
        </span>
      </div>

      {permissions.length === 0 ? (
        <Alert tone="info">
          Belum ada hak akses yang disetujui. Daftarkan dan setujui hak akses lebih dulu di{" "}
          <Link to="/admin/permissions" className="font-semibold underline">Katalog Hak Akses</Link>.
        </Alert>
      ) : (
        <>
          {/* Pencarian & filter */}
          <div className="flex flex-wrap items-center gap-3 rounded-card border border-neutral-line bg-neutral-surface px-4 py-2.5 shadow-card">
            <div className="relative min-w-[220px] flex-1">
              <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted" aria-hidden />
              <input
                type="search"
                value={e.query}
                onChange={(event) => e.setQuery(event.target.value)}
                placeholder="Cari slug, nama, atau deskripsi hak akses"
                aria-label="Cari hak akses"
                className="h-10 w-full rounded-field border border-neutral-line bg-neutral-surface pr-3 pl-9 text-sm text-text-default outline-none placeholder:text-text-muted hover:border-neutral-line-strong focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-text-default">
              <input type="checkbox" checked={e.onlySelected} onChange={(event) => e.setOnlySelected(event.target.checked)} className="size-4 accent-brand-primary" />
              Tampilkan yang dipilih saja
            </label>
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
            {/* Navigasi domain: hitungan terpilih per domain, klik untuk melompat. */}
            <nav aria-label="Domain" className="lg:sticky lg:top-20">
              <ul className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {e.allDomains.map((d) => {
                  const count = e.countIn(d.codes);
                  return (
                    <li key={d.domain} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => scrollToDomain(d.domain)}
                        className="flex w-full items-center justify-between gap-3 rounded-field border border-neutral-line bg-neutral-surface px-3 py-2 text-left efek-tekan hover:border-neutral-line-strong hover:bg-neutral-soft"
                      >
                        <span className="min-w-0">
                          <span className="block font-mono text-sm font-semibold text-text-strong">{d.domain}</span>
                          <span className="block truncate text-xs text-text-muted">{d.moduleName}</span>
                        </span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${count > 0 ? "bg-brand-primary-soft text-brand-primary" : "bg-neutral-soft text-text-muted"}`}>
                          {count}/{d.codes.length}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex min-w-0 flex-col gap-4">
              {e.domains.map((d) => {
                const all = totals.get(d.domain) ?? d.codes;
                return (
                  <PermissionMatrix
                    key={d.domain}
                    domain={d}
                    isSelected={e.isSelected}
                    onToggle={e.toggle}
                    onToggleMany={e.toggleMany}
                    selectedCount={e.countIn(all)}
                    totalCount={all.length}
                  />
                );
              })}
              {e.domains.length === 0 && (
                <p className="rounded-card border border-dashed border-neutral-line-strong px-4 py-8 text-center text-sm text-text-muted">
                  {e.onlySelected && e.query === "" ? "Peran ini belum punya hak akses." : "Tidak ada hak akses yang cocok dengan pencarian."}
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {/* Bilah simpan: selalu terlihat, ringkasan perubahan sebelum disimpan. */}
      <div className="sticky bottom-0 z-20 -mx-1 mt-2 rounded-card border border-neutral-line bg-neutral-surface/95 px-4 py-3 shadow-card backdrop-blur">
        {e.saveError && <div className="mb-3"><Alert>{e.saveError}</Alert></div>}
        {e.showChanges && e.dirty && (
          <ul className="mb-3 max-h-48 overflow-y-auto border-b border-neutral-line pb-3 text-sm">
            {e.changes.added.map((code) => (
              <li key={code} className="flex items-center gap-2 py-0.5 text-success">
                <Plus size={14} strokeWidth={2} aria-hidden /> <code className="font-mono">{code}</code>
                <span className="truncate text-xs text-text-muted">{e.describe(code)?.name}</span>
              </li>
            ))}
            {e.changes.removed.map((code) => (
              <li key={code} className="flex items-center gap-2 py-0.5 text-danger">
                <Minus size={14} strokeWidth={2} aria-hidden /> <code className="font-mono">{code}</code>
                <span className="truncate text-xs text-text-muted">{e.describe(code)?.name}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-muted" aria-live="polite">
            {e.dirty ? (
              <>
                Perubahan: <span className="font-semibold text-success">+{e.changes.added.length} ditambah</span>,{" "}
                <span className="font-semibold text-danger">−{e.changes.removed.length} dicabut</span>{" "}
                <button type="button" onClick={() => e.setShowChanges(!e.showChanges)} className="ml-1 font-medium text-link hover:underline">
                  {e.showChanges ? "Sembunyikan" : "Lihat"}
                </button>
              </>
            ) : (
              "Belum ada perubahan."
            )}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={e.reset} disabled={!e.dirty || e.saving}>
              Batalkan perubahan
            </Button>
            <Button type="button" size="sm" className="w-auto" onClick={e.save} disabled={!e.dirty} loading={e.saving}>
              {e.saving ? "Menyimpan..." : "Simpan hak akses"}
            </Button>
          </div>
        </div>
      </div>

      {e.leaveTo && (
        <ConfirmDialog
          title="Tinggalkan halaman?"
          confirmLabel="Tinggalkan"
          onConfirm={async () => {}}
          onClose={() => e.requestLeave(null)}
          onDone={() => navigate(e.leaveTo ?? "/admin/roles")}
        >
          Ada {e.changes.added.length + e.changes.removed.length} perubahan hak akses yang belum disimpan. Perubahan itu akan hilang.
        </ConfirmDialog>
      )}
    </div>
  );
};

export default RolePermissionEditor;
