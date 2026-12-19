import { changeRows, actorName, resourceLabel, type ChangeRow } from "../hooks/useAuditLogs";
import { formatFullDateTime } from "../../../utils/formatDate";
import type { AuditLog } from "../../../types";

/** Satu perubahan dalam satu baris: nama field, nilai lama (dicoret) → nilai baru. Untuk ringkasan di tabel. */
export const ChangeInline = ({ row }: { row: ChangeRow }) => (
  <span className="truncate">
    <span className="font-mono text-text-subtle">{row.field}</span>{" "}
    {row.before !== null && row.after !== null ? (
      <>
        <span className="text-text-subtle line-through decoration-text-subtle/50">{row.before}</span>
        <span aria-label="menjadi" className="px-1 text-text-subtle">→</span>
        <span className="font-medium text-text-default">{row.after}</span>
      </>
    ) : (
      <span className="font-medium text-text-default">{row.after ?? row.before}</span>
    )}
  </span>
);

const eyebrow = "text-[11px] font-semibold tracking-[0.04em] text-text-subtle uppercase";

/** Isi baris yang dibuka: tabel sebelum/sesudah per field + informasi lengkap kejadian. */
const AuditDetail = ({ log }: { log: AuditLog }) => {
  const rows = changeRows(log);
  const scope = log.partner_id === null ? "Platform" : `Partner #${log.partner_id}`;

  return (
    <div className="grid gap-x-8 gap-y-4 md:grid-cols-[minmax(0,1fr)_17rem]">
      <section aria-label="Perubahan">
        <p className={eyebrow}>Perubahan</p>
        {rows.length === 0 ? (
          <p className="mt-1 text-sm text-text-muted">Tidak ada perubahan nilai yang tercatat untuk aktivitas ini.</p>
        ) : (
          <div className="mt-1.5 overflow-hidden rounded-field border border-neutral-line">
            <table className="w-full table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="bg-neutral-soft text-[11px] font-semibold tracking-[0.04em] text-text-muted uppercase">
                  <th className="w-[28%] px-3 py-1.5">Field</th>
                  <th className="px-3 py-1.5">Sebelum</th>
                  <th className="px-3 py-1.5">Sesudah</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.field} className="border-t border-neutral-line align-top">
                    <td className="px-3 py-2 font-mono text-xs break-words text-text-muted">{row.field}</td>
                    <td className="px-3 py-2 break-words">
                      {row.before === null ? (
                        <span className="text-text-subtle">—</span>
                      ) : (
                        <span className="rounded bg-danger-soft px-1.5 py-0.5 text-danger">{row.before}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 break-words">
                      {row.after === null ? (
                        <span className="text-text-subtle">—</span>
                      ) : (
                        <span className="rounded bg-success-soft px-1.5 py-0.5 text-success">{row.after}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Informasi kejadian">
        <p className={eyebrow}>Informasi</p>
        <dl className="mt-1.5 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
          <dt className="text-text-subtle">Waktu</dt>
          <dd className="text-text-default">{formatFullDateTime(log.created_at)}</dd>
          <dt className="text-text-subtle">Pelaku</dt>
          <dd className="min-w-0 text-text-default">
            {actorName(log)}
            {log.actor_email && log.actor_email !== actorName(log) && <span className="block truncate text-xs text-text-muted">{log.actor_email}</span>}
          </dd>
          <dt className="text-text-subtle">Cakupan</dt>
          <dd className="text-text-default">{scope}</dd>
          <dt className="text-text-subtle">Data</dt>
          <dd className="text-text-default">
            {resourceLabel(log.action)}
            {log.resource_id !== null && <span className="font-mono text-xs text-text-muted"> #{log.resource_id}</span>}
          </dd>
          <dt className="text-text-subtle">Alamat IP</dt>
          <dd className="font-mono text-xs leading-6 text-text-default">{log.ip_address ?? "—"}</dd>
          <dt className="text-text-subtle">ID log</dt>
          <dd className="font-mono text-xs leading-6 text-text-muted">#{log.id}</dd>
        </dl>
      </section>
    </div>
  );
};

export default AuditDetail;
