import { useRef, type KeyboardEvent } from "react";
import { tabId } from "../hooks/usePermissionsPage";
import type { RegistryTab, RegistryTabItem } from "../../../types";

interface RegistryTabsProps {
  tabs: RegistryTabItem[];
  active: RegistryTab;
  onChange: (tab: RegistryTab) => void;
  /** id panel isi tab (aria-controls). */
  panelId: string;
}

// Pemilih bagian katalog berbentuk segmented control yang ringkas: ikon, judul, dan
// jumlah yang perlu perhatian. Penjelasan tiap bagian tampil di kepala kartu isinya.
// Keyboard mengikuti pola ARIA tablist: panah kiri/kanan, Home, End.
const RegistryTabs = ({ tabs, active, onChange, panelId }: RegistryTabsProps) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    refs.current[next]?.focus();
    onChange(tabs[next].value);
  }

  return (
    <div className="max-w-full overflow-x-auto">
      <div role="tablist" aria-label="Bagian katalog hak akses" className="inline-flex gap-1 rounded-full border border-neutral-line bg-neutral-soft p-1">
        {tabs.map((t, index) => {
          const selected = t.value === active;
          const Icon = t.icon;
          return (
            <button
              key={t.value}
              ref={(el) => {
                refs.current[index] = el;
              }}
              id={tabId(t.value)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(t.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors efek-tekan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                selected ? "bg-neutral-surface font-semibold text-text-strong shadow-card" : "font-medium text-text-muted hover:text-text-default"
              }`}
            >
              <Icon size={16} strokeWidth={1.8} aria-hidden className={selected ? "text-brand-primary" : ""} />
              {t.label}
              {t.badge && (
                <span
                  title={`${t.badge.count} ${t.badge.label}`}
                  className="min-w-5 rounded-full bg-warning-soft px-1.5 text-center text-xs leading-5 font-semibold text-warning tabular-nums"
                >
                  {t.badge.count}
                  <span className="sr-only"> {t.badge.label}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RegistryTabs;
