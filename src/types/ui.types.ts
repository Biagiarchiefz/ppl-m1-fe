import type { LucideIcon } from "lucide-react";
import type { Theme } from "./theme.types";

// Preferensi tampilan dan notifikasi toast (store zustand global).

// Isi store `useUiStore`.
export interface UiState {
  theme: Theme;
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export type ToastTone = "success" | "error";

export interface Toast {
  id: number;
  tone: ToastTone;
  message: string;
}

// Isi store `useToastStore`.
export interface ToastState {
  toasts: Toast[];
  show: (tone: ToastTone, message: string) => void;
  dismiss: (id: number) => void;
}

// Satu item di menu "⋯" baris tabel (komponen RowMenu).
export interface RowMenuItem {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  tone?: "default" | "danger";
  disabled?: boolean;
  /** Alasan item dinonaktifkan, tampil di bawah label (mis. "Dipakai 2 peran"). */
  hint?: string;
}
