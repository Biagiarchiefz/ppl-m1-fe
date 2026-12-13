import { Check, Plus, X } from "lucide-react";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowAction from "../../../../components/common/RowAction/RowAction";
import ActionFormModal from "../ActionFormModal";
import { StatusBadge } from "../ContractIssues";
import { useActionsTab } from "../../hooks/useActionsTab";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";

interface TabProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
}

// Kosakata aksi: standar (langsung disetujui) + kustom usulan modul (menunggu super admin).
// Aksi kustom diajukan otomatis saat modul mendaftarkan hak akses dengan aksi yang belum dikenal.
const ActionsTab = ({ access, reference, ctx }: TabProps) => {
  const t = useActionsTab();
  const standard = reference.actions.filter((a) => a.is_standard);
  const moduleOptions = reference.modules.map((m) => ({ value: m.code, label: `${m.code} — ${m.name}` }));
  const custom = reference.actions.filter((a) => !a.is_standard && (!access.ownModule || a.module === access.ownModule || a.status === "approved"));

  return (
    <>
      <section className="rounded-card border border-neutral-line bg-neutral-surface p-4 shadow-card">
        <h2 className="text-sm font-semibold text-text-strong">Aksi standar ({standard.length})</h2>
        <p className="mt-0.5 text-xs text-text-muted">Langsung bisa dipakai. Gunakan ini lebih dulu sebelum mengusulkan aksi kustom.</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {standard.map((a) => (
            <li key={a.code} title={a.description} className="rounded-full bg-neutral-soft px-2.5 py-1 font-mono text-xs text-text-default">
              {a.code}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-line px-4 py-3">
          <div className="max-w-2xl">
            <h2 className="text-sm font-semibold text-text-strong">Aksi kustom</h2>
            <p className="mt-0.5 text-xs text-text-muted">
              Diusulkan di sini, lewat opsi “Usulkan aksi baru” saat menambah hak akses, atau lewat impor JSON. Hak akses dengan aksi yang belum
              disetujui berstatus menunggu dan tidak masuk JWT.
            </p>
          </div>
          <button type="button" onClick={() => t.setDialog({ kind: "propose" })} className="flex min-h-10 shrink-0 items-center gap-2 rounded-full efek-tekan bg-brand-primary px-4 text-sm font-semibold text-brand-on-primary hover:bg-brand-primary-strong">
            <Plus size={18} strokeWidth={1.8} /> Usulkan aksi
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-line bg-neutral-soft text-xs font-semibold uppercase tracking-[0.04em] text-text-muted">
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Diusulkan oleh</th>
                <th className="px-4 py-3 text-center">Hak akses</th>
                <th className="px-4 py-3">Status</th>
                {access.canManage && <th className="w-24 px-4 py-3 text-right">Tinjau</th>}
              </tr>
            </thead>
            <tbody>
              {custom.map((action) => (
                <tr key={action.code} className="border-b border-neutral-line align-top last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-mono text-sm font-semibold text-text-strong">{action.code}</p>
                    <p className="text-xs text-text-muted">{action.description}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{action.module}</td>
                  <td className="px-4 py-3 text-center text-sm text-text-muted tabular-nums">{action.permission_count}</td>
                  <td className="px-4 py-3"><StatusBadge status={action.status} /></td>
                  {access.canManage && (
                    <td className="px-4 py-2 text-right">
                      {action.status === "pending" && (
                        <div className="flex justify-end gap-1">
                          <RowAction icon={Check} tone="success" label={`Setujui ${action.code}`} hint="Setujui" onClick={() => t.setDialog({ kind: "review", action, decision: "approve" })} />
                          <RowAction icon={X} tone="danger" label={`Tolak ${action.code}`} hint="Tolak" onClick={() => t.setDialog({ kind: "review", action, decision: "reject" })} />
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {custom.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-text-muted">Belum ada aksi kustom.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {t.dialog?.kind === "propose" && (
        <ActionFormModal ownModule={access.ownModule} moduleOptions={moduleOptions} ctx={ctx} onClose={t.closeDialog} onSaved={t.onDone} />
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
            : `${t.dialog.action.permission_count} hak akses yang memakai aksi ini akan ditolak. Pertimbangkan aksi standar yang setara.`}
        </ConfirmDialog>
      )}
    </>
  );
};

export default ActionsTab;
