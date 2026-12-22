import React, { useState } from "react";
import { Link } from "react-router-dom";
import routePaths from "routes/routePaths";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="mb-2 text-2xl font-bold text-gray-800">Forgot password?</h1>
        <p className="mb-6 text-sm text-gray-500">
          Enter your admin email and we'll send you a reset link.
        </p>

        {sent ? (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            If that email exists, a reset link is on its way.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white shadow-md transition hover:bg-blue-700"
            >
              Send reset link
            </button>
          </form>
        )}

        <Link
          to={routePaths.LOGIN}
          className="mt-6 block text-center text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          Back to login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
