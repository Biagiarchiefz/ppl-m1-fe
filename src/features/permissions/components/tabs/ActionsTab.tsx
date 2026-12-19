import { Fragment } from "react";
import { ClipboardCheck, Plus, RotateCcw } from "lucide-react";
import RowMenu from "../../../../components/common/RowMenu/RowMenu";
import ReviewDialog from "../ReviewDialog";
import ActionFormModal from "../ActionFormModal";
import RegistrySection from "../RegistrySection";
import { useExpandedRows } from "../../../../hooks/useExpandedRows";
import { DetailRow, ExpandButton } from "../../../../components/common/Table/RowDetail";
import { StatusBadge } from "../ContractIssues";
import { previewClass, ui } from "../registryUi";
import { useActionsTab } from "../../hooks/useActionsTab";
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

// Kosakata aksi: standar (langsung bisa dipakai) + kustom usulan modul (menunggu super admin).
// Layar lebar: tabel aksi kustom di kiri; di kanan daftar aksi standar sebagai rujukan,
// lalu tombol "Usulkan aksi" di bawahnya.
const ActionsTab = ({ access, reference, ctx, intro, loading }: TabProps) => {
  const t = useActionsTab();
  const rows = useExpandedRows();
  const standard = reference.actions.filter((a) => a.is_standard);
  const moduleOptions = reference.modules.map((m) => ({ value: m.code, label: `${m.code} — ${m.name}` }));
  const custom = reference.actions.filter((a) => !a.is_standard && (!access.ownModule || a.module === access.ownModule || a.status === "approved"));

  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <RegistrySection
          title="Aksi kustom"
          count={loading ? undefined : custom.length}
          description={`${intro} Aksi kustom juga bisa diusulkan lewat “Usulkan aksi baru” saat menambah hak akses.`}
        >
          <table aria-busy={loading} className={`${ui.table} min-w-[560px]`}>
            <thead>
              <tr className={ui.headRow}>
                <th className={ui.th}>Aksi</th>
                <th className={ui.th}>Pengusul</th>
                <th className={`${ui.th} text-center`}>Hak akses</th>
                <th className={ui.th}>Status</th>
                <th className={`${ui.th} w-40 text-center`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {custom.map((action) => {
                const open = rows.isOpen(action.code);
                const detailId = `detail-action-${action.code}`;
                return (
                  <Fragment key={action.code}>
                    <tr className={ui.expandableRow}>
                      <td className={ui.td}>
                        <div className="flex items-start gap-1.5">
                          <ExpandButton open={open} onToggle={() => rows.toggle(action.code)} label={action.code} controls={detailId} />
                          <div className="min-w-0 pt-0.5">
                            <p className="font-mono text-sm font-semibold text-text-strong">{action.code}</p>
                            <p aria-hidden={open} className={`max-w-[300px] truncate text-xs text-text-muted ${previewClass(open)}`}>{action.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`${ui.td} font-mono text-xs text-text-muted`}>{action.module}</td>
                      <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{action.permission_count}</td>
                      <td className={ui.td}><StatusBadge status={action.status} /></td>
                      <td className={ui.td}>
                        <div className={ui.actionCell}>
                          {access.canManage && action.status === "pending" && (
                            <button type="button" onClick={() => t.setDialog({ kind: "review", action })} aria-label={`Tinjau ${action.code}`} className={ui.reviewButton}>
                              <ClipboardCheck size={14} strokeWidth={1.8} aria-hidden /> Tinjau
                            </button>
                          )}
                          {/* Aksi yang ditolak bisa diajukan ulang oleh modul pengusulnya (atau super admin). */}
                          {action.status === "rejected" && (
                            <RowMenu
                              label={action.code}
                              items={[
                                {
                                  label: "Ajukan ulang",
                                  icon: RotateCcw,
                                  onSelect: () => t.setDialog({ kind: "propose", resubmit: action }),
                                  disabled: !action.module || !access.canEdit(action.module),
                                  hint: "Hanya modul pengusulnya",
                                },
                              ]}
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                    <DetailRow id={detailId} open={open} colSpan={5} title="Arti aksi">
                    {action.description}
                  </DetailRow>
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
                        <SkeletonTitle title="w-20" subtitle="w-52" />
                      </div>
                    </div>,
                    <Skeleton className="h-3 w-28" />,
                    <Skeleton className="mx-auto h-4 w-4" />,
                    <SkeletonPill className="w-20" />,
                    <div className={ui.actionCell}>
                      <Skeleton className="size-9 rounded-full" />
                    </div>,
                  ]}
                />
              )}
              {!loading && custom.length === 0 && (
                <tr>
                  <td colSpan={5} className={ui.empty}>Belum ada aksi kustom. Pakai aksi standar bila maknanya sudah sesuai.</td>
                </tr>
              )}
            </tbody>
          </table>
        </RegistrySection>

        {/* Kolom kanan: cek aksi standar dulu, baru usulkan aksi baru bila tidak ada yang cocok. */}
        <RegistrySection
          title="Aksi standar"
          count={loading ? undefined : standard.length}
          description="Langsung bisa dipakai. Arahkan kursor untuk melihat artinya."
          footer={
            <div className="flex flex-col gap-2 border-t border-neutral-line px-4 py-3">
              <p className="text-xs text-text-muted">Tidak ada aksi standar yang maknanya cocok?</p>
              <button type="button" onClick={() => t.setDialog({ kind: "propose" })} className={`${ui.primaryButton} justify-center`}>
                <Plus size={16} strokeWidth={1.8} aria-hidden /> Usulkan aksi
              </button>
            </div>
          }
        >
          <ul aria-busy={loading} className="flex flex-wrap gap-1.5 p-4">
            {loading &&
              ["w-12", "w-16", "w-14", "w-20", "w-12", "w-16", "w-24", "w-14", "w-16", "w-12", "w-20", "w-14"].map((width, i) => (
                <li key={i} aria-hidden>
                  <Skeleton className={`h-[22px] rounded-full ${width}`} />
                </li>
              ))}
            {standard.map((a) => (
              <li key={a.code} title={a.description} className="cursor-help rounded-full bg-neutral-soft px-2 py-0.5 font-mono text-xs text-text-default">
                {a.code}
              </li>
            ))}
          </ul>
        </RegistrySection>
      </div>

      {t.dialog?.kind === "propose" && (
        <ActionFormModal ownModule={access.ownModule} moduleOptions={moduleOptions} ctx={ctx} resubmit={t.dialog.resubmit} onClose={t.closeDialog} onSaved={t.onDone} />
      )}
      {t.dialog?.kind === "review" && (
        <ReviewDialog
          title="Tinjau aksi kustom"
          summary={
            <>
              <p className="font-mono text-sm font-semibold text-text-strong">{t.dialog.action.code}</p>
              <p className="mt-0.5 text-xs text-text-muted">
                Diusulkan modul <span className="font-mono">{t.dialog.action.module}</span> · dipakai {t.dialog.action.permission_count} hak akses
              </p>
            </>
          }
          descriptionLabel="Arti aksi"
          description={t.dialog.action.description}
          consequences={{
            approve: `aksi bisa dipakai semua modul. ${t.dialog.action.permission_count} hak akses yang memakainya tetap ditinjau satu per satu di tab Hak akses.`,
            reject: `${t.dialog.action.permission_count} hak akses menunggu yang memakai aksi ini ikut ditolak. Modul pengusul bisa mengajukan ulang dengan arti yang lebih jelas.`,
          }}
          onDecide={(decision) => (t.dialog?.kind === "review" ? t.review({ code: t.dialog.action.code, decision }) : Promise.resolve())}
          onClose={t.closeDialog}
          onDone={(decision) => t.onDone(decision === "approve" ? "Aksi disetujui." : "Aksi ditolak.")}
        />
      )}
    </>
  );
};

export default ActionsTab;
