import React, { useEffect, useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import routePaths from "routes/routePaths";

import {
  loginRequest,
  clearLoginError,
  clearLoginSuccess,
} from "../../Features/Login/LoginAction";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    loading = false,
    error = null,
    successMessage = null,
    isAuthenticated = false,
  } = useSelector(
    (state) => state.login || {}
  );

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [
    validationError,
    setValidationError,
  ] = useState("");

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (validationError) {
      setValidationError("");
    }

    if (error) {
      dispatch(clearLoginError());
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const email = loginData.email.trim();
    const password = loginData.password;

    if (!email && !password) {
      setValidationError(
        "Please enter your email and password."
      );
      return;
    }

    if (!email) {
      setValidationError(
        "Please enter your email."
      );
      return;
    }

    if (!password) {
      setValidationError(
        "Please enter your password."
      );
      return;
    }

    dispatch(
      loginRequest({
        email,
        password,
      })
    );
  };

  useEffect(() => {
    if (
      !isAuthenticated ||
      !successMessage
    ) {
      return;
    }

    // Shows backend message.
    // Example: "Login successful"
    window.alert(successMessage);

    // User clicked OK.
    dispatch(clearLoginSuccess());

    // Go directly to dashboard overview.
    navigate(
      routePaths.OVERVIEW,
      {
        replace: true,
      }
    );
  }, [
    isAuthenticated,
    successMessage,
    dispatch,
    navigate,
  ]);

  const displayError =
    validationError || error;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">

        {/* Header */}
        <div className="mb-8 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
            L
          </div>

          <h1 className="text-3xl font-bold text-gray-800">
            Admin Login
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your credentials to access the dashboard
          </p>

        </div>

        {/* Error Message */}
        {displayError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {displayError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              name="email"
              value={loginData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Password
            </label>

            <div className="relative">

              <input
                id="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                value={loginData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-20 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-gray-100"
              />

              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  setShowPassword(
                    (prev) => !prev
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {showPassword
                  ? "Hide"
                  : "Show"}
              </button>

            </div>
          </div>

          {/* Remember / Forgot */}
          <div className="flex items-center justify-between">

            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">

              <input
                type="checkbox"
                disabled={loading}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />

              Remember me

            </label>

            <Link
              to={routePaths.FORGOT_PASSWORD}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Forgot password?
            </Link>

          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white shadow-md transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Signing in..."
              : "Sign In"}
          </button>

        </form>

        <p className="mt-7 text-center text-xs text-gray-400">
          Protected admin access
        </p>

      </div>
    </div>
  );
};

export default Login;