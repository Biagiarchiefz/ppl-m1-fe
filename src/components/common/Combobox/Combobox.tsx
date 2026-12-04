import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type Ref } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Plus } from "lucide-react";

export interface ComboboxOption {
  value: string;
  /** Teks utama; bawaan = value. */
  label?: string;
  description?: string;
  /** Judul kelompok, mis. "Standar" / "Kustom". Opsi dengan group sama sebaiknya berurutan. */
  group?: string;
  /** Lencana kecil di kanan, mis. "Menunggu". */
  badge?: string;
  /** Selalu tampil walau tidak cocok dengan teks yang diketik (mis. saran "Maksud Anda …?"). */
  pinned?: boolean;
}

interface ComboboxProps {
  label: string;
  id?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  value: string;
  options: ComboboxOption[];
  /** Dipanggil saat mengetik (teks mentah) maupun saat memilih opsi. */
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Bila diisi, muncul opsi terakhir "+ …" untuk teks yang tidak ada di daftar. */
  onCreate?: (text: string) => void;
  createLabel?: (text: string) => string;
  /** Ubah teks saat mengetik, mis. paksa huruf kecil. */
  normalize?: (text: string) => string;
  placeholder?: string;
  error?: string;
  hint?: string;
  emptyText?: string;
}

type Item = { kind: "option"; option: ComboboxOption } | { kind: "create"; text: string };

const GAP = 6;
const MAX_LIST_HEIGHT = 288; // px: max-h-72

const matches = (option: ComboboxOption, query: string) =>
  !query || [option.value, option.label ?? "", option.description ?? ""].some((text) => text.toLowerCase().includes(query));

/**
 * Input dengan daftar saran yang tersaring saat mengetik (pola WAI-ARIA "combobox" dengan
 * listbox, aria-autocomplete="list"). Berbeda dari Select: pengguna mengetik bebas, dan
 * nilai di luar daftar hanya "dibuat" lewat opsi eksplisit `onCreate`, bukan otomatis.
 * Keyboard: ↓/↑ memilih sorotan, Enter memilih, Esc menutup daftar (bukan modal).
 * Daftar dirender lewat portal agar tidak terpotong modal.
 */
