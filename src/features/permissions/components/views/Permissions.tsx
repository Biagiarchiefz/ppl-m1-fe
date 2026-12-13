import Alert from "../../../../components/common/Alert/Alert";
import PermissionsTab from "../tabs/PermissionsTab";
import DomainsTab from "../tabs/DomainsTab";
import ActionsTab from "../tabs/ActionsTab";
import ModulesTab from "../tabs/ModulesTab";
import { DomainFormModal } from "../DomainForm";
import { StatusBadge } from "../ContractIssues";
import { toast } from "../../../../store";
import { usePermissionsPage } from "../../hooks/usePermissionsPage";

const Permissions = () => {
  const { isMock, access, reference, ctx, error, tabs, tab, changeTab, counts, ownModule, ownDomain, addingDomain, setAddingDomain, needsDomain } =
    usePermissionsPage();

  return (
    <div>
      <div className="max-w-3xl">
        <h1 className="text-2xl leading-tight font-medium text-text-strong">Katalog Hak Akses</h1>
        <p className="mt-1 text-sm leading-[22px] text-text-muted">
          {access.ownModule ? (
            <>
              Anda admin modul <strong className="font-semibold text-text-default">{ownModule?.name ?? access.ownModule}</strong>
              {ownDomain ? (
                <>
                  {" "}dengan domain bisnis <code className="font-mono text-text-default">{ownDomain.code}</code>
                  {ownDomain.status === "suspended" && (
                    <>
                      {" "}<StatusBadge status={ownDomain.status} />
                    </>
                  )}
                </>
              ) : null}
              . Daftarkan hak akses modul Anda dengan format <code className="font-mono text-text-default">domain.entitas.aksi</code>.
            </>
          ) : (
            <>
              Registry hak akses lintas modul dengan format <code className="font-mono text-text-default">domain.entitas.aksi</code>. Hanya slug berstatus
              disetujui yang dikirim dalam klaim <code className="font-mono text-text-default">permissions</code> pada JWT.
            </>
          )}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {isMock && <Alert tone="info">Mode contoh: backend registry hak akses belum tersedia, jadi data disimpan di browser ini saja.</Alert>}
        {error && <Alert>{error}</Alert>}
        {needsDomain && (
          <Alert tone="info">
            Langkah pertama:{" "}
            <button type="button" onClick={() => setAddingDomain(true)} className="font-semibold underline">daftarkan domain bisnis</button> modul Anda.
            Satu modul hanya memiliki satu domain, dan semua hak akses modul memakai domain itu.
          </Alert>
        )}
      </div>

      <div role="tablist" aria-label="Bagian katalog" className="mt-6 flex gap-1 overflow-x-auto border-b border-neutral-line">
        {tabs.map((t) => {
          const active = t.value === tab;
          const count = counts[t.value];
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => changeTab(t.value)}
              className={`-mb-px flex min-h-10 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors ${
                active ? "border-brand-primary text-text-strong" : "border-transparent text-text-muted hover:text-text-default"
              }`}
            >
              {t.label}
              {count ? <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning tabular-nums">{count}</span> : null}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="mt-5">
        {tab === "permissions" && <PermissionsTab access={access} reference={reference} ctx={ctx} />}
        {tab === "domains" && <DomainsTab access={access} reference={reference} ctx={ctx} />}
        {tab === "actions" && <ActionsTab access={access} reference={reference} ctx={ctx} />}
        {tab === "modules" && <ModulesTab reference={reference} />}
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
