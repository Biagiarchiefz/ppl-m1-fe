import { Ban, CircleCheck, Plus } from "lucide-react";
import ConfirmDialog from "../../../../components/common/ConfirmDialog/ConfirmDialog";
import RowAction from "../../../../components/common/RowAction/RowAction";
import { DomainFormModal } from "../DomainForm";
import RegistrySection from "../RegistrySection";
import { StatusBadge } from "../ContractIssues";
import { ui } from "../registryUi";
import { useDomainsTab } from "../../hooks/useDomainsTab";
import type { RegistryContext, RegistryReference } from "../../../../types";
import type { RegistryAccess } from "../../hooks/useRegistry";

interface TabProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
  intro: string;
}

// Domain milik modul. Admin modul hanya melihat domain modulnya; super admin melihat semua
// dan dapat menangguhkan domain yang melanggar kontrak (MVP: domain baru langsung aktif).
const DomainsTab = ({ access, reference, ctx, intro }: TabProps) => {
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
      <RegistrySection
        title="Domain bisnis"
        count={domains.length}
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
        <table className={`${ui.table} min-w-[640px]`}>
          <thead>
            <tr className={ui.headRow}>
              <th className={ui.th}>Domain</th>
              <th className={ui.th}>Modul pemilik</th>
              <th className={`${ui.th} text-center`}>Hak akses</th>
              <th className={ui.th}>Status</th>
              {access.canManage && <th className={`${ui.th} w-20 text-right`}>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {domains.map((domain) => (
              <tr key={domain.code} className={ui.row}>
                <td className={ui.td}>
                  <p className="font-mono text-sm font-semibold text-text-strong">{domain.code}</p>
                  <p className="max-w-[420px] truncate text-xs text-text-muted" title={domain.description ?? undefined}>
                    <span className="text-text-default">{domain.name}</span>
                    {domain.description && <> · {domain.description}</>}
                  </p>
                </td>
                <td className={`${ui.td} font-mono text-xs text-text-muted`}>{domain.module}</td>
                <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{domain.permission_count}</td>
                <td className={ui.td}><StatusBadge status={domain.status} /></td>
                {access.canManage && (
                  <td className={`${ui.td} text-right`}>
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
