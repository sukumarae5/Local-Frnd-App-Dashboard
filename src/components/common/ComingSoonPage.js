import React from "react";
import { MdConstruction } from "react-icons/md";

// Generic placeholder rendered for any menu item that doesn't have its
// real page built yet. Once you build e.g. src/pages/users/AllUsers.js,
// just swap the element in routes/index.js to render it instead.
const ComingSoonPage = ({ title }) => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-800">
    <MdConstruction className="mb-4 h-12 w-12 text-primary-400" />
    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
      {title}
    </h2>
    <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
      This page is scaffolded and routed, but the UI hasn't been built yet.
    </p>
  </div>
);

export default ComingSoonPage;
