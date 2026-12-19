import Alert from "../../../../components/common/Alert/Alert";
import PermissionsTab from "../tabs/PermissionsTab";
import DomainsTab from "../tabs/DomainsTab";
import ActionsTab from "../tabs/ActionsTab";
import ModulesTab from "../tabs/ModulesTab";
import RegistryTabs from "../RegistryTabs";
import { DomainFormModal } from "../DomainForm";
import { StatusBadge } from "../ContractIssues";
import { toast } from "../../../../store";
import { tabId, usePermissionsPage } from "../../hooks/usePermissionsPage";

const Permissions = () => {
  const { isMock, access, reference, ctx, error, loading, tabs, tab, changeTab, ownModule, ownDomain, addingDomain, setAddingDomain, needsDomain } =
    usePermissionsPage();
  // Penjelasan bagian aktif (berbeda untuk admin modul dan super admin) tampil di kepala kartu.
  const intro = tabs.find((t) => t.value === tab)?.description ?? "";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-medium text-text-strong">Katalog Hak Akses</h1>
          <p className="mt-1 text-sm text-text-muted">
            Hak akses lintas modul dengan format <code className="font-mono text-text-default">domain.entitas.aksi</code>
            {access.ownModule ? "." : "; hanya yang disetujui masuk ke token pengguna."}
          </p>
        </div>

        {/* Konteks admin modul: modul dan domain yang dipakai untuk semua ajuannya. */}
        {access.ownModule && (
          <dl className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 rounded-full border border-neutral-line bg-neutral-surface px-3 py-1.5">
              <dt className="text-text-muted">Modul</dt>
              <dd className="font-semibold text-text-strong">{ownModule?.name ?? access.ownModule}</dd>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-neutral-line bg-neutral-surface px-3 py-1.5">
              <dt className="text-text-muted">Domain</dt>
              <dd className="flex items-center gap-1.5">
                {ownDomain ? (
                  <>
                    <code className="font-mono font-semibold text-text-strong">{ownDomain.code}</code>
                    {ownDomain.status === "suspended" && <StatusBadge status={ownDomain.status} />}
                  </>
                ) : (
                  <span className="text-warning">Belum ada</span>
                )}
              </dd>
            </div>
          </dl>
        )}
      </div>

      {(isMock || error || needsDomain) && (
        <div className="mt-4 flex flex-col gap-2">
          {isMock && <Alert tone="info">Mode contoh: data katalog disimpan di browser ini saja.</Alert>}
          {error && <Alert>{error}</Alert>}
          {needsDomain && (
            <Alert tone="info">
              Langkah pertama:{" "}
              <button type="button" onClick={() => setAddingDomain(true)} className="font-semibold underline">
                daftarkan domain bisnis
              </button>{" "}
              modul Anda. Semua hak akses modul memakai domain itu.
            </Alert>
          )}
        </div>
      )}

      <div className="mt-5">
        <RegistryTabs tabs={tabs} active={tab} onChange={changeTab} panelId="registry-panel" />
      </div>

      <div key={tab} role="tabpanel" id="registry-panel" aria-labelledby={tabId(tab)} className="mt-3 animate-muncul motion-reduce:animate-none">
        {tab === "permissions" && <PermissionsTab access={access} reference={reference} ctx={ctx} intro={intro} />}
        {tab === "domains" && <DomainsTab access={access} reference={reference} ctx={ctx} intro={intro} loading={loading} />}
        {tab === "actions" && <ActionsTab access={access} reference={reference} ctx={ctx} intro={intro} loading={loading} />}
        {tab === "modules" && <ModulesTab reference={reference} intro={intro} loading={loading} />}
      </div>

      {addingDomain && (
        <DomainFormModal
          ownModule={access.ownModule}
          moduleOptions={[]}
          ctx={ctx}
          onClose={() => setAddingDomain(false)}
          onSaved={(message) => {
            setAddingDomain(false);
            toast.success(message);
          }}
        />
      )}
    </div>
  );
};

export default Permissions;
