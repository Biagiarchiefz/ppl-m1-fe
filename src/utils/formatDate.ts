// API mengirim ISO 8601 (+07:00); tampilan diformat di UI (PRD 11).
const dateTimeFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateTimeFormat.format(date);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

// ---------- Untuk daftar yang dikelompokkan per hari (mis. audit log).

const timeFormat = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

const fullDateTimeFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZone: "Asia/Jakarta",
});

const dayLabelFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

// en-CA menghasilkan yyyy-mm-dd, cocok sebagai kunci pengelompokan per hari (zona WIB).
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" });

const parse = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Jam saja, mis. "14.32". */
export function formatTime(iso: string): string {
  const date = parse(iso);
  return date ? timeFormat.format(date) : iso;
}

/** Lengkap dengan hari dan detik, mis. "Jumat, 19 Desember 2026 pukul 14.32.05". */
export function formatFullDateTime(iso: string): string {
  const date = parse(iso);
  return date ? fullDateTimeFormat.format(date) : iso;
}

/** Kunci hari (yyyy-mm-dd, WIB) untuk mengelompokkan data. */
export function dayKey(iso: string): string {
  const date = parse(iso);
  return date ? dayKeyFormat.format(date) : iso;
}

/** "Hari ini", "Kemarin", atau tanggal lengkap dengan nama hari. */
export function dayLabel(iso: string): string {
  const date = parse(iso);
  if (!date) return iso;
  const key = dayKeyFormat.format(date);
  if (key === dayKeyFormat.format(new Date())) return "Hari ini";
  if (key === dayKeyFormat.format(new Date(Date.now() - 24 * 60 * 60 * 1000))) return "Kemarin";
  return dayLabelFormat.format(date);
}
