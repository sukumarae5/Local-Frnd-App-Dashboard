import React from "react";
import { Outlet } from "react-router-dom";

// Simple centering shell shared by Login / Forgot / Reset password pages.
const AuthLayout = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
    <Outlet />
  </div>
);

export default AuthLayout;
