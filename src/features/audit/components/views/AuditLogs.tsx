import { Fragment } from "react";
import { Bot, History } from "lucide-react";
import Alert from "../../../../components/common/Alert/Alert";
import Pagination from "../../../../components/common/Pagination/Pagination";
import { Skeleton, SkeletonRows } from "../../../../components/common/Skeleton/Skeleton";
import { DetailRow, ExpandButton } from "../../../../components/common/Table/RowDetail";
import { tableUi } from "../../../../components/common/Table/tableUi";
import { useExpandedRows } from "../../../../hooks/useExpandedRows";
import { formatTime } from "../../../../utils/formatDate";
import ActionBadge from "../ActionBadge";
import AuditDetail, { ChangeInline } from "../AuditDetail";
import { actorName, auditTarget, changeRows, groupByDay, isFailure, resourceLabel, useAuditLogs } from "../../hooks/useAuditLogs";

const COLUMNS = 4;

/** Lingkaran inisial pelaku; "Sistem" (tanpa pelaku) memakai ikon robot. */
const Avatar = ({ name, system }: { name: string; system: boolean }) => (
  <span
    aria-hidden
    className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${system ? "bg-neutral-soft text-text-subtle" : "bg-brand-primary-soft text-brand-primary"}`}
  >
    {system ? <Bot size={16} strokeWidth={1.6} /> : (name.trim()[0]?.toUpperCase() ?? "?")}
  </span>
);

// Riwayat aktivitas, terbaru di atas dan dikelompokkan per hari. Satu baris = satu kejadian
// (siapa, apa, kapan, dan ringkasan perubahannya). Baris bisa dibuka untuk melihat nilai
// sebelum/sesudah dan informasi lengkapnya, jadi tidak ada isi penting yang hanya tersimpan di tooltip.
const AuditLogs = () => {
  const { setPage, data, logs, error, loading } = useAuditLogs();
  const rows = useExpandedRows();
  const groups = groupByDay(logs);
  const total = data?.meta?.total;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h1 className="text-2xl leading-tight font-medium text-text-strong">Audit log</h1>
          <p className="mt-1 text-sm leading-[22px] text-text-muted">Riwayat aktivitas seluruh platform, lintas partner. Terbaru di atas.</p>
        </div>
        {total !== undefined && (
          <span className="rounded-full bg-brand-primary-soft px-3 py-1 text-sm font-medium text-brand-primary tabular-nums">{total.toLocaleString("id-ID")} catatan</span>
        )}
      </div>

      {error && (
        <div className="mt-4">
          <Alert>{error}</Alert>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
        <table aria-busy={loading} className={`${tableUi.table} table-fixed ${loading && logs.length > 0 ? "opacity-60" : ""}`}>
          <thead>
            <tr className={`${tableUi.headRow} text-xs`}>
              <th className={`${tableUi.headCell} w-[7.5rem] px-3 py-2.5`}>Waktu</th>
              <th className={`${tableUi.headCell} w-[38%] px-3 py-2.5 md:w-[24%]`}>Pelaku</th>
              <th className={`${tableUi.headCell} max-md:rounded-r-lg px-3 py-2.5`}>Aktivitas</th>
              <th className={`${tableUi.headCell} hidden px-3 py-2.5 md:table-cell md:w-[30%]`}>Perubahan</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group.key}>
                {/* Penanda hari: memudahkan memindai tanpa mengulang tanggal di tiap baris. */}
                <tr>
                  <th colSpan={COLUMNS} scope="colgroup" className="px-3 pt-4 pb-1.5 text-left text-xs font-semibold tracking-[0.04em] text-text-subtle uppercase">
                    {group.label}
                    <span className="ml-2 font-normal tracking-normal normal-case">· {group.logs.length} catatan</span>
                  </th>
                </tr>
                {group.logs.map((log) => {
                  const actor = actorName(log);
                  const system = log.actor_name === null && log.actor_email === null;
                  const target = auditTarget(log);
                  const changes = changeRows(log);
                  const open = rows.isOpen(String(log.id));
                  const detailId = `detail-audit-${log.id}`;

                  return (
                    <Fragment key={log.id}>
                      <tr className={`${tableUi.row} text-sm ${isFailure(log.action) ? "bg-danger-soft/25" : ""}`}>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <ExpandButton open={open} onToggle={() => rows.toggle(String(log.id))} label={`${actor}, ${formatTime(log.created_at)}`} controls={detailId} />
                            <span className="text-sm font-medium text-text-strong tabular-nums">{formatTime(log.created_at)}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Avatar name={actor} system={system} />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-text-default">{actor}</p>
                              {log.actor_email && log.actor_email !== actor && <p className="truncate text-xs text-text-muted">{log.actor_email}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <ActionBadge action={log.action} />
                          <p className="mt-1 truncate text-xs text-text-muted">
                            {resourceLabel(log.action)}
                            {target && <> · <span className="text-text-default">{target}</span></>}
                          </p>
                        </td>
                        <td className="hidden px-3 py-2.5 md:table-cell">
                          {changes.length > 0 ? (
                            <p className="flex min-w-0 items-center gap-2 text-xs text-text-muted">
                              <ChangeInline row={changes[0]} />
                              {changes.length > 1 && <span className="shrink-0 rounded-full bg-neutral-soft px-1.5 py-px text-[11px] text-text-subtle">+{changes.length - 1}</span>}
                            </p>
                          ) : (
                            <span className="text-xs text-text-subtle">—</span>
                          )}
                        </td>
                      </tr>
                      <DetailRow id={detailId} open={open} colSpan={COLUMNS} title="" wide>
                        <AuditDetail log={log} />
                      </DetailRow>
                    </Fragment>
                  );
                })}
              </Fragment>
            ))}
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
                rows={9}
                rowClassName="h-16"
                cellClassName="px-3 py-2.5 last:hidden last:md:table-cell"
                cells={[
                  <div className="flex items-center gap-1.5">
                    <span className="-ml-1 size-7 shrink-0" />
                    <Skeleton className="h-4 w-12" />
                  </div>,
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="size-8 shrink-0 rounded-full" />
                    <div className="min-w-0 flex-1">
                      <Skeleton className="h-4 w-4/5" />
                      <Skeleton className="mt-2 h-3 w-3/5" />
                    </div>
                  </div>,
                  <>
                    <Skeleton className="h-6 w-36 rounded-full" />
                    <Skeleton className="mt-2 h-3 w-44 max-w-full" />
                  </>,
                  <Skeleton className="h-3 w-4/5" />,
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
