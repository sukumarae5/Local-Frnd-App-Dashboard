import React from "react";
import navigation from "config/navigation";
import useSidebar from "hooks/useSidebar";
import { getRoleCode } from "api/adminPanelApi";
import SidebarItem from "./SidebarItem";
import SidebarGroup from "./SidebarGroup";

const Sidebar = () => {
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebar();

  const role = getRoleCode();
  const allowed = (item) => !item.roles || item.roles.includes(role);
  const items = navigation.map((item) =>
    item.children ? { ...item, children: item.children.filter(allowed) } : item
  ).filter((item) => !item.children || item.children.length > 0);

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          className="fixed inset-x-0 bottom-0 top-16 z-40 bg-black/40 lg:hidden"
          onClick={closeMobile}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={[
          // Mobile sidebar
          "fixed bottom-0 left-0 top-16 z-50 flex w-64 flex-col",
          "overflow-hidden border-r border-gray-200 bg-white",
          "transition-all duration-200 ease-in-out",
          "dark:border-gray-700 dark:bg-gray-800",

          // Desktop sidebar
          "lg:sticky lg:top-16 lg:z-30",
          "lg:h-[calc(100vh-4rem)] lg:translate-x-0",

          // Desktop collapse width
          isCollapsed ? "lg:w-20" : "lg:w-64",

          // Mobile open/close state
          isMobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0",
        ].join(" ")}
      >
        <nav
          className={[
            // min-h-0 allows scrolling inside flex layout
            "min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain",
            "px-3 py-4",

            // Firefox scrollbar
            "[scrollbar-width:none]",

            // Old Microsoft browsers
            "[-ms-overflow-style:none]",

            // Chrome, Edge and Safari scrollbar
            "[&::-webkit-scrollbar]:hidden",
          ].join(" ")}
        >
          {items.map((item) =>
            item.children ? (
              <SidebarGroup
                key={item.label}
                item={item}
              />
            ) : (
              <SidebarItem
                key={item.path || item.label}
                item={item}
              />
            )
          )}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;