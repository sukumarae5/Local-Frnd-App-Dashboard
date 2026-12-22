import React from "react";
import { Link } from "react-router-dom";
import { MdMenuOpen, MdMenu } from "react-icons/md";
import useSidebar from "hooks/useSidebar";
import routePaths from "routes/routePaths";

const SidebarLogo = () => {
  const { isCollapsed, toggleCollapsed } = useSidebar();

  return (
    <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4 dark:border-gray-700">
      <Link to={routePaths.DASHBOARD} className="flex items-center gap-2 overflow-hidden">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-600 font-bold text-white">
          L
        </div>
        {!isCollapsed && (
          <span className="truncate text-lg font-bold text-gray-800 dark:text-gray-100">
            LokalFrnd
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={toggleCollapsed}
        className="hidden rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 lg:block dark:hover:bg-gray-700"
        aria-label="Toggle sidebar"
      >
        {isCollapsed ? <MdMenu size={20} /> : <MdMenuOpen size={20} />}
      </button>
    </div>
  );
};

export default SidebarLogo;
