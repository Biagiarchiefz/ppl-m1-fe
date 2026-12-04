import { Pencil, Plus } from "lucide-react";
import RowAction from "../../../../components/common/RowAction/RowAction";
import ModuleFormModal from "../ModuleFormModal";
import { useModulesTab } from "../../hooks/useModulesTab";
import { formatDate } from "../../../../utils/formatDate";
import type { RegistryReference } from "../../../../types";

// Khusus super admin: modul pengaju dan siapa admin-nya.
const ModulesTab = ({ reference }: { reference: RegistryReference }) => {
  const t = useModulesTab();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ol className="max-w-2xl list-decimal pl-4 text-sm text-text-muted">
          <li>Buat akun admin modul di menu Pengguna.</li>
          <li>Tambahkan modul di sini dan tunjuk akun tersebut sebagai admin.</li>
          <li>Admin modul login, lalu mendaftarkan domain dan hak akses modulnya.</li>
        </ol>
        <button type="button" onClick={() => t.setDialog({ kind: "create" })} className="flex min-h-10 items-center gap-2 rounded-full efek-tekan bg-brand-primary px-4 text-sm font-semibold text-brand-on-primary hover:bg-brand-primary-strong">
          <Plus size={18} strokeWidth={1.8} /> Tambah modul
        </button>
      </div>

      <section className="mt-4 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-line bg-neutral-soft text-xs font-semibold uppercase tracking-[0.04em] text-text-muted">
                <th className="px-4 py-3">Modul</th>
                <th className="px-4 py-3">Admin modul</th>
                <th className="px-4 py-3 text-center">Domain</th>
                <th className="px-4 py-3 text-center">Hak akses</th>
                <th className="px-4 py-3">Dibuat</th>
                <th className="w-20 px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {reference.modules.map((module) => (
                <tr key={module.code} className="border-b border-neutral-line align-top last:border-0">
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold text-text-default">{module.name}</p>
                    <p className="font-mono text-xs text-text-muted">{module.code}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-text-muted">{module.admin_name ?? <span className="text-warning">Belum ditunjuk</span>}</td>
                  <td className="px-4 py-3 text-center text-sm text-text-muted tabular-nums">{module.domain_count}</td>
                  <td className="px-4 py-3 text-center text-sm text-text-muted tabular-nums">{module.permission_count}</td>
                  <td className="px-4 py-3 text-sm text-text-muted">{formatDate(module.created_at)}</td>
                  <td className="px-4 py-2 text-right">
                    <RowAction icon={Pencil} label={`Ubah ${module.code}`} hint="Ubah nama / admin" onClick={() => t.setDialog({ kind: "edit", module })} />
                  </td>
                </tr>
              ))}
              {reference.modules.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-text-muted">Belum ada modul pengaju.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {t.dialog && (
        <ModuleFormModal
          module={t.dialog.kind === "edit" ? t.dialog.module : null}
          existingCodes={reference.modules.map((m) => m.code)}
          onClose={t.closeDialog}
          onSaved={t.onSaved}
        />
      )}
    </>
  );
};

export default ModulesTab;
