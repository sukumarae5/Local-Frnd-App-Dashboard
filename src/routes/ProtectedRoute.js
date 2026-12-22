import React from "react";
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { useSelector } from "react-redux";

import routePaths from "routes/routePaths";

const ProtectedRoute = () => {
  const location = useLocation();

  const isAuthenticated = useSelector(
    (state) =>
      state.login?.isAuthenticated
  );

  if (!isAuthenticated) {
    return (
      <Navigate
        to={routePaths.LOGIN}
        state={{ from: location }}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;