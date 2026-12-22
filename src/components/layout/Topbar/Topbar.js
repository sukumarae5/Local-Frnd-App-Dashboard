import React from "react";
import { MdClose, MdMenu } from "react-icons/md";
import useSidebar from "hooks/useSidebar";
import SearchBar from "./SearchBar";
import Breadcrumb from "./Breadcrumb";
import NotificationBell from "./NotificationBell";
import MessageIcon from "./MessageIcon";
import ThemeToggle from "./ThemeToggle";
import AdminProfile from "./AdminProfile";

const Topbar = () => {
  const {
    isCollapsed,
    isMobileOpen,
    toggleMobile,
    toggleCollapsed,
  } = useSidebar();

  return (
    <header className="fixed inset-x-0 top-0 z-[60] h-16 border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <div className="relative flex h-full w-full items-center gap-2 px-3 sm:gap-4 sm:px-4">
        {/* Brand */}
        <div className="flex min-w-0 flex-shrink-0 items-center gap-2">
          {/* Logo */}
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white shadow-sm">
            L
          </div>

          {/* 
            Mobile: hide when sidebar opens
            Desktop: hide when sidebar collapses
          */}
          <span
            className={[
              "overflow-hidden whitespace-nowrap text-lg font-bold tracking-tight text-indigo-600",
              "transition-all duration-200 ease-in-out dark:text-indigo-400",

              // Mobile state
              isMobileOpen
                ? "max-w-0 opacity-0"
                : "max-w-[120px] opacity-100",

              // Desktop state
              isCollapsed
                ? "lg:max-w-0 lg:opacity-0"
                : "lg:max-w-[120px] lg:opacity-100",
            ].join(" ")}
          >
            Lokalfrnd
          </span>
        </div>

        {/* Divider */}
        <div className="hidden h-7 w-px flex-shrink-0 bg-gray-200 sm:block dark:bg-gray-700" />

        {/* Sidebar toggle controls */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {/* Mobile toggle */}
          <button
            type="button"
            onClick={toggleMobile}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label={isMobileOpen ? "Close sidebar" : "Open sidebar"}
            aria-expanded={isMobileOpen}
          >
            {isMobileOpen ? (
              <MdClose size={22} />
            ) : (
              <MdMenu size={22} />
            )}
          </button>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={toggleCollapsed}
            className="hidden h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 lg:flex dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label={
              isCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            aria-expanded={!isCollapsed}
          >
            <MdMenu size={22} />
          </button>

          {/* Search */}
          <div className="hidden w-52 sm:block lg:w-64">
            <SearchBar />
          </div>
        </div>

        {/* Center breadcrumb */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <Breadcrumb />
        </div>

        {/* Right actions */}
        <div className="ml-auto flex min-w-0 flex-shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <MessageIcon />
          <NotificationBell />

          <div className="mx-1 hidden h-6 w-px bg-gray-200 sm:block dark:bg-gray-700" />

          <AdminProfile />
        </div>
      </div>
    </header>
  );
};

export default Topbar;