import React from "react";

/**
 * Shared card container used across dashboard pages (Overview, Reports, etc.)
 * Previously duplicated locally inside Overview.jsx and Reports.jsx —
 * extracted here so both import one source instead of two copies drifting apart.
 */
function Card({ className = "", children }) {
  return (
    <div className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export default Card;