import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "components/layout/sidebar/Sidebar";
import Topbar from "components/layout/Topbar/Topbar";

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Full-width fixed header */}
      <Topbar />

      {/* Everything below the 64px Topbar */}
      <div className="flex min-h-[calc(100vh-4rem)] pt-16">
        <Sidebar />

        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;