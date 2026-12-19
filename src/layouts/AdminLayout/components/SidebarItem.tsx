import { NavLink } from "react-router";
import Tooltip from "../../../components/common/Tooltip/Tooltip";
import type { NavItem } from "../../../types";

interface SidebarItemProps {
  item: NavItem;
  collapsed: boolean;
}

// Menu aktif: latar lembut + border kiri penuh (border-l) berwarna brand. Karena kotak menu
// membulat (rounded-lg), border kiri ikut melengkung dan meruncing hingga hilang di kedua
// ujungnya. Menu tidak aktif memakai border transparan dengan tebal sama agar isi tidak bergeser.
function linkClass(collapsed: boolean, isActive: boolean) {
  return `relative flex min-h-10 items-center gap-3 rounded-lg border-l-[3px] text-sm font-medium efek-tekan ${
    collapsed ? "justify-center px-0" : "pr-3 pl-[9px]"
  } ${
    isActive
      ? "border-brand-primary bg-brand-primary-soft text-link"
      : "border-transparent text-text-muted hover:bg-neutral-recessed hover:text-text-strong"
  }`;
}

/** Satu menu sidebar: ikon + label, dengan tooltip saat sidebar diciutkan. */
const SidebarItem = ({ item, collapsed }: SidebarItemProps) => {
  const Icon = item.icon;
  return (
    <Tooltip text={item.label} enabled={collapsed}>
      <NavLink to={item.to} end={item.exact} className={({ isActive }) => linkClass(collapsed, isActive)}>
        <Icon size={20} strokeWidth={1.5} aria-hidden className="shrink-0" />
        <span className={collapsed ? "sr-only" : "truncate"}>{item.label}</span>
      </NavLink>
    </Tooltip>
  );
};

export default SidebarItem;
