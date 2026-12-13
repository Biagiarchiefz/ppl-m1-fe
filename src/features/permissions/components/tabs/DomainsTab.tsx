import { Ban, CircleCheck, Plus } from "lucide-react";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowAction from "../../../../components/common/RowAction/RowAction";
import { DomainFormModal } from "../DomainForm";
import { StatusBadge } from "../ContractIssues";
import { useDomainsTab } from "../../hooks/useDomainsTab";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";

interface TabProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
}

// Domain milik modul. Admin modul hanya melihat domain modulnya; super admin melihat semua
// dan dapat menangguhkan domain yang melanggar kontrak (MVP: domain baru langsung aktif).
const DomainsTab = ({ access, reference, ctx }: TabProps) => {
  const t = useDomainsTab();
  const domains = access.ownModule ? reference.domains.filter((d) => d.module === access.ownModule) : reference.domains;
  // Satu modul hanya satu domain: modul yang sudah punya domain tidak bisa dipilih lagi.
  const hasDomain = (module: string) => reference.domains.some((d) => d.module === module);
  const moduleOptions = reference.modules
    .filter((m) => !hasDomain(m.code))
    .map((m) => ({ value: m.code, label: `${m.code} — ${m.name}` }));
  const canCreate = access.ownModule ? !hasDomain(access.ownModule) : moduleOptions.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-text-muted">
          Domain = segmen pertama slug, berupa fungsi bisnis (mis. <code className="font-mono">logistics</code>), bukan kode modul atau nama repositori.
          Satu modul hanya memiliki satu domain bisnis.
        </p>
        {canCreate && (
          <button type="button" onClick={() => t.setDialog({ kind: "create" })} className="flex min-h-10 items-center gap-2 rounded-full efek-tekan bg-brand-primary px-4 text-sm font-semibold text-brand-on-primary hover:bg-brand-primary-strong">
            <Plus size={18} strokeWidth={1.8} /> Tambah domain
          </button>
        )}
      </div>

      <section className="mt-4 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-line bg-neutral-soft text-xs font-semibold uppercase tracking-[0.04em] text-text-muted">
                <th className="px-4 py-3">Domain</th>
                <th className="px-4 py-3">Modul pemilik</th>
                <th className="px-4 py-3 text-center">Hak akses</th>
                <th className="px-4 py-3">Status</th>
                {access.canManage && <th className="w-20 px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {domains.map((domain) => (
                <tr key={domain.code} className="border-b border-neutral-line align-top last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-mono text-sm font-semibold text-text-strong">{domain.code}</p>
                    <p className="text-sm text-text-default">{domain.name}</p>
                    {domain.description && <p className="mt-0.5 text-xs text-text-muted">{domain.description}</p>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{domain.module}</td>
                  <td className="px-4 py-3 text-center text-sm text-text-muted tabular-nums">{domain.permission_count}</td>
                  <td className="px-4 py-3"><StatusBadge status={domain.status} /></td>
                  {access.canManage && (
                    <td className="px-4 py-2 text-right">
                      {domain.status === "active" ? (
                        <RowAction icon={Ban} tone="danger" label={`Tangguhkan ${domain.code}`} hint="Tangguhkan" onClick={() => t.setDialog({ kind: "toggle", domain })} />
                      ) : (
                        <RowAction icon={CircleCheck} tone="success" label={`Aktifkan ${domain.code}`} hint="Aktifkan" onClick={() => t.setDialog({ kind: "toggle", domain })} />
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {domains.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-text-muted">
                    Belum ada domain. Daftarkan domain bisnis modul Anda sebelum menambah hak akses.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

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
