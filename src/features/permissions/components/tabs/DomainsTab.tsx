import { Fragment } from "react";
import { Ban, CircleCheck, Plus } from "lucide-react";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowAction from "../../../../components/common/RowAction/RowAction";
import { DomainFormModal } from "../DomainForm";
import RegistrySection from "../RegistrySection";
import { useExpandedRows } from "../../../../hooks/useExpandedRows";
import { DetailRow, ExpandButton, ExpandSpacer } from "../../../../components/common/Table/RowDetail";
import { StatusBadge } from "../ContractIssues";
import { previewClass, ui } from "../registryUi";
import { useDomainsTab } from "../../hooks/useDomainsTab";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";
import { Skeleton, SkeletonPill, SkeletonRows, SkeletonTitle } from "../../../../components/common/Skeleton/Skeleton";

interface TabProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
  intro: string;
  /** Data acuan registry (modul, domain, aksi) masih dimuat. */
  loading: boolean;
}

// Domain milik modul. Admin modul hanya melihat domain modulnya; super admin melihat semua
// dan dapat menangguhkan domain yang melanggar kontrak (MVP: domain baru langsung aktif).
const DomainsTab = ({ access, reference, ctx, intro, loading }: TabProps) => {
  const t = useDomainsTab();
  const rows = useExpandedRows();
  const domains = access.ownModule ? reference.domains.filter((d) => d.module === access.ownModule) : reference.domains;
  // Satu modul hanya satu domain: modul yang sudah punya domain tidak bisa dipilih lagi.
  const hasDomain = (module: string) => reference.domains.some((d) => d.module === module);
  const moduleOptions = reference.modules
    .filter((m) => !hasDomain(m.code))
    .map((m) => ({ value: m.code, label: `${m.code} — ${m.name}` }));
  const canCreate = access.ownModule ? !hasDomain(access.ownModule) : moduleOptions.length > 0;

  return (
    <>
      <RegistrySection
        title="Domain bisnis"
        count={loading ? undefined : domains.length}
        description={
          <>
            {intro} Domain adalah segmen pertama slug, berupa fungsi bisnis (mis. <code className="font-mono">logistics</code>), bukan kode modul.
          </>
        }
        actions={
          canCreate && (
            <button type="button" onClick={() => t.setDialog({ kind: "create" })} className={ui.primaryButton}>
              <Plus size={16} strokeWidth={1.8} aria-hidden /> Tambah domain
            </button>
          )
        }
      >
        <table aria-busy={loading} className={`${ui.table} min-w-[640px]`}>
          <thead>
            <tr className={ui.headRow}>
              <th className={ui.th}>Domain</th>
              <th className={ui.th}>Modul pemilik</th>
              <th className={`${ui.th} text-center`}>Hak akses</th>
              <th className={ui.th}>Status</th>
              {access.canManage && <th className={`${ui.th} w-20 text-center`}>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {domains.map((domain) => {
              const open = rows.isOpen(domain.code);
              const detailId = `detail-domain-${domain.code}`;
              return (
                <Fragment key={domain.code}>
                  <tr className={ui.expandableRow}>
                    <td className={ui.td}>
                      <div className="flex items-start gap-1.5">
                        {domain.description ? (
                          <ExpandButton open={open} onToggle={() => rows.toggle(domain.code)} label={domain.code} controls={detailId} />
                        ) : (
                          <ExpandSpacer />
                        )}
                        <div className="min-w-0 pt-0.5">
                          <p className="font-mono text-sm font-semibold text-text-strong">{domain.code}</p>
                          <p className="max-w-[380px] truncate text-xs text-text-muted">
                            <span className="text-text-default">{domain.name}</span>
                            {domain.description && <span aria-hidden={open} className={previewClass(open)}> · {domain.description}</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={`${ui.td} font-mono text-xs text-text-muted`}>{domain.module}</td>
                    <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{domain.permission_count}</td>
                    <td className={ui.td}><StatusBadge status={domain.status} /></td>
                    {access.canManage && (
                      <td className={`${ui.td} text-center`}>
                        {domain.status === "active" ? (
                          <RowAction icon={Ban} tone="danger" label={`Tangguhkan ${domain.code}`} hint="Tangguhkan" onClick={() => t.setDialog({ kind: "toggle", domain })} />
                        ) : (
                          <RowAction icon={CircleCheck} tone="success" label={`Aktifkan ${domain.code}`} hint="Aktifkan" onClick={() => t.setDialog({ kind: "toggle", domain })} />
                        )}
                      </td>
                    )}
                  </tr>
                  {domain.description ? (
                    <DetailRow id={detailId} open={open} colSpan={access.canManage ? 5 : 4} title="Cakupan fungsi">
                      {domain.description}
                    </DetailRow>
                  ) : (
                    // Tanpa deskripsi: baris pemisah saja, agar garis antarbaris tetap konsisten.
                    <tr aria-hidden className={ui.divider}><td colSpan={access.canManage ? 5 : 4} className="p-0" /></tr>
                  )}
                </Fragment>
              );
            })}
            {loading && (
              <SkeletonRows
                rows={4}
                rowClassName="h-14"
                cellClassName={ui.td}
                cells={[
                  <div className="flex items-start gap-1.5">
                    <span className="-ml-1 size-7 shrink-0" />
                    <div className="min-w-0 flex-1 pt-0.5">
                      <SkeletonTitle title="w-24" subtitle="w-56" />
                    </div>
                  </div>,
                  <Skeleton className="h-3 w-28" />,
                  <Skeleton className="mx-auto h-4 w-4" />,
                  <SkeletonPill className="w-16" />,
                  ...(access.canManage ? [<Skeleton className="mx-auto size-9 rounded-full" />] : []),
                ]}
              />
            )}
            {!loading && domains.length === 0 && (
              <tr>
                <td colSpan={5} className={ui.empty}>Belum ada domain. Daftarkan domain bisnis modul sebelum menambah hak akses.</td>
              </tr>
            )}
          </tbody>
        </table>
      </RegistrySection>

      {t.dialog?.kind === "create" && (
        <DomainFormModal ownModule={access.ownModule} moduleOptions={moduleOptions} ctx={ctx} onClose={t.closeDialog} onSaved={t.onSaved} />
      )}
      {t.dialog?.kind === "toggle" && (
        <ConfirmDialog
          title={t.dialog.domain.status === "active" ? "Tangguhkan domain" : "Aktifkan domain"}
          confirmLabel={t.dialog.domain.status === "active" ? "Tangguhkan" : "Aktifkan"}
          tone={t.dialog.domain.status === "active" ? "danger" : "primary"}
          onConfirm={() => (t.dialog?.kind === "toggle" ? t.toggleDomain(t.dialog.domain) : Promise.resolve())}
          onClose={t.closeDialog}
          onDone={() => t.onSaved("Status domain diperbarui.")}
        >
          {t.dialog.domain.status === "active"
            ? "Modul pemilik tidak bisa mendaftarkan hak akses baru di domain ini sampai diaktifkan kembali. Hak akses yang sudah ada tidak berubah."
            : "Modul pemilik dapat kembali mendaftarkan hak akses di domain ini."}{" "}
          Domain: <code className="font-mono text-text-default">{t.dialog.domain.code}</code>
        </ConfirmDialog>
      )}
    </>
  );
};

export default DomainsTab;
