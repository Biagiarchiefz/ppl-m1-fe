import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { auditKeys, listPlatformAuditLogs } from "../services/audit.service";
import { errorMessage } from "../../../services/api";
import type { AuditLog } from "../../../types";
import { PAGE_SIZE } from "../../../utils/pagination";
import { dayKey, dayLabel } from "../../../utils/formatDate";

export interface ChangeRow {
  field: string;
  before: string | null; // null = field tidak ada di nilai lama
  after: string | null; // null = field tidak ada di nilai baru
}

export type ActionTone = "success" | "danger" | "info" | "neutral";

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "kosong";
  if (Array.isArray(value)) return value.length === 0 ? "kosong" : value.map(formatValue).join(", ");
  if (typeof value === "boolean") return value ? "ya" : "tidak";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

// Perubahan per field dari old_value/new_value. Field yang nilainya sama
// di kedua sisi tidak ditampilkan.
export function changeRows(log: AuditLog): ChangeRow[] {
  const before = log.old_value ?? {};
  const after = log.new_value ?? {};
  const fields = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  return fields
    .map((field) => ({
      field,
      before: field in before ? formatValue(before[field]) : null,
      after: field in after ? formatValue(after[field]) : null,
    }))
    .filter((row) => row.before !== row.after);
}

// Warna lencana aksi berdasarkan kata kerja di kode aksi (mis. user.created).
export function actionTone(action: string): ActionTone {
  if (/(created|activated|succeeded|approved|registered)$/.test(action)) return "success";
  if (/(deactivated|failed|deleted|rejected)$/.test(action)) return "danger";
  if (/(updated|changed)$/.test(action)) return "info";
  return "neutral";
}

/** Percobaan masuk yang gagal: baris diberi tanda khusus karena relevan untuk keamanan. */
export function isFailure(action: string): boolean {
  return /failed$/.test(action);
}

// Jenis data yang disentuh, dari awalan kode aksi (mis. "user.created" → "Pengguna").
const RESOURCE_LABELS: Record<string, string> = {
  user: "Pengguna",
  role: "Peran",
  division: "Divisi",
  auth: "Autentikasi",
};

export function resourceLabel(action: string): string {
  const prefix = action.split(".")[0];
  return RESOURCE_LABELS[prefix] ?? prefix;
}

export interface AuditDayGroup {
  key: string;
  label: string;
  logs: AuditLog[];
}

// Mengelompokkan catatan (sudah urut terbaru) per hari WIB: "Hari ini", "Kemarin", dst.
export function groupByDay(logs: AuditLog[]): AuditDayGroup[] {
  const groups: AuditDayGroup[] = [];
  for (const log of logs) {
    const key = dayKey(log.created_at);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.logs.push(log);
    else groups.push({ key, label: dayLabel(log.created_at), logs: [log] });
  }
  return groups;
}

// Nama target aksi: nama/email dari snapshot data, atau #id.
export function auditTarget(log: AuditLog): string | null {
  if (log.action.startsWith("auth.") || log.action === "user.password_changed") return null;
  const pick = (v: Record<string, unknown> | null) => (typeof v?.name === "string" ? v.name : typeof v?.email === "string" ? v.email : null);
  return pick(log.new_value) ?? pick(log.old_value) ?? (log.resource_id !== null ? `#${log.resource_id}` : null);
}

export function actorName(log: AuditLog): string {
  return log.actor_name ?? log.actor_email ?? "Sistem";
}

// Audit log seluruh platform (super admin). Backend hanya mendukung
// paginasi, tanpa filter.
export function useAuditLogs() {
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = "Audit Log";
  }, []);

  const filter = { page, per_page: PAGE_SIZE };
  const { data, error, isFetching } = useQuery({
    queryKey: auditKeys.list(filter),
    queryFn: () => listPlatformAuditLogs(filter),
    placeholderData: keepPreviousData,
  });

  return {
    setPage,
    data,
    logs: data?.data ?? [],
    error: errorMessage(error),
    loading: isFetching,
  };
}
