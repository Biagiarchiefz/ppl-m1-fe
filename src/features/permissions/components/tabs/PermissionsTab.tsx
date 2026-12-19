import { Check, FileJson, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import Alert from "../../../../components/common/Alert/Alert";
import Pagination from "../../../../components/common/Pagination/Pagination";
import Select from "../../../../components/common/Select/Select";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowAction from "../../../../components/common/RowAction/RowAction";
import PermissionFormModal from "../PermissionFormModal";
import PermissionImportModal from "../PermissionImportModal";
import RegistrySection from "../RegistrySection";
import { StatusBadge } from "../ContractIssues";
import { ui } from "../registryUi";
import { STATUS_OPTIONS, usePermissionsTab } from "../../hooks/usePermissionsTab";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";

interface TabProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
  intro: string;
}

/** Slug dengan segmen domain diberi warna, agar struktur domain.entitas.aksi terbaca sekilas. */
const Slug = ({ slug }: { slug: string }) => {
  const [domain, ...rest] = slug.split(".");
  return (
    <span className="font-mono text-sm text-text-strong">
      <span className="text-brand-primary">{domain}</span>.{rest.join(".")}
    </span>
  );
};

const PermissionsTab = ({ access, reference, ctx, intro }: TabProps) => {
  const t = usePermissionsTab(access);
  const domainOptions = reference.domains.map((d) => ({ value: d.code, label: d.code }));
  const moduleOptions = reference.modules.map((m) => ({ value: m.code, label: m.code }));

  return (
    <>
      <RegistrySection
        title="Hak akses"
        count={t.data?.meta?.total}
        description={intro}
        actions={
          <>
            <button type="button" onClick={() => t.setDialog({ kind: "import" })} className={ui.secondaryButton}>
              <FileJson size={16} strokeWidth={1.6} aria-hidden /> Impor JSON
            </button>
            <button type="button" onClick={() => t.setDialog({ kind: "create" })} className={ui.primaryButton}>
              <Plus size={16} strokeWidth={1.8} aria-hidden /> Tambah hak akses
            </button>
          </>
        }
        toolbar={
          <>
            <div className="relative min-w-[220px] flex-1">
              <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted" aria-hidden />
              <input
                type="search"
                value={t.query}
                onChange={(event) => t.changeQuery(event.target.value)}
                placeholder="Cari slug, nama, atau deskripsi"
                aria-label="Cari hak akses"
                className={ui.searchInput}
              />
            </div>
            <Select label="Filter modul" hideLabel className="w-44" value={t.module} placeholder="Semua modul" options={moduleOptions} onChange={t.changeModule} />
            <Select label="Filter domain" hideLabel className="w-36" value={t.domain} placeholder="Semua domain" options={domainOptions} onChange={t.changeDomain} />
            <Select label="Filter status" hideLabel className="w-36" value={t.status} placeholder="Semua status" options={STATUS_OPTIONS} onChange={t.changeStatus} />
          </>
        }
        footer={<Pagination meta={t.data?.meta ?? null} itemCount={t.permissions.length} noun="hak akses" onPageChange={t.setPage} />}
      >
        {t.error && (
          <div className="px-4 pt-3">
            <Alert>{t.error}</Alert>
          </div>
        )}
        <table className={`${ui.table} min-w-[760px] ${t.loading ? "opacity-60" : ""}`}>
          <thead>
            <tr className={ui.headRow}>
              <th className={ui.th}>Hak akses</th>
              <th className={ui.th}>Modul</th>
              <th className={ui.th}>Status</th>
              <th className={`${ui.th} text-center`}>Peran</th>
              <th className={`${ui.th} w-32 text-right`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {t.permissions.map((permission) => {
              const editable = access.canEdit(permission.module);
              return (
                <tr key={permission.slug} className={ui.row}>
                  <td className={ui.td}>
                    <Slug slug={permission.slug} />
                    <p className="max-w-[520px] truncate text-xs text-text-muted" title={permission.description}>
                      <span className="text-text-default">{permission.name}</span>
                      {permission.description && <> · {permission.description}</>}
                    </p>
                  </td>
                  <td className={`${ui.td} font-mono text-xs text-text-muted`}>{permission.module}</td>
                  <td className={ui.td}><StatusBadge status={permission.status} /></td>
                  <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{permission.role_count}</td>
                  <td className={ui.td}>
                    <div className="flex justify-end gap-0.5">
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
                <td colSpan={5} className={ui.empty}>
                  {t.hasFilter ? "Tidak ada hak akses yang cocok dengan filter." : "Belum ada hak akses terdaftar."}
                </td>
              </tr>
            )}
            {t.loading && t.permissions.length === 0 && (
              <tr>
                <td colSpan={5} className={ui.empty}>Memuat data...</td>
              </tr>
            )}
          </tbody>
        </table>
      </RegistrySection>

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