const Combobox = ({
  label,
  id: idProp,
  name,
  ref,
  value,
  options,
  onChange,
  onBlur,
  onCreate,
  createLabel = (text) => `Tambah “${text}”`,
  normalize = (text) => text,
  placeholder,
  error,
  hint,
  emptyText = "Tidak ada yang cocok",
}: ComboboxProps) => {
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-daftar`;
  const messageId = `${id}-pesan`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState<CSSProperties>({});

  const query = value.trim().toLowerCase();
  const exact = options.some((o) => o.value === value.trim() && !o.pinned);
  // Nilai sudah persis salah satu opsi (mis. dibuka ulang setelah memilih): tampilkan seluruh daftar.
  const filtered = options.filter((o) => o.pinned || exact || matches(o, query));
  const items: Item[] = [
    ...filtered.map((option): Item => ({ kind: "option", option })),
    ...(onCreate && query && !exact ? [{ kind: "create", text: value.trim() } as Item] : []),
  ];
  const optionId = (i: number) => `${id}-opsi-${i}`;

  function place() {
    const box = wrapRef.current?.getBoundingClientRect();
    if (!box) return;
    const below = window.innerHeight - box.bottom;
    const up = below < MAX_LIST_HEIGHT + GAP * 2 && box.top > below;
    setPosition({
      left: box.left,
      width: box.width,
      ...(up ? { bottom: window.innerHeight - box.top + GAP } : { top: box.bottom + GAP }),
    });
  }

  function openList() {
    place();
    // Sorot opsi yang sedang terpilih, bila ada.
    setActive(Math.max(0, filtered.findIndex((o) => o.value === value.trim())));
    setOpen(true);
  }

  function choose(item: Item | undefined) {
    if (!item) return;
    if (item.kind === "create") onCreate?.(item.text);
    else onChange(item.option.value);
    setOpen(false);
  }

  // Klik di luar menutup daftar; posisi mengikuti saat halaman/modal digulir atau diubah ukurannya.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!wrapRef.current?.contains(target) && !listRef.current?.contains(target)) setOpen(false);
    };
    const onScroll = (e: Event) => {
      if (!listRef.current?.contains(e.target as Node)) place();
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", place);
    };
  });

  // Opsi yang disorot selalu terlihat di dalam daftar.
  useLayoutEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(optionId(active))}`);
    el?.scrollIntoView({ block: "nearest" });
  });

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const last = items.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openList();
        else setActive((a) => Math.min(a + 1, last));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (open) setActive((a) => Math.max(a - 1, 0));
        break;
      case "Enter":
        // Saat daftar terbuka, Enter memilih opsi, bukan mengirim form.
        if (open && items[active]) {
          e.preventDefault();
          choose(items[active]);
        }
        break;
      case "Escape":
        if (open) {
          // Jangan sampai Esc ikut menutup modal di belakangnya.
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm leading-5 font-medium text-text-default">
        {label}
      </label>
      <div
        ref={wrapRef}
        className={`flex min-h-11 items-center gap-2 rounded-field border bg-neutral-surface pr-2 pl-3.5 transition-colors duration-150 focus-within:ring-2 ${
          error
            ? "border-danger focus-within:ring-danger/20"
            : "border-neutral-line hover:border-neutral-line-strong focus-within:border-brand-accent focus-within:ring-brand-accent/30"
        }`}
      >
        <input
          ref={ref}
          id={id}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && items[active] ? optionId(active) : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            onChange(normalize(e.target.value));
            setActive(0);
            if (!open) openList();
          }}
          onFocus={openList}
          onClick={() => !open && openList()}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-text-default outline-none placeholder:text-text-subtle sm:text-sm"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? "Tutup daftar" : "Buka daftar"}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => (open ? setOpen(false) : openList())}
          className="grid size-7 shrink-0 place-items-center rounded-md text-text-subtle hover:text-text-default"
        >
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden className={`transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      {(error || hint) && (
        <p id={messageId} className={`text-sm leading-5 ${error ? "text-danger" : "text-text-subtle"}`}>
          {error ?? hint}
        </p>
      )}

      {open &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            style={position}
            className="fixed z-[60] max-h-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-field border border-neutral-line bg-neutral-surface p-1 shadow-pop transition-opacity duration-150 starting:opacity-0 motion-reduce:transition-none"
          >
            {items.length === 0 && <li className="px-3 py-2 text-sm text-text-muted">{emptyText}</li>}
            {items.map((item, i) => {
              const prev = items[i - 1];
              const group = item.kind === "option" ? item.option.group : undefined;
              const showGroup = group && (prev?.kind !== "option" || prev.option.group !== group);
              const common = {
                id: optionId(i),
                role: "option" as const,
                "aria-selected": i === active,
                onPointerMove: () => setActive(i),
                // Cegah input kehilangan fokus sebelum klik selesai.
                onPointerDown: (e: ReactPointerEvent) => e.preventDefault(),
                onClick: () => choose(item),
              };
              return (
                <li key={item.kind === "create" ? "__buat" : `${group ?? ""}:${item.option.value}`} role="presentation">
                  {showGroup && <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-text-subtle uppercase">{group}</p>}
                  {item.kind === "create" ? (
                    <div {...common} className={`flex cursor-pointer items-center gap-2 rounded-md border-t border-neutral-line-soft px-3 py-2 text-sm text-link ${i === active ? "bg-brand-primary-soft" : ""}`}>
                      <Plus size={15} strokeWidth={1.8} aria-hidden className="shrink-0" />
                      <span className="truncate">{createLabel(item.text)}</span>
                    </div>
                  ) : (
                    <div {...common} className={`flex cursor-pointer items-start justify-between gap-3 rounded-md px-3 py-2 ${i === active ? "bg-brand-primary-soft" : ""}`}>
                      <span className="min-w-0">
                        <span className={`block font-mono text-sm text-text-strong ${item.option.value === value ? "font-semibold" : ""}`}>{item.option.label ?? item.option.value}</span>
                        {item.option.description && <span className="block text-xs leading-5 text-text-muted">{item.option.description}</span>}
                      </span>
                      {item.option.badge && <span className="mt-0.5 shrink-0 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">{item.option.badge}</span>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
};

export default Combobox;
