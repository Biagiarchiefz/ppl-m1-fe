import { Skeleton } from "../../../components/common/Skeleton/Skeleton";
import { tableUi } from "../../../components/common/Table/tableUi";

// Kerangka halaman atur hak akses peran: kepala + pencarian, navigasi domain di kiri,
// dua kartu matriks di kanan, dan bilah simpan. Tata letaknya sama dengan RolePermissionEditor.
const MatrixCardSkeleton = ({ rows, columns }: { rows: number; columns: number }) => (
  <section className="overflow-hidden rounded-card border border-neutral-line bg-neutral-surface shadow-card">
    <header className="flex items-center justify-between gap-4 border-b border-neutral-line px-4 py-3.5">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-28" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </div>
    </header>
    <div className="overflow-hidden">
      <table className={tableUi.table}>
        <thead>
          <tr>
            <th className={`${tableUi.headCell} py-3 pr-3 pl-4`}>
              <Skeleton className="h-3 w-14" />
            </th>
            {Array.from({ length: columns }, (_, c) => (
              <th key={c} className={`${tableUi.headCell} min-w-20 px-2 py-3`}>
                <Skeleton className="mx-auto h-3 w-10" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r} className={`${tableUi.divider} h-11`}>
              <td className="py-2 pr-3 pl-4">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="size-4 rounded" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </td>
              {Array.from({ length: columns }, (_, c) => (
                <td key={c} className="px-2 py-2">
                  <Skeleton className="mx-auto size-4 rounded" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

const RolePermissionsSkeleton = () => (
  <div role="status" aria-busy="true" className="flex flex-col gap-4">
    <span className="sr-only">Memuat hak akses peran...</span>

    {/* Kepala halaman */}
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-8 w-36 rounded-full" />
    </div>

    {/* Pencarian & filter */}
    <div className="flex items-center gap-3 rounded-card border border-neutral-line bg-neutral-surface px-4 py-2.5 shadow-card">
      <Skeleton className="h-10 flex-1 rounded-field" />
      <Skeleton className="hidden h-4 w-48 sm:block" />
    </div>

    <div className="grid items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
      {/* Navigasi domain */}
      <ul className="flex gap-1.5 overflow-hidden lg:flex-col">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="shrink-0 lg:shrink">
            <Skeleton className="h-[54px] w-40 rounded-field lg:w-full" />
          </li>
        ))}
      </ul>

      <div className="flex min-w-0 flex-col gap-4">
        <MatrixCardSkeleton rows={4} columns={4} />
        <MatrixCardSkeleton rows={3} columns={5} />
      </div>
    </div>

    {/* Bilah simpan */}
    <div className="mt-2 flex items-center justify-between gap-3 rounded-card border border-neutral-line bg-neutral-surface px-4 py-3 shadow-card">
      <Skeleton className="h-4 w-40" />
      <div className="flex gap-2">
        <Skeleton className="h-10 w-40 rounded-full" />
        <Skeleton className="h-10 w-36 rounded-full" />
      </div>
    </div>
  </div>
);

export default RolePermissionsSkeleton;
