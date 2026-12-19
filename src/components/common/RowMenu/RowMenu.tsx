import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";
import type { RowMenuItem } from "../../../types";

interface RowMenuProps {
  /** Nama baris untuk pembaca layar, mis. slug → "Menu partner.vendor.view". */
  label: string;
  items: RowMenuItem[];
}

interface MenuPosition {
  top?: number;
  bottom?: number;
  right: number;
}

const MENU_WIDTH = 232;

// Menu "⋯" di baris tabel. Dirender lewat portal dengan posisi fixed agar tidak terpotong
// oleh wadah tabel yang bisa digeser (overflow). Keyboard: Enter/Spasi/↓ membuka,
// ↑/↓/Home/End berpindah item, Esc menutup dan mengembalikan fokus ke tombol.
const RowMenu = ({ label, items }: RowMenuProps) => {
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const open = position !== null;

  function openMenu() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Buka ke atas bila ruang di bawah tombol tidak cukup.
    const estimatedHeight = items.length * 52 + 12;
    const right = Math.max(8, window.innerWidth - rect.right);
    setPosition(
      rect.bottom + estimatedHeight > window.innerHeight - 8
        ? { bottom: window.innerHeight - rect.top + 4, right }
        : { top: rect.bottom + 4, right },
    );
  }

  function close(returnFocus = false) {
    setPosition(null);
    if (returnFocus) triggerRef.current?.focus();
  }

  const enabledItems = () => Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);

  // Fokus ke item aktif pertama saat menu terbuka; tutup bila klik di luar, scroll, atau ubah ukuran.
  useEffect(() => {
    if (!open) return;
    enabledItems()[0]?.focus();
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) close();
    };
    const onViewportChange = () => close();
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onViewportChange, true);
    window.addEventListener("resize", onViewportChange);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onViewportChange, true);
      window.removeEventListener("resize", onViewportChange);
    };
  }, [open]);

  function onMenuKeyDown(event: KeyboardEvent) {
    const list = enabledItems();
    const index = list.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (i: number) => list[(i + list.length) % list.length]?.focus();
    if (event.key === "ArrowDown") focusAt(index + 1);
    else if (event.key === "ArrowUp") focusAt(index - 1);
    else if (event.key === "Home") focusAt(0);
    else if (event.key === "End") focusAt(list.length - 1);
    else if (event.key === "Escape") close(true);
    else if (event.key === "Tab") close();
    else return;
    if (event.key !== "Tab") event.preventDefault();
  }

  function onTriggerKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" && !open) {
      event.preventDefault();
      openMenu();
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onTriggerKeyDown}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Menu ${label}`}
        title="Aksi lainnya"
        className={`inline-grid size-9 place-items-center rounded-full efek-tekan hover:bg-neutral-soft hover:text-text-strong active:scale-90 ${open ? "bg-neutral-soft text-text-strong" : "text-text-subtle"}`}
      >
        <MoreHorizontal size={18} strokeWidth={1.8} aria-hidden />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={`Menu ${label}`}
            onKeyDown={onMenuKeyDown}
            style={{ top: position.top, bottom: position.bottom, right: position.right, width: MENU_WIDTH }}
            className={`fixed z-50 animate-muncul rounded-card border border-neutral-line bg-neutral-surface p-1.5 text-left shadow-pop motion-reduce:animate-none ${
              position.bottom !== undefined ? "origin-bottom-right" : "origin-top-right"
            }`}
          >
            {items.map((item) => {
              const Icon = item.icon;
              const danger = item.tone === "danger";
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  aria-disabled={item.disabled || undefined}
                  onClick={() => {
                    if (item.disabled) return;
                    close();
                    item.onSelect();
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium outline-none efek-tekan focus-visible:ring-2 focus-visible:ring-brand-primary/40 ${
                    item.disabled
                      ? "cursor-not-allowed text-text-subtle"
                      : danger
                        ? "text-danger hover:bg-danger-soft focus-visible:bg-danger-soft"
                        : "text-text-default hover:bg-neutral-soft focus-visible:bg-neutral-soft"
                  }`}
                >
                  <Icon size={16} strokeWidth={1.6} aria-hidden className="mt-0.5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block">{item.label}</span>
                    {item.disabled && item.hint && <span className="block text-xs font-normal text-text-subtle">{item.hint}</span>}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
};

export default RowMenu;
