import { CircleAlert, TriangleAlert } from "lucide-react";
import type { ContractIssue } from "../../../types";

/** Daftar pelanggaran (merah) dan peringatan (kuning) terhadap kontrak slug. */
export const ContractIssues = ({ issues }: { issues: ContractIssue[] }) => {
  if (issues.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1">
      {issues.map((issue) => {
        const Icon = issue.level === "error" ? CircleAlert : TriangleAlert;
        return (
          <li key={issue.message} className={`flex animate-muncul items-start gap-1.5 text-xs leading-5 motion-reduce:animate-none ${issue.level === "error" ? "text-danger" : "text-warning"}`}>
            <Icon size={14} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0" />
            <span>{issue.message}</span>
          </li>
        );
      })}
    </ul>
  );
};

/** Kode domain dalam pil netral (domain kini dinamis, jadi tidak diberi warna tetap). */
export const DomainBadge = ({ domain }: { domain: string }) => (
  <span className="inline-flex rounded-full bg-neutral-soft px-2.5 py-1 font-mono text-xs font-semibold text-text-default">{domain}</span>
);

const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  approved: { label: "Disetujui", className: "bg-success-soft text-success" },
  active: { label: "Aktif", className: "bg-success-soft text-success" },
  pending: { label: "Menunggu", className: "bg-warning-soft text-warning" },
  rejected: { label: "Ditolak", className: "bg-danger-soft text-danger" },
  suspended: { label: "Ditangguhkan", className: "bg-neutral-soft text-text-muted" },
};

export const StatusBadge = ({ status }: { status: string }) => {
  const style = STATUS_STYLE[status] ?? { label: status, className: "bg-neutral-soft text-text-muted" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${style.className}`}>{style.label}</span>;
};
