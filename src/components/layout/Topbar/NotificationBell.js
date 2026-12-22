import React, { useState } from "react";
import { MdNotificationsNone } from "react-icons/md";

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const count = 3; // wire up to notification.service.js later

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        aria-label="Notifications"
      >
        <MdNotificationsNone className="h-5 w-5" />
        {count > 0 && (
          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-semibold text-white">
            {count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-gray-100 bg-white p-3 shadow-xl dark:border-gray-700 dark:bg-gray-800">
          <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
            Notifications
          </p>
          <p className="text-sm text-gray-400">No new notifications yet.</p>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
