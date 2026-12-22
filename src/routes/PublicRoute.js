import React from "react";

import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useSelector } from "react-redux";

import routePaths from "routes/routePaths";

const PublicRoute = () => {
  const {
    isAuthenticated = false,
    successMessage = null,
  } = useSelector(
    (state) => state.login || {}
  );

  // Login just succeeded.
  // Let Login.js show backend alert first.
  if (
    isAuthenticated &&
    successMessage
  ) {
    return <Outlet />;
  }

  // Already logged-in admin visiting /login.
  if (isAuthenticated) {
    return (
      <Navigate
        to={routePaths.OVERVIEW}
        replace
      />
    );
  }

  return <Outlet />;
};

export default PublicRoute;