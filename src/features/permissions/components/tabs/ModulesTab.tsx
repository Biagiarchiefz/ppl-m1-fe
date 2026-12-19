import { Pencil, Plus } from "lucide-react";
import RowAction from "../../../../components/common/RowAction/RowAction";
import ModuleFormModal from "../ModuleFormModal";
import RegistrySection from "../RegistrySection";
import { ui } from "../registryUi";
import { useModulesTab } from "../../hooks/useModulesTab";
import { formatDate } from "../../../../utils/formatDate";
import type { RegistryReference } from "../../../../types";

// Khusus super admin: modul pengaju dan siapa admin-nya.
const ModulesTab = ({ reference, intro }: { reference: RegistryReference; intro: string }) => {
  const t = useModulesTab();

  return (
    <>
      <RegistrySection
        title="Modul pengaju"
        count={reference.modules.length}
        description={
          <>
            {intro} Alur: buat akun di menu Pengguna → tambahkan modul di sini dan tunjuk akun itu → admin modul login dan mendaftarkan domain serta hak
            aksesnya.
          </>
        }
        actions={
          <button type="button" onClick={() => t.setDialog({ kind: "create" })} className={ui.primaryButton}>
            <Plus size={16} strokeWidth={1.8} aria-hidden /> Tambah modul
          </button>
        }
      >
        <table className={`${ui.table} min-w-[640px]`}>
          <thead>
            <tr className={ui.headRow}>
              <th className={ui.th}>Modul</th>
              <th className={ui.th}>Admin modul</th>
              <th className={`${ui.th} text-center`}>Domain</th>
              <th className={`${ui.th} text-center`}>Hak akses</th>
              <th className={ui.th}>Dibuat</th>
              <th className={`${ui.th} w-16 text-right`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {reference.modules.map((module) => (
              <tr key={module.code} className={ui.row}>
                <td className={ui.td}>
                  <p className="text-sm font-semibold text-text-default">{module.name}</p>
                  <p className="font-mono text-xs text-text-muted">{module.code}</p>
                </td>
                <td className={`${ui.td} text-sm text-text-muted`}>{module.admin_name ?? <span className="text-warning">Belum ditunjuk</span>}</td>
                <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{module.domain_count}</td>
                <td className={`${ui.td} text-center text-sm text-text-muted tabular-nums`}>{module.permission_count}</td>
                <td className={`${ui.td} text-sm whitespace-nowrap text-text-muted`}>{formatDate(module.created_at)}</td>
                <td className={`${ui.td} text-right`}>
                  <RowAction icon={Pencil} label={`Ubah ${module.code}`} hint="Ubah nama / admin" onClick={() => t.setDialog({ kind: "edit", module })} />
                </td>
              </tr>
            ))}
            {reference.modules.length === 0 && (
              <tr>
                <td colSpan={6} className={ui.empty}>Belum ada modul pengaju.</td>
              </tr>
            )}
          </tbody>
        </table>
      </RegistrySection>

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
