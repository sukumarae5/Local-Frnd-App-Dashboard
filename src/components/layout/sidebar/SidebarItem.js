import React from "react";
import { NavLink } from "react-router-dom";
import useSidebar from "hooks/useSidebar";

// A single leaf link in the sidebar (no children)
const SidebarItem = ({ item, nested = false }) => {
  const { isCollapsed, closeMobile } = useSidebar();
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      onClick={closeMobile}
      title={isCollapsed ? item.label : undefined}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          nested ? "pl-11" : "",
          isActive
            ? "bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700/60",
        ].join(" ")
      }
    >
      {Icon && <Icon className="h-5 w-5 shrink-0" />}
      {!isCollapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );
};

export default SidebarItem;
