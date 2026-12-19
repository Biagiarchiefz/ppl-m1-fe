import Logo from "../../../components/common/Logo/Logo";
import { Skeleton } from "../../../components/common/Skeleton/Skeleton";

interface AdminShellSkeletonProps {
  /** Samakan lebar sidebar dengan pilihan pengguna (ciut/lebar). */
  collapsed: boolean;
}

// Kerangka tata letak halaman admin (sidebar + navbar + isi) yang tampil selama kode halaman
// diunduh. Ukurannya mengikuti AdminLayout, jadi saat halaman asli tiba hanya isinya yang berganti.
const AdminShellSkeleton = ({ collapsed }: AdminShellSkeletonProps) => (
  <div role="status" aria-busy="true" className="min-h-dvh bg-neutral-bg">
    <span className="sr-only">Memuat halaman...</span>

    {/* Sidebar desktop */}
    <aside
      aria-hidden
      className={`fixed inset-y-0 left-0 z-30 hidden h-dvh overflow-hidden border-r border-neutral-line bg-neutral-surface lg:block ${collapsed ? "w-16" : "w-64"}`}
    >
      <div className="flex h-full flex-col">
        <div className={`flex h-16 shrink-0 items-center border-b border-neutral-line ${collapsed ? "justify-center px-2" : "justify-between pr-2 pl-4"}`}>
          {!collapsed && <Logo className="[&>span:last-child]:text-base" />}
          <Skeleton className="size-10 rounded-lg" />
        </div>
        <div className="flex-1 space-y-6 px-3 pt-5">
          {[3, 5].map((items, section) => (
            <div key={section}>
              {!collapsed && <Skeleton className="mb-3 ml-2 h-3 w-24" />}
              <div className="space-y-1">
                {Array.from({ length: items }, (_, i) => (
                  <div key={i} className={`flex min-h-10 items-center gap-3 ${collapsed ? "justify-center" : "px-3"}`}>
                    <Skeleton className="size-5 shrink-0 rounded-md" />
                    {!collapsed && <Skeleton className="h-4 flex-1" />}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-neutral-line p-3">
          <div className={`flex min-h-10 items-center gap-3 ${collapsed ? "justify-center" : "px-3"}`}>
            <Skeleton className="size-5 shrink-0 rounded-md" />
            {!collapsed && <Skeleton className="h-4 w-14" />}
          </div>
        </div>
      </div>
    </aside>

    <div className={`flex min-h-dvh min-w-0 flex-col ${collapsed ? "lg:pl-16" : "lg:pl-64"}`}>
      {/* Navbar */}
      <header aria-hidden className="sticky top-0 z-40 h-16 shrink-0 border-b border-neutral-line bg-neutral-surface">
        <div className="flex h-full items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Skeleton className="size-9 rounded-full lg:hidden" />
          <Skeleton className="hidden h-4 w-56 lg:block" />
          <div className="ml-auto flex items-center gap-3">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full sm:w-36" />
          </div>
        </div>
      </header>

      {/* Isi: judul halaman + satu kartu berisi bilah filter dan baris tabel */}
      <main aria-hidden className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-10 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="mt-3 h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-10 w-36 rounded-full" />
        </div>
        <section className="mt-6 overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
          <div className="flex items-center gap-3 border-b border-neutral-line px-4 py-3">
            <Skeleton className="h-10 flex-1 rounded-field" />
            <Skeleton className="hidden h-10 w-40 rounded-field sm:block" />
          </div>
          <div className="space-y-px p-2">
            <Skeleton className="h-9 rounded-lg" />
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex h-14 items-center gap-4 border-b border-neutral-line px-3 last:border-0">
                <Skeleton className="h-4 w-5 shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-40 max-w-full" />
                  <Skeleton className="mt-2 h-3 w-56 max-w-full" />
                </div>
                <Skeleton className="hidden h-4 w-24 sm:block" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  </div>
);

export default AdminShellSkeleton;
