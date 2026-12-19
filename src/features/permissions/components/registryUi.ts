// Kelas Tailwind bersama untuk halaman Katalog Hak Akses (tampilan ringkas).
// Disatukan di sini agar keempat tab memakai ukuran tombol dan kepadatan tabel yang sama.
export const ui = {
  primaryButton:
    "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand-primary px-3.5 text-sm font-semibold text-brand-on-primary efek-tekan hover:bg-brand-primary-strong",
  secondaryButton:
    "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-neutral-line-strong bg-neutral-surface px-3.5 text-sm font-medium text-text-default efek-tekan hover:bg-neutral-soft",
  table: "w-full border-collapse text-left",
  headRow: "border-b border-neutral-line bg-neutral-soft text-[11px] font-semibold tracking-[0.04em] text-text-muted uppercase",
  th: "px-3 py-2 first:pl-4 last:pr-4",
  row: "border-b border-neutral-line last:border-0 hover:bg-neutral-bg/60",
  td: "px-3 py-2 align-middle first:pl-4 last:pr-4",
  empty: "px-4 py-8 text-center text-sm text-text-muted",
  searchInput:
    "h-10 w-full rounded-field border border-neutral-line bg-neutral-surface pr-3 pl-9 text-sm text-text-default outline-none placeholder:text-text-muted hover:border-neutral-line-strong focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30",
} as const;
