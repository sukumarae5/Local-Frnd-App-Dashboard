import React, {
  useEffect,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  User,
  RefreshCw,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  myProfileRequest,
  refreshTokenRequest,
} from "../../Features/Login/LoginAction";

const MyProfile = () => {
  const dispatch =
    useDispatch();

  const navigate =
    useNavigate();

  const {
    profile = null,

    profileLoading = false,
    profileError = null,

    token = "",

    refreshLoading = false,
    refreshMessage = null,
    refreshError = null,
  } = useSelector(
    (state) =>
      state.login || {}
  );

  const [
    showToken,
    setShowToken,
  ] = useState(false);

  const [
    copied,
    setCopied,
  ] = useState(false);

  /* ================================================================ */
  /* Fetch Profile                                                    */
  /* ================================================================ */

  useEffect(() => {
    dispatch(
      myProfileRequest()
    );
  }, [dispatch]);

  /* ================================================================ */
  /* Refresh Profile                                                  */
  /* ================================================================ */

  const handleProfileRefresh =
    () => {
      if (profileLoading) {
        return;
      }

      setCopied(false);

      dispatch(
        myProfileRequest()
      );
    };

  /* ================================================================ */
  /* Refresh Token                                                    */
  /* ================================================================ */

  const handleTokenRefresh =
    () => {
      if (refreshLoading) {
        return;
      }

      setCopied(false);

      dispatch(
        refreshTokenRequest()
      );
    };

  /* ================================================================ */
  /* Copy Token                                                       */
  /* ================================================================ */

  const handleCopyToken =
    async () => {
      if (!token) return;

      try {
        await navigator
          .clipboard
          .writeText(
            token
          );

        setCopied(true);

        setTimeout(() => {
          setCopied(false);
        }, 2000);
      } catch (error) {
        console.error(
          "Unable to copy token:",
          error
        );
      }
    };

  /* ================================================================ */
  /* Profile Data                                                     */
  /* ================================================================ */

  const fullName =
    profile?.fullName ||
    profile?.fullname ||
    profile?.name ||
    profile?.adminName ||
    [
      profile?.firstName,
      profile?.lastName,
    ]
      .filter(Boolean)
      .join(" ") ||
    [
      profile?.first_name,
      profile?.last_name,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Admin";

  const email =
    profile?.email ||
    profile?.emailAddress ||
    "Not available";

  const role =
    profile?.role ||
    profile?.adminRole ||
    "Admin";

  const adminId =
    profile?._id ||
    profile?.id ||
    profile?.adminId ||
    profile?.admin_id ||
    "Not available";

  const initial =
    fullName
      ?.charAt(0)
      ?.toUpperCase() ||
    "A";

  /* ================================================================ */
  /* Masked Token                                                     */
  /* ================================================================ */

  const maskedToken =
    token
      ? `${token.slice(
          0,
          18
        )}${"•".repeat(
          28
        )}${token.slice(
          -12
        )}`
      : "Token not available";

  /* ================================================================ */
  /* Loading                                                          */
  /* ================================================================ */

  if (
    profileLoading &&
    !profile
  ) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">

        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600" />

          <p className="mt-4 text-sm text-gray-500">
            Loading profile...
          </p>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">

      <div className="mx-auto max-w-5xl">

        {/* ======================================================== */}
        {/* Header                                                   */}
        {/* ======================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:bg-gray-50"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div>

              <h1 className="text-2xl font-bold text-gray-800">
                My Profile
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                View your administrator account information
              </p>

            </div>

          </div>

          {/* Profile Refresh */}
          <button
            type="button"
            onClick={
              handleProfileRefresh
            }
            disabled={
              profileLoading
            }
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >

            <RefreshCw
              className={`h-4 w-4 ${
                profileLoading
                  ? "animate-spin"
                  : ""
              }`}
            />

            {profileLoading
              ? "Refreshing..."
              : "Refresh"}

          </button>

        </div>

        {/* ======================================================== */}
        {/* Profile Error                                            */}
        {/* ======================================================== */}

        {profileError && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {profileError}
          </div>
        )}

        {/* ======================================================== */}
        {/* Main Profile Card                                        */}
        {/* ======================================================== */}

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

          {/* Banner */}
          <div className="h-32 bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600" />

          {/* Profile Header */}
          <div className="px-6 pb-6">

            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">

              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-indigo-100 text-3xl font-bold text-indigo-600 shadow-md">
                {initial}
              </div>

              <div className="pb-1">

                <h2 className="text-xl font-bold text-gray-800">
                  {fullName}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {email}
                </p>

              </div>

            </div>

          </div>

          <div className="border-t border-gray-100" />

          {/* ====================================================== */}
          {/* Account Information                                    */}
          {/* ====================================================== */}

          <div className="p-6">

            <h3 className="mb-5 text-base font-semibold text-gray-800">
              Account Information
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <ProfileItem
                icon={User}
                label="Full Name"
                value={fullName}
              />

              <ProfileItem
                icon={Mail}
                label="Email Address"
                value={email}
              />

              <ProfileItem
                icon={ShieldCheck}
                label="Role"
                value={role}
              />

              <ProfileItem
                icon={User}
                label="Admin ID"
                value={adminId}
              />

            </div>

          </div>

          <div className="border-t border-gray-100" />

          {/* ====================================================== */}
          {/* Authentication Token                                   */}
          {/* ====================================================== */}

          <div className="p-6">

            <div className="mb-4 flex items-center justify-between">

              <div>

                <h3 className="text-base font-semibold text-gray-800">
                  Authentication Token
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Access token stored in this browser
                </p>

              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <KeyRound className="h-5 w-5" />
              </div>

            </div>

            {/* Token Box */}
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

                {/* Token */}
                <div className="min-w-0 flex-1">

                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
                    Access Token
                  </p>

                  <div className="overflow-x-auto">

                    <p className="whitespace-nowrap font-mono text-xs font-medium text-gray-700">
                      {showToken
                        ? token ||
                          "Token not available"
                        : maskedToken}
                    </p>

                  </div>

                </div>

                {/* Token Buttons */}
                {token && (
                  <div className="flex shrink-0 flex-wrap items-center gap-2">

                    {/* Show */}
                    <button
                      type="button"
                      onClick={() =>
                        setShowToken(
                          (prev) =>
                            !prev
                        )
                      }
                      className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-600 transition hover:bg-gray-100"
                    >

                      {showToken ? (
                        <>
                          <EyeOff className="h-4 w-4" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4" />
                          Show
                        </>
                      )}

                    </button>

                    {/* Copy */}
                    <button
                      type="button"
                      onClick={
                        handleCopyToken
                      }
                      className="flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white transition hover:bg-indigo-700"
                    >

                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy
                        </>
                      )}

                    </button>

                    {/* Token Refresh */}
                    <button
                      type="button"
                      onClick={
                        handleTokenRefresh
                      }
                      disabled={
                        refreshLoading
                      }
                      className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                      <RefreshCw
                        className={`h-4 w-4 ${
                          refreshLoading
                            ? "animate-spin"
                            : ""
                        }`}
                      />

                      {refreshLoading
                        ? "Refreshing..."
                        : "Refresh"}

                    </button>

                  </div>
                )}

              </div>

            </div>

            {/* Refresh Success */}
            {refreshMessage && (
              <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                {refreshMessage}
              </div>
            )}

            {/* Refresh Error */}
            {refreshError && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {refreshError}
              </div>
            )}

            <p className="mt-3 text-xs text-amber-600">
              Keep your access token private. Anyone with this token may
              be able to access authenticated admin APIs.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
};

/* ================================================================ */
/* Profile Item                                                     */
/* ================================================================ */

const ProfileItem = ({
  icon: Icon,
  label,
  value,
}) => {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">

      <div className="flex items-start gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0">

          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-1 break-words text-sm font-semibold text-gray-700">
            {value ||
              "Not available"}
          </p>

        </div>

      </div>

    </div>
  );
};

export default MyProfile;