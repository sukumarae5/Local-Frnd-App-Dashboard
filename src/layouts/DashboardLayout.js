import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "components/layout/sidebar/Sidebar";
import Topbar from "components/layout/Topbar/Topbar";
import { getRoleCode } from "api/adminPanelApi";

// Sections where the server refuses changes from the support role.
const VIEW_ONLY_FOR_SUPPORT = [
  "/wallet", "/withdraw", "/payments", "/recharge-plans", "/subscription",
  "/rj/earnings", "/banners", "/categories", "/cms", "/notifications", "/settings",
];

const DashboardLayout = () => {
  const { pathname } = useLocation();
  const viewOnly =
    getRoleCode() === "support" &&
    VIEW_ONLY_FOR_SUPPORT.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // Hides change actions, including ones in pop-ups, on view-only sections.
  useEffect(() => {
    document.body.classList.toggle("view-only", viewOnly);
    return () => document.body.classList.remove("view-only");
  }, [viewOnly]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Full-width fixed header */}
      <Topbar />

      {/* Everything below the 64px Topbar */}
      <div className="flex min-h-[calc(100vh-4rem)] pt-16">
        <Sidebar />

        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6">
          {viewOnly && (
            <p role="status" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800">
              View only: the Support role can't make changes in this section.
            </p>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;