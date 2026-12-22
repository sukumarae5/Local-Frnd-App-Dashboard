import React from "react";
import { MdSearch } from "react-icons/md";

const SearchBar = () => (
  <div className="relative hidden w-full max-w-sm sm:block">
    <MdSearch className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
    <input
      type="text"
      placeholder="Search users, RJs, calls..."
      className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:focus:bg-gray-800"
    />
  </div>
);

export default SearchBar;
