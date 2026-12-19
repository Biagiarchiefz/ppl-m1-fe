import { Check, Plus, RotateCcw, X } from "lucide-react";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowAction from "../../../../components/common/RowAction/RowAction";
import ActionFormModal from "../ActionFormModal";
import RegistrySection from "../RegistrySection";
import { StatusBadge } from "../ContractIssues";
import { ui } from "../registryUi";
import { useActionsTab } from "../../hooks/useActionsTab";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";

interface TabProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
  intro: string;
}

// Kosakata aksi: standar (langsung bisa dipakai) + kustom usulan modul (menunggu super admin).
// Layar lebar: tabel aksi kustom di kiri; di kanan daftar aksi standar sebagai rujukan,
// lalu tombol "Usulkan aksi" di bawahnya.
const ActionsTab = ({ access, reference, ctx, intro }: TabProps) => {
  const t = useActionsTab();
  const standard = reference.actions.filter((a) => a.is_standard);
  const moduleOptions = reference.modules.map((m) => ({ value: m.code, label: `${m.code} — ${m.name}` }));
  const custom = reference.actions.filter((a) => !a.is_standard && (!access.ownModule || a.module === access.ownModule || a.status === "approved"));

  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <RegistrySection
          title="Aksi kustom"
          count={custom.length}
          description={`${intro} Aksi kustom juga bisa diusulkan lewat “Usulkan aksi baru” saat menambah hak akses.`}
        >
          <table className={`${ui.table} min-w-[560px]`}>
            <thead>
              <tr className={ui.headRow}>
                <th className={ui.th}>Aksi</th>
                <th className={ui.th}>Pengusul</th>
                <th className={`${ui.th} text-center`}>Hak akses</th>
                <th className={ui.th}>Status</th>
                <th className={`${ui.th} w-24 text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {custom.map((action) => (
                <tr key={action.code} className={ui.row}>
                  <td className={ui.td}>
                    <p className="font-mono text-sm font-semibold text-text-strong">{action.code}</p>
                    <p className="max-w-[360px] truncate text-xs text-text-muted" title={action.description}>{action.description}</p>
                  </td>
                  <td className={`${ui.td} font-mono text-xs text-text-muted`}>{action.module}</td>
                  <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{action.permission_count}</td>
                  <td className={ui.td}><StatusBadge status={action.status} /></td>
                  <td className={ui.td}>
                    <div className="flex justify-end gap-0.5">
                      {access.canManage && action.status === "pending" && (
                        <>
                          <RowAction icon={Check} tone="success" label={`Setujui ${action.code}`} hint="Setujui" onClick={() => t.setDialog({ kind: "review", action, decision: "approve" })} />
                          <RowAction icon={X} tone="danger" label={`Tolak ${action.code}`} hint="Tolak" onClick={() => t.setDialog({ kind: "review", action, decision: "reject" })} />
                        </>
                      )}
                      {/* Aksi yang ditolak bisa diajukan ulang oleh modul pengusulnya (atau super admin). */}
                      {action.status === "rejected" && action.module && access.canEdit(action.module) && (
                        <RowAction icon={RotateCcw} label={`Ajukan ulang ${action.code}`} hint="Ajukan ulang" onClick={() => t.setDialog({ kind: "propose", resubmit: action })} />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {custom.length === 0 && (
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
          count={standard.length}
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
          <ul className="flex flex-wrap gap-1.5 p-4">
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
        <ConfirmDialog
          title={t.dialog.decision === "approve" ? "Setujui aksi kustom" : "Tolak aksi kustom"}
          confirmLabel={t.dialog.decision === "approve" ? "Setujui" : "Tolak"}
          tone={t.dialog.decision === "approve" ? "primary" : "danger"}
          onConfirm={() => (t.dialog?.kind === "review" ? t.review({ code: t.dialog.action.code, decision: t.dialog.decision }) : Promise.resolve())}
          onClose={t.closeDialog}
          onDone={() => t.onDone(t.dialog?.kind === "review" && t.dialog.decision === "approve" ? "Aksi disetujui." : "Aksi ditolak.")}
        >
          Aksi <code className="font-mono text-text-default">{t.dialog.action.code}</code> ({t.dialog.action.description}) dari modul{" "}
          {t.dialog.action.module}.{" "}
          {t.dialog.decision === "approve"
            ? `Aksi ini bisa dipakai semua modul. ${t.dialog.action.permission_count} hak akses yang memakainya tetap menunggu persetujuan masing-masing di tab Hak akses.`
            : `${t.dialog.action.permission_count} hak akses menunggu yang memakai aksi ini ikut ditolak. Modul pengusul bisa mengajukan ulang aksinya dengan arti yang lebih jelas.`}
        </ConfirmDialog>
      )}
    </>
  );
};

export default ActionsTab;
