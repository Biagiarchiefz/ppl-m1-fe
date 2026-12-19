import { Plus, ShieldCheck } from "lucide-react";
import Alert from "../../../../components/common/Alert/Alert";
import Pagination from "../../../../components/common/Pagination/Pagination";
import RoleFormModal from "../RoleFormModal";
import { Link } from "react-router";
import { rolePermissionsPath, useRoles } from "../../hooks/useRoles";
import { formatDate } from "../../../../utils/formatDate";
import { rowNumber } from "../../../../utils/pagination";
import { tableUi } from "../../../../components/common/Table/tableUi";
import { Skeleton, SkeletonPill, SkeletonRows, SkeletonTitle } from "../../../../components/common/Skeleton/Skeleton";

const Roles = () => {
  const { setPage, data, roles, error, loading, dialog, setDialog, closeDialog, onCreated } = useRoles();

  return (
    <>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl leading-tight font-medium text-text-strong">Peran &amp; Hak Akses</h1>
            <p className="mt-1 text-sm leading-[22px] text-text-muted">Kelola peran global platform dan pilih hak akses untuk tiap peran.</p>
          </div>
          <button type="button" onClick={() => setDialog({ kind: "create" })} className="flex min-h-10 items-center gap-2 rounded-full efek-tekan bg-brand-primary px-4 text-sm font-semibold text-brand-on-primary hover:bg-brand-primary-strong">
            <Plus size={18} strokeWidth={1.8} />
            Tambah peran
          </button>
        </div>
        {error && <div className="mt-4"><Alert>{error}</Alert></div>}

        <section className="mt-6 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
          <div className="overflow-x-auto">
            <table aria-busy={loading} className={`${tableUi.table} min-w-[680px] ${loading && roles.length > 0 ? "opacity-60" : ""}`}>
              <thead>
                <tr className={`${tableUi.headRow} text-xs`}>
                  <th className={`${tableUi.headCell} w-14 px-4 py-3 text-center`}>No</th>
                  <th className={`${tableUi.headCell} px-4 py-3`}>Peran</th>
                  <th className={`${tableUi.headCell} px-4 py-3`}>Dibuat</th>
                  <th className={`${tableUi.headCell} px-4 py-3`}>Status</th>
                  <th className={`${tableUi.headCell} px-4 py-3 text-center`}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role, index) => (
                  <tr key={role.id} className={`${tableUi.row} align-top`}>
                    <td className="px-4 py-3 text-center text-sm text-text-muted tabular-nums">{rowNumber(data?.meta, index)}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-text-default">{role.name}</p>
                      <p className="font-mono text-xs text-text-muted">{role.code}</p>
                      {role.description && <p className="mt-1 text-xs text-text-muted">{role.description}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-text-muted">{formatDate(role.created_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${role.is_active ? "bg-success-soft text-success" : "bg-neutral-soft text-text-muted"}`}>
                        {role.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {/* Satu-satunya aksi: tautan ke halaman atur hak akses (gaya sama dengan RowAction berlabel). */}
                      <Link
                        to={rolePermissionsPath(role.id)}
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-neutral-line px-3 text-sm font-medium text-text-default efek-tekan hover:bg-brand-primary-soft hover:text-link"
                      >
                        <ShieldCheck size={16} strokeWidth={1.5} aria-hidden /> Atur hak akses
                      </Link>
                    </td>
                  </tr>
                ))}
                {!loading && roles.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-text-muted">Belum ada peran.</td></tr>
                )}
                {loading && roles.length === 0 && (
                  <SkeletonRows
                    rows={6}
                    cells={[
                      <Skeleton className="mx-auto h-4 w-5" />,
                      <SkeletonTitle title="w-32" subtitle="w-24" />,
                      <Skeleton className="h-4 w-24" />,
                      <SkeletonPill />,
                      <Skeleton className="mx-auto h-9 w-36 rounded-full" />,
                    ]}
                  />
                )}
              </tbody>
            </table>
          </div>
          <Pagination meta={data?.meta ?? null} itemCount={roles.length} noun="peran" onPageChange={setPage} />
        </section>
      </div>

      {dialog && <RoleFormModal onClose={closeDialog} onCreated={onCreated} />}
    </>
  );
};

export default Roles;
