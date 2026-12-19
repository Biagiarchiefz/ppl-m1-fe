import { Fragment } from "react";
import { ClipboardCheck, FileJson, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Alert from "../../../../components/common/Alert/Alert";
import Pagination from "../../../../components/common/Pagination/Pagination";
import Select from "../../../../components/common/Select/Select";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowMenu from "../../../../components/common/RowMenu/RowMenu";
import ReviewDialog from "../ReviewDialog";
import PermissionFormModal from "../PermissionFormModal";
import PermissionImportModal from "../PermissionImportModal";
import RegistrySection from "../RegistrySection";
import { useExpandedRows } from "../../../../hooks/useExpandedRows";
import { DetailRow, ExpandButton, ExpandSpacer } from "../../../../components/common/Table/RowDetail";
import { StatusBadge } from "../ContractIssues";
import { previewClass, ui } from "../registryUi";
import { STATUS_OPTIONS, usePermissionsTab } from "../../hooks/usePermissionsTab";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";
import { Skeleton, SkeletonPill, SkeletonRows, SkeletonTitle } from "../../../../components/common/Skeleton/Skeleton";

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
  const rows = useExpandedRows();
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
        <table aria-busy={t.loading} className={`${ui.table} min-w-[760px] ${t.loading && t.permissions.length > 0 ? "opacity-60" : ""}`}>
          <thead>
            <tr className={ui.headRow}>
              <th className={ui.th}>Hak akses</th>
              <th className={ui.th}>Modul</th>
              <th className={ui.th}>Status</th>
              <th className={`${ui.th} text-center`}>Peran</th>
              <th className={`${ui.th} w-40 text-center`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {t.permissions.map((permission) => {
              const editable = access.canEdit(permission.module);
              const open = rows.isOpen(permission.slug);
              const detailId = `detail-perm-${permission.slug}`;
              return (
                <Fragment key={permission.slug}>
                  <tr className={ui.expandableRow}>
                    <td className={ui.td}>
                      <div className="flex items-start gap-1.5">
                        {permission.description ? (
                          <ExpandButton open={open} onToggle={() => rows.toggle(permission.slug)} label={permission.slug} controls={detailId} />
                        ) : (
                          <ExpandSpacer />
                        )}
                        <div className="min-w-0 pt-0.5">
                          <Slug slug={permission.slug} />
                          {/* Ringkas: nama + awal deskripsi satu baris; isi lengkap di baris detail. */}
                          <p className="max-w-[460px] truncate text-xs text-text-muted">
                            <span className="text-text-default">{permission.name}</span>
                            {permission.description && <span aria-hidden={open} className={previewClass(open)}> · {permission.description}</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={`${ui.td} font-mono text-xs text-text-muted`}>{permission.module}</td>
                    <td className={ui.td}><StatusBadge status={permission.status} /></td>
                    <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{permission.role_count}</td>
                    <td className={ui.td}>
                      <div className={ui.actionCell}>
                        {access.canManage && permission.status === "pending" && (
                          <button type="button" onClick={() => t.setDialog({ kind: "review", permission })} aria-label={`Tinjau ${permission.slug}`} className={ui.reviewButton}>
                            <ClipboardCheck size={14} strokeWidth={1.8} aria-hidden /> Tinjau
                          </button>
                        )}
                        <RowMenu
                          label={permission.slug}
                          items={[
                            {
                              label: "Ubah nama & deskripsi",
                              icon: Pencil,
                              onSelect: () => t.setDialog({ kind: "edit", permission }),
                              disabled: !editable,
                              hint: "Milik modul lain",
                            },
                            {
                              label: "Hapus",
                              icon: Trash2,
                              tone: "danger",
                              onSelect: () => t.setDialog({ kind: "delete", permission }),
                              disabled: !editable || permission.role_count > 0,
                              hint: !editable ? "Milik modul lain" : `Dipakai ${permission.role_count} peran; cabut dulu dari peran`,
                            },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                  {permission.description ? (
                    <DetailRow id={detailId} open={open} colSpan={5}>
                      {permission.description}
                    </DetailRow>
                  ) : (
                    // Tanpa deskripsi: baris pemisah saja, agar garis antarbaris tetap konsisten.
                    <tr aria-hidden className={ui.divider}><td colSpan={5} className="p-0" /></tr>
                  )}
                </Fragment>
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
              <SkeletonRows
                rows={7}
                rowClassName="h-14"
                cellClassName={ui.td}
                cells={[
                  <div className="flex items-start gap-1.5">
                    <span className="-ml-1 size-7 shrink-0" />
                    <div className="min-w-0 flex-1 pt-0.5">
                      <SkeletonTitle title="w-52" subtitle="w-72" />
                    </div>
                  </div>,
                  <Skeleton className="h-3 w-28" />,
                  <SkeletonPill className="w-20" />,
                  <Skeleton className="mx-auto h-4 w-4" />,
                  <div className={ui.actionCell}>
                    <Skeleton className="size-9 rounded-full" />
                  </div>,
                ]}
              />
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
        <ReviewDialog
          title="Tinjau hak akses"
          summary={
            <>
              <Slug slug={t.dialog.permission.slug} />
              <p className="mt-0.5 text-text-default">{t.dialog.permission.name}</p>
              <p className="mt-0.5 text-xs text-text-muted">
                Diajukan modul <span className="font-mono">{t.dialog.permission.module}</span>
              </p>
            </>
          }
          descriptionLabel="Deskripsi"
          description={t.dialog.permission.description}
          consequences={{
            approve: "hak akses bisa dipasang ke peran, lalu ikut masuk ke token pengguna.",
            reject: "keputusan final. Admin modul bisa menghapus, memperbaiki, lalu mengajukan ulang.",
          }}
          onDecide={(decision) => (t.dialog?.kind === "review" ? t.reviewPermission({ slug: t.dialog.permission.slug, decision }) : Promise.resolve())}
          onClose={t.closeDialog}
          onDone={(decision) => t.onSaved(decision === "approve" ? "Hak akses disetujui." : "Hak akses ditolak.")}
        />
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
