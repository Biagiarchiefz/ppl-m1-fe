import { ArrowRight, FolderTree, Shield, UserCheck, Users } from "lucide-react";
import { Link } from "react-router";
import { DASHBOARD_PHOTO, unsplashSrcSet, unsplashUrl } from "../../../../utils/unsplash";
import StatCard from "../StatCard";
import RecentActivity from "../RecentActivity";
import UserStatusBar from "../UserStatusBar";
import QuickLinks from "../QuickLinks";
import { useDashboard } from "../../hooks/useDashboard";

const Dashboard = () => {
  const { data, loading, firstName, todayLabel } = useDashboard();

  return (
    <>
      <div className="space-y-4">
        {/* Banner foto (Unsplash) + gradien biru tua dari kiri agar teks tetap terbaca.
            Bila foto gagal dimuat, latar bg-band tetap tampil. */}
        <section className="relative overflow-hidden rounded-card bg-band px-5 py-6 sm:px-7 sm:py-8">
          <img
            src={unsplashUrl(DASHBOARD_PHOTO.id, 1200)}
            srcSet={unsplashSrcSet(DASHBOARD_PHOTO.id)}
            sizes="(min-width: 1024px) 1100px, 100vw"
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full object-cover object-[center_35%]"
          />
          <span aria-hidden className="absolute inset-0 bg-linear-to-r from-band-deep via-band-deep/85 to-band-deep/35" />
          <div className="relative max-w-xl">
            <p className="text-xs font-semibold tracking-[0.06em] text-brand-light uppercase">{todayLabel}</p>
            <h1 className="mt-2 text-2xl leading-tight font-medium text-text-on-dark sm:text-[28px]">
              Selamat datang, {firstName}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-text-on-dark-muted">
              Ringkasan pengguna, peran, divisi, dan aktivitas di seluruh platform.
            </p>
            <Link
              to="/admin/users"
              className="group mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-neutral-surface px-5 text-sm font-medium text-band efek-tekan hover:bg-brand-primary-soft dark:text-text-strong"
            >
              Kelola pengguna
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
          </div>
        </section>

        <section aria-label="Ringkasan" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={Users} label="Total pengguna" value={data?.totalUsers ?? null} loading={loading} />
          <StatCard icon={UserCheck} label="Pengguna aktif" value={data?.activeUsers ?? null} loading={loading} />
          <StatCard icon={Shield} label="Peran aktif" value={data?.activeRoles ?? null} loading={loading} />
          <StatCard icon={FolderTree} label="Divisi aktif" value={data?.activeDivisions ?? null} loading={loading} />
        </section>

        {/* grid-cols-1 + min-w-0: kolom di ponsel tidak melebar mengikuti teks terpanjang. */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <RecentActivity logs={data?.recentLogs ?? null} loading={loading} />
          <div className="flex min-w-0 flex-col gap-3">
            <UserStatusBar total={data?.totalUsers ?? null} active={data?.activeUsers ?? null} loading={loading} />
            <QuickLinks />
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
