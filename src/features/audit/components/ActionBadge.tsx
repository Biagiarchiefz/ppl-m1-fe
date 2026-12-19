import { Activity, Ban, KeyRound, LogIn, Pencil, Plus, Power, ShieldAlert, type LucideIcon } from "lucide-react";
import { AUDIT_ACTIONS } from "../constants";
import { actionTone, type ActionTone } from "../hooks/useAuditLogs";

// Warna + ikon, bukan warna saja: jenis aktivitas tetap terbaca oleh pengguna buta warna.
const toneClass: Record<ActionTone, string> = {
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  info: "bg-brand-primary-soft text-brand-primary",
  neutral: "bg-neutral-soft text-text-muted",
};

const ICONS = { failed: ShieldAlert, login: LogIn, password: KeyRound, deactivated: Ban, activated: Power, created: Plus, updated: Pencil, other: Activity } satisfies Record<string, LucideIcon>;

function iconKey(action: string): keyof typeof ICONS {
  if (/login_failed$/.test(action)) return "failed";
  if (/login_succeeded$/.test(action)) return "login";
  if (/password_changed$/.test(action)) return "password";
  if (/deactivated$/.test(action)) return "deactivated";
  if (/activated$/.test(action)) return "activated";
  if (/created$/.test(action)) return "created";
  if (/updated$/.test(action)) return "updated";
  return "other";
}

/** Lencana aktivitas: ikon + nama aktivitas dalam warna sesuai sifatnya. */
const ActionBadge = ({ action }: { action: string }) => {
  const Icon = ICONS[iconKey(action)];
  const known = AUDIT_ACTIONS[action];
  return (
    <span
      title={known ? action : undefined}
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${toneClass[actionTone(action)]}`}
    >
      <Icon size={13} strokeWidth={2} aria-hidden className="shrink-0" />
      {/* Kode aksi yang belum punya label tampil apa adanya (huruf monospasi) agar tidak menyesatkan. */}
      <span className={`truncate ${known ? "" : "font-mono font-medium"}`}>{known ?? action}</span>
    </span>
  );
};

export default ActionBadge;
