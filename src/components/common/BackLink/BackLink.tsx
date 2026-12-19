import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

interface BackLinkProps {
  to: string;
  label: string;
  /** Default `lg:hidden`: di desktop jejak lengkap sudah ada di breadcrumb navbar. */
  className?: string;
}

// Pengganti breadcrumb di layar kecil untuk halaman bertingkat: satu tautan ke induknya.
const BackLink = ({ to, label, className = "lg:hidden" }: BackLinkProps) => (
  <Link
    to={to}
    className={`inline-flex items-center gap-1 text-sm font-medium text-link hover:underline ${className}`.trim()}
  >
    <ArrowLeft size={16} strokeWidth={1.8} aria-hidden /> {label}
  </Link>
);

export default BackLink;
