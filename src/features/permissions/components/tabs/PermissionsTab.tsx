import { Check, FileJson, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import Alert from "../../../../components/common/Alert/Alert";
import Pagination from "../../../../components/common/Pagination/Pagination";
import Select from "../../../../components/common/Select/Select";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowAction from "../../../../components/common/RowAction/RowAction";
import PermissionFormModal from "../PermissionFormModal";
import PermissionImportModal from "../PermissionImportModal";
import { DomainBadge, StatusBadge } from "../ContractIssues";
import { STATUS_OPTIONS, usePermissionsTab } from "../../hooks/usePermissionsTab";
import { rowNumber } from "../../../../utils/pagination";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";

interface TabProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
}

const PermissionsTab = ({ access, reference, ctx }: TabProps) => {
  const t = usePermissionsTab(access);
  const domainOptions = reference.domains.map((d) => ({ value: d.code, label: d.code }));
  const moduleOptions = reference.modules.map((m) => ({ value: m.code, label: m.code }));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-muted">
          {access.ownModule
            ? "Seluruh katalog bisa dilihat agar slug yang sudah ada dipakai ulang. Hak akses yang Anda daftarkan menunggu persetujuan super admin."
            : "Semua hak akses dari seluruh modul. Hak akses berstatus menunggu perlu disetujui sebelum bisa dipasang ke peran."}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => t.setDialog({ kind: "import" })} className="flex min-h-10 items-center gap-2 rounded-full border border-neutral-line-strong bg-neutral-surface px-4 text-sm font-medium text-text-default efek-tekan hover:bg-neutral-soft">
            <FileJson size={18} strokeWidth={1.6} /> Impor JSON
          </button>
          <button type="button" onClick={() => t.setDialog({ kind: "create" })} className="flex min-h-10 items-center gap-2 rounded-full efek-tekan bg-brand-primary px-4 text-sm font-semibold text-brand-on-primary hover:bg-brand-primary-strong">
            <Plus size={18} strokeWidth={1.8} /> Tambah hak akses
          </button>
        </div>
      </div>
      {t.error && <div className="mt-4"><Alert>{t.error}</Alert></div>}

      <section className="mt-4 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-line p-4">
          <div className="relative min-w-[240px] flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
            <input
              type="search"
              value={t.query}
              onChange={(event) => t.changeQuery(event.target.value)}
              placeholder="Cari slug, nama, atau deskripsi"
              aria-label="Cari hak akses"
              className="h-10 w-full rounded-field border border-neutral-line bg-neutral-surface hover:border-neutral-line-strong pl-10 pr-3 text-sm text-text-default outline-none placeholder:text-text-muted focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select label="Filter modul" hideLabel className="w-48" value={t.module} placeholder="Semua modul" options={moduleOptions} onChange={t.changeModule} />
            <Select label="Filter domain" hideLabel className="w-40" value={t.domain} placeholder="Semua domain" options={domainOptions} onChange={t.changeDomain} />
            <Select label="Filter status" hideLabel className="w-40" value={t.status} placeholder="Semua status" options={STATUS_OPTIONS} onChange={t.changeStatus} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className={`w-full min-w-[860px] border-collapse text-left ${t.loading ? "opacity-60" : ""}`}>
            <thead>
              <tr className="border-b border-neutral-line bg-neutral-soft text-xs font-semibold uppercase tracking-[0.04em] text-text-muted">
                <th className="w-14 px-4 py-3 text-center">No</th>
                <th className="px-4 py-3">Hak akses</th>
                <th className="px-4 py-3">Domain</th>
                <th className="px-4 py-3">Modul</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Dipakai</th>
                <th className="w-36 px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {t.permissions.map((permission, index) => {
                const editable = access.canEdit(permission.module);
                return (
                  <tr key={permission.slug} className="border-b border-neutral-line align-top last:border-0 hover:bg-neutral-bg/60">
                    <td className="px-4 py-3 text-center text-sm text-text-muted tabular-nums">{rowNumber(t.data?.meta, index)}</td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-sm text-text-strong">{permission.slug}</p>
                      <p className="text-sm text-text-default">{permission.name}</p>
                      <p className="mt-0.5 text-xs text-text-muted">{permission.description}</p>
                    </td>
                    <td className="px-4 py-3"><DomainBadge domain={permission.domain} /></td>
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{permission.module}</td>
                    <td className="px-4 py-3"><StatusBadge status={permission.status} /></td>
                    <td className="px-4 py-3 text-center text-sm text-text-muted tabular-nums">{permission.role_count} peran</td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-1">
                        {access.canManage && permission.status === "pending" && (
                          <>
                            <RowAction icon={Check} tone="success" label={`Setujui ${permission.slug}`} hint="Setujui" onClick={() => t.setDialog({ kind: "review", permission, decision: "approve" })} />
                            <RowAction icon={X} tone="danger" label={`Tolak ${permission.slug}`} hint="Tolak" onClick={() => t.setDialog({ kind: "review", permission, decision: "reject" })} />
                          </>
                        )}
                        <RowAction icon={Pencil} label={`Ubah ${permission.slug}`} hint={editable ? "Ubah nama & deskripsi" : "Milik modul lain"} disabled={!editable} onClick={() => t.setDialog({ kind: "edit", permission })} />
                        <RowAction
                          icon={Trash2}
                          tone="danger"
                          label={`Hapus ${permission.slug}`}
                          hint={!editable ? "Milik modul lain" : permission.role_count > 0 ? `Dipakai ${permission.role_count} peran` : "Hapus"}
                          disabled={!editable || permission.role_count > 0}
                          onClick={() => t.setDialog({ kind: "delete", permission })}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!t.loading && t.permissions.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-text-muted">
                    {t.hasFilter ? "Tidak ada hak akses yang cocok dengan filter." : "Belum ada hak akses terdaftar."}
                  </td>
                </tr>
              )}
              {t.loading && t.permissions.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-text-muted">Memuat data...</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination meta={t.data?.meta ?? null} itemCount={t.permissions.length} noun="hak akses" onPageChange={t.setPage} />
      </section>

      {(t.dialog?.kind === "create" || t.dialog?.kind === "edit") && (
        <PermissionFormModal
          permission={t.dialog.kind === "edit" ? t.dialog.permission : null}
          access={access}
          reference={reference}
          ctx={ctx}
          onClose={t.closeDialog}
          onSaved={t.onSaved}
        />
      )}
      {t.dialog?.kind === "import" && <PermissionImportModal access={access} reference={reference} ctx={ctx} onClose={t.closeDialog} onSaved={t.onSaved} />}
      {t.dialog?.kind === "review" && (
        <ConfirmDialog
          title={t.dialog.decision === "approve" ? "Setujui hak akses" : "Tolak hak akses"}
          confirmLabel={t.dialog.decision === "approve" ? "Setujui" : "Tolak"}
          tone={t.dialog.decision === "approve" ? "primary" : "danger"}
          onConfirm={() =>
            t.dialog?.kind === "review" ? t.reviewPermission({ slug: t.dialog.permission.slug, decision: t.dialog.decision }) : Promise.resolve()
          }
          onClose={t.closeDialog}
          onDone={() => t.onSaved(t.dialog?.kind === "review" && t.dialog.decision === "approve" ? "Hak akses disetujui." : "Hak akses ditolak.")}
        >
          Hak akses <code className="font-mono text-text-default">{t.dialog.permission.slug}</code> ({t.dialog.permission.name}) dari modul{" "}
          {t.dialog.permission.module}.{" "}
          {t.dialog.decision === "approve"
            ? "Setelah disetujui, hak akses ini bisa dipasang ke peran dan divisi, lalu ikut masuk ke token pengguna."
            : "Keputusan ini final. Admin modul bisa menghapusnya, memperbaiki, lalu mengajukan ulang."}
        </ConfirmDialog>
      )}
      {t.dialog?.kind === "delete" && (
        <ConfirmDialog
          title="Hapus hak akses"
          confirmLabel="Hapus"
          onConfirm={() => t.deletePermission(t.dialog?.kind === "delete" ? t.dialog.permission.slug : "")}
          onClose={t.closeDialog}
          onDone={() => t.onSaved("Hak akses dihapus.")}
        >
          Slug <code className="font-mono text-text-default">{t.dialog.permission.slug}</code> akan dihapus dari katalog. Modul yang masih
          memeriksa slug ini di kodenya akan selalu menolak akses (HTTP 403).
        </ConfirmDialog>
      )}
    </>
  );
};

export default PermissionsTab;
