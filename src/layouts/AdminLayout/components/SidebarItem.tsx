import { NavLink } from "react-router";
import Tooltip from "../../../components/common/Tooltip/Tooltip";
import type { NavItem } from "../../../types";

interface SidebarItemProps {
  item: NavItem;
  collapsed: boolean;
}

function linkClass(collapsed: boolean, isActive: boolean) {
  return `relative flex min-h-10 items-center gap-3 rounded-lg text-sm font-medium efek-tekan ${collapsed ? "justify-center px-0" : "px-3"} ${
    isActive ? "bg-brand-primary-soft text-link" : "text-text-muted hover:bg-neutral-recessed hover:text-text-strong"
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
