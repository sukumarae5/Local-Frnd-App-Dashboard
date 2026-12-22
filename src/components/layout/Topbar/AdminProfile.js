import React, {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  MdKeyboardArrowDown,
  MdLogout,
  MdPerson,
} from "react-icons/md";

import useAuth from "hooks/useAuth";
import routePaths from "routes/routePaths";

const AdminProfile = () => {
  const navigate =
    useNavigate();

  const [open, setOpen] =
    useState(false);

  const {
    admin,
    logout,
    logoutLoading,
  } = useAuth();

  /* ================= PROFILE ================= */

  const handleMyProfile = () => {
    setOpen(false);

    navigate(
      routePaths.MY_PROFILE
    );
  };

  /* ================= LOGOUT ================= */

  const handleLogout = () => {
    if (logoutLoading) return;

    setOpen(false);

    logout();
  };

  const initial =
    admin?.name
      ?.charAt(0)
      ?.toUpperCase() ||
    "A";

  return (
    <div className="relative">

      {/* Admin Button */}
      <button
        type="button"
        onClick={() =>
          setOpen(
            (prev) => !prev
          )
        }
        className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition hover:bg-gray-100 dark:hover:bg-gray-700"
      >
        {/* Avatar */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-sm font-semibold text-white">
          {initial}
        </div>

        {/* Details */}
        <div className="hidden text-left sm:block">
          <p className="text-sm font-semibold leading-tight text-gray-700 dark:text-gray-200">
            {admin?.name ||
              "Admin"}
          </p>

          <p className="text-xs leading-tight text-gray-400">
            {admin?.email ||
              ""}
          </p>
        </div>

        <MdKeyboardArrowDown
          className={`h-4 w-4 text-gray-400 transition-transform ${
            open
              ? "rotate-180"
              : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">

          {/* My Profile */}
          <button
            type="button"
            onClick={
              handleMyProfile
            }
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <MdPerson className="h-4 w-4" />

            My Profile
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={
              handleLogout
            }
            disabled={
              logoutLoading
            }
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-gray-700"
          >
            <MdLogout className="h-4 w-4" />

            {logoutLoading
              ? "Logging out..."
              : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminProfile;