import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import type { BreadcrumbItem } from "../../../types";

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** Label untuk pembaca layar, mis. "Lokasi halaman". */
  ariaLabel?: string;
  className?: string;
  /** false = tetap satu baris (label dipotong), mis. di navbar yang tingginya tetap. */
  wrap?: boolean;
}

// Jejak halaman: item terakhir = halaman saat ini (aria-current, tanpa tautan); item lain
// berupa tautan bila punya `to`, atau teks biasa bila tidak (mis. nama grup menu).
const Breadcrumb = ({ items, ariaLabel = "Breadcrumb", className = "", wrap = true }: BreadcrumbProps) => (
  <nav aria-label={ariaLabel} className={`min-w-0 ${className}`.trim()}>
    <ol className={`flex min-w-0 items-center gap-x-1.5 gap-y-1 text-sm ${wrap ? "flex-wrap" : "flex-nowrap"}`}>
      {items.map((item, index) => {
        const current = index === items.length - 1;
        return (
          <li key={`${index}-${item.label}`} className={`flex min-w-0 items-center gap-1.5 ${current ? "shrink" : "shrink-[2]"}`}>
            {index > 0 && <ChevronRight size={14} strokeWidth={1.5} aria-hidden className="shrink-0 text-text-subtle" />}
            {current ? (
              <span aria-current="page" className="truncate font-medium text-text-strong">
                {item.label}
              </span>
            ) : item.to ? (
              <Link
                to={item.to}
                className="truncate rounded-sm text-text-muted hover:text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                {item.label}
              </Link>
            ) : (
              <span className="truncate text-text-subtle">{item.label}</span>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default Breadcrumb;
