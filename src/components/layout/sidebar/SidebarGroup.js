import React, { useState, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { MdKeyboardArrowDown } from "react-icons/md";
import useSidebar from "hooks/useSidebar";
import SidebarItem from "./SidebarItem";

// A collapsible section with child links (e.g. "Users" -> All Users, KYC...).
const SidebarGroup = ({ item }) => {
  const { pathname } = useLocation();
  const { isCollapsed } = useSidebar();
  const Icon = item.icon;

  const hasActiveChild = useMemo(
    () => item.children?.some((child) => pathname.startsWith(child.path)),
    [item.children, pathname]
  );

  const [isOpen, setIsOpen] = useState(hasActiveChild);

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        title={isCollapsed ? item.label : undefined}
        className={[
          "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          hasActiveChild
            ? "text-primary-700 dark:text-primary-300"
            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700/60",
        ].join(" ")}
      >
        <span className="flex items-center gap-3 overflow-hidden">
          {Icon && <Icon className="h-5 w-5 shrink-0" />}
          {!isCollapsed && <span className="truncate">{item.label}</span>}
        </span>

        {!isCollapsed && (
          <MdKeyboardArrowDown
            className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        )}
      </button>

      {isOpen && !isCollapsed && (
        <div className="mt-1 space-y-0.5">
          {item.children.map((child) => (
            <SidebarItem key={child.path} item={child} nested />
          ))}
        </div>
      )}
    </div>
  );
};

export default SidebarGroup;
