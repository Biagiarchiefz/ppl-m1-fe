import { History } from "lucide-react";
import Alert from "../../../../components/common/Alert/Alert";
import Pagination from "../../../../components/common/Pagination/Pagination";
import { AUDIT_ACTIONS } from "../../constants";
import { actionTone, actorName, auditTarget, changeSummary, useAuditLogs, type ActionTone } from "../../hooks/useAuditLogs";
import { formatDateTime } from "../../../../utils/formatDate";
import { rowNumber } from "../../../../utils/pagination";
import { tableUi } from "../../../../components/common/Table/tableUi";
import { Skeleton, SkeletonRows } from "../../../../components/common/Skeleton/Skeleton";

const COLUMNS = 5;

const toneDot: Record<ActionTone, string> = {
  success: "bg-success",
  danger: "bg-danger",
  info: "bg-brand-accent",
  neutral: "bg-text-subtle",
};

// Tabel ringkas: hanya informasi penting, satu baris per catatan. Teks yang
// terlalu panjang dipotong, isi lengkapnya tampil sebagai tooltip.
const AuditLogs = () => {
  const { setPage, data, logs, error, loading } = useAuditLogs();

  return (
    <div>
      <h1 className="text-2xl leading-tight font-medium text-text-strong">Audit log</h1>
      <p className="mt-1 text-sm leading-[22px] text-text-muted">Riwayat aktivitas seluruh platform, lintas partner. Terbaru di atas.</p>

      {error && (
        <div className="mt-4">
          <Alert>{error}</Alert>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
        <table aria-busy={loading} className={`${tableUi.table} table-fixed ${loading && logs.length > 0 ? "opacity-60" : ""}`}>
          <thead>
            <tr className={`${tableUi.headRow} text-xs`}>
              <th className={`${tableUi.headCell} hidden w-12 px-3 py-2.5 text-center sm:table-cell`}>No</th>
              <th className={`${tableUi.headCell} max-sm:rounded-l-lg w-[7.5rem] px-3 py-2.5 sm:w-40`}>Waktu</th>
              <th className={`${tableUi.headCell} w-[30%] px-3 py-2.5 md:w-[22%]`}>Pelaku</th>
              <th className={`${tableUi.headCell} max-md:rounded-r-lg px-3 py-2.5 md:w-[28%]`}>Aktivitas</th>
              <th className={`${tableUi.headCell} hidden px-3 py-2.5 md:table-cell`}>Perubahan</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, index) => {
              const actor = actorName(log);
              const label = AUDIT_ACTIONS[log.action] ?? log.action;
              const target = auditTarget(log);
              const change = changeSummary(log);
              const partner = log.partner_id === null ? "Platform" : `Partner #${log.partner_id}`;

              return (
                <tr key={log.id} className={`${tableUi.row} text-sm`}>
                  <td className="hidden px-3 py-2.5 text-center text-xs text-text-subtle tabular-nums sm:table-cell">{rowNumber(data?.meta, index)}</td>
                  <td className="truncate px-3 py-2.5 text-xs text-text-muted tabular-nums" title={log.ip_address ? `IP ${log.ip_address}` : undefined}>
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="truncate font-medium text-text-default" title={[actor, log.actor_email, partner].filter(Boolean).join(" · ")}>
                      {actor}
                    </p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="flex min-w-0 items-center gap-2" title={target ? `${label} · ${target}` : label}>
                      <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${toneDot[actionTone(log.action)]}`} />
                      <span className="truncate">
                        <span className="text-text-default">{label}</span>
                        {target && <span className="text-text-subtle"> · {target}</span>}
                      </span>
                    </p>
                  </td>
                  <td className="hidden px-3 py-2.5 md:table-cell">
                    {change ? (
                      <p className="flex min-w-0 items-center gap-2 text-xs" title={change.full}>
                        <span className="truncate text-text-muted">{change.text}</span>
                        {change.more > 0 && <span className="shrink-0 rounded-full bg-neutral-soft px-1.5 py-px text-[11px] text-text-subtle">+{change.more}</span>}
                      </p>
                    ) : (
                      <span className="text-xs text-text-subtle">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {!loading && logs.length === 0 && (
              <tr>
                <td colSpan={COLUMNS} className="px-4 py-12 text-center">
                  <History size={28} strokeWidth={1.5} className="mx-auto text-text-subtle" aria-hidden />
                  <p className="mt-2 text-sm text-text-muted">Belum ada catatan audit log.</p>
                </td>
              </tr>
            )}
            {loading && logs.length === 0 && (
              <SkeletonRows
                rows={10}
                rowClassName="h-[45px]"
                cellClassName="px-3 py-2.5 first:hidden first:sm:table-cell last:hidden last:md:table-cell"
                cells={[
                  <Skeleton className="mx-auto h-3 w-5" />,
                  <Skeleton className="h-3 w-24" />,
                  <Skeleton className="h-4 w-4/5" />,
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-1.5 shrink-0 rounded-full" />
                    <Skeleton className="h-4 w-full max-w-64" />
                  </div>,
                  <Skeleton className="h-3 w-3/5" />,
                ]}
              />
            )}
          </tbody>
        </table>
        <Pagination meta={data?.meta ?? null} itemCount={logs.length} noun="catatan" onPageChange={setPage} />
      </section>
    </div>
  );
};

export default AuditLogs;
