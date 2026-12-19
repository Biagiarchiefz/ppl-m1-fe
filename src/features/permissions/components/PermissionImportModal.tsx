import { useId } from "react";
import { CircleCheck, FileJson, Upload } from "lucide-react";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import { ContractIssues } from "./ContractIssues";
import { usePermissionImport } from "../hooks/usePermissionImport";
import { hasError } from "../contract";
import type { RegistryContext, RegistryReference } from "../../../types";
import type { RegistryAccess } from "../hooks/useRegistry";
import { tableUi } from "../../../components/common/Table/tableUi";

interface PermissionImportModalProps {
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const PLACEHOLDER = `{
  "version": "1.0",
  "module": "partner-management",
  "permissions": [
    { "slug": "partner.vendor.view", "name": "View Vendor", "description": "Melihat data vendor", "domain": "partner" },
    { "slug": "partner.vendor.blacklist", "name": "Blacklist Vendor", "description": "...", "domain": "partner",
      "action_description": "Wajib untuk aksi kustom baru" }
  ]
}`;

// Tim modul lain menyerahkan payload JSON (Bagian 4.2); super admin memeriksa lalu mendaftarkannya.
const PermissionImportModal = ({ access, reference, ctx, onClose, onSaved }: PermissionImportModalProps) => {
  const fileId = useId();
  const {
    text,
    changeText,
    fileName,
    onFile,
    fillExample,
    validation,
    entries,
    errorCount,
    warningCount,
    validCount,
    canSubmit,
    serverError,
    serverFields,
    loading,
    submit,
  } = usePermissionImport(access, reference, ctx, onSaved);

  return (
    <Modal
      title="Impor hak akses (JSON)"
      description="Tempel atau unggah payload registrasi. Domain harus sudah terdaftar milik modul pengaju. Hak akses dari admin modul dan aksi kustom baru menunggu persetujuan super admin."
      icon={FileJson}
      size="xl"
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {serverError && (
          <Alert>
            {serverError}
            {serverFields.length > 0 && (
              <ul className="mt-1 list-disc pl-4 text-xs">
                {serverFields.map((f) => <li key={f}>{f}</li>)}
              </ul>
            )}
          </Alert>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`${fileId}-text`} className="text-sm leading-5 font-medium text-text-default">
              Payload JSON {fileName && <span className="font-normal text-text-muted">· {fileName}</span>}
            </label>
            <div className="flex items-center gap-3 text-xs">
              <button type="button" onClick={fillExample} className="font-medium text-link hover:underline">
                Isi contoh
              </button>
              <label htmlFor={fileId} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-line px-3 py-1.5 font-medium text-text-default efek-tekan hover:bg-neutral-soft">
                <Upload size={14} strokeWidth={1.5} aria-hidden /> Unggah .json
              </label>
              <input id={fileId} type="file" accept="application/json,.json" className="sr-only" onChange={onFile} />
            </div>
          </div>
          <textarea
            id={`${fileId}-text`}
            value={text}
            onChange={(e) => changeText(e.target.value)}
            placeholder={PLACEHOLDER}
            spellCheck={false}
            rows={9}
            className="w-full resize-y rounded-field border border-neutral-line bg-neutral-surface px-3.5 py-2.5 font-mono text-xs leading-5 text-text-default outline-none placeholder:text-text-subtle hover:border-neutral-line-strong focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30"
          />
        </div>

        {validation && (
          <section aria-label="Hasil validasi" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-neutral-soft px-2.5 py-1 text-text-default">{entries.length} entri</span>
              <span className="rounded-full bg-success-soft px-2.5 py-1 text-success">{validCount} lolos</span>
              {errorCount > 0 && <span className="rounded-full bg-danger-soft px-2.5 py-1 text-danger">{errorCount} galat</span>}
              {warningCount > 0 && <span className="rounded-full bg-warning-soft px-2.5 py-1 text-warning">{warningCount} peringatan</span>}
              {validation.payload?.module && <span className="ml-auto font-normal text-text-muted">Modul pengaju: <code className="font-mono">{validation.payload.module}</code></span>}
            </div>

            {validation.issues.length > 0 && (
              <div className="rounded-field border border-neutral-line bg-neutral-bg px-3.5 py-2.5">
                <ContractIssues issues={validation.issues} />
              </div>
            )}

            {entries.length > 0 && (
              <div className="overflow-hidden rounded-card border border-neutral-line">
                <div className="max-h-72 overflow-auto">
                  <table className={`${tableUi.table} min-w-[560px]`}>
                    <thead className="sticky top-0 z-10 bg-neutral-surface">
                      <tr className={`${tableUi.headRow} text-xs`}>
                        <th className={`${tableUi.headCell} w-12 px-3 py-2 text-center`}>#</th>
                        <th className={`${tableUi.headCell} px-3 py-2`}>Slug &amp; nama</th>
                        <th className={`${tableUi.headCell} px-3 py-2`}>Hasil validasi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map(({ index, entry, issues }) => (
                        <tr key={index} className={`${tableUi.row} align-top ${hasError(issues) ? "bg-danger-soft/30" : ""}`}>
                          <td className="px-3 py-2.5 text-center text-xs text-text-muted tabular-nums">{index + 1}</td>
                          <td className="px-3 py-2.5">
                            <p className="font-mono text-xs break-all text-text-strong">{entry.slug || <em className="text-text-subtle">(slug kosong)</em>}</p>
                            <p className="text-xs text-text-muted">{entry.name || "—"}</p>
                          </td>
                          <td className="px-3 py-2.5">
                            {issues.length === 0 ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                                <CircleCheck size={14} strokeWidth={1.5} aria-hidden /> Sesuai kontrak
                              </span>
                            ) : (
                              <ContractIssues issues={issues} />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      <ModalFooter>
        <Button type="button" variant="secondary" onClick={onClose}>
          Batal
        </Button>
        <Button type="button" loading={loading} disabled={!canSubmit} onClick={submit} className="sm:w-auto">
          {loading ? "Mendaftarkan..." : canSubmit ? `Daftarkan ${entries.length} hak akses` : validation ? "Perbaiki galat dulu" : "Daftarkan hak akses"}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default PermissionImportModal;
