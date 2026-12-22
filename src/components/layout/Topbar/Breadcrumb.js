import React from "react";
import { Link, useLocation } from "react-router-dom";
import { MdChevronRight } from "react-icons/md";

const toLabel = (segment) =>
  segment
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

// Builds "Dashboard / Users / All Users" style trail from the current URL.
const Breadcrumb = () => {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav className="hidden items-center gap-1 text-sm text-gray-500 md:flex dark:text-gray-400">
      {segments.map((segment, index) => {
        const path = "/" + segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;

        return (
          <span key={path} className="flex items-center gap-1">
            {index > 0 && <MdChevronRight className="h-4 w-4" />}
            {isLast ? (
              <span className="font-medium text-gray-700 dark:text-gray-200">
                {toLabel(segment)}
              </span>
            ) : (
              <Link to={path} className="hover:text-primary-600">
                {toLabel(segment)}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
