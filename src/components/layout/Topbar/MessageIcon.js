import React from "react";
import { MdOutlineMailOutline } from "react-icons/md";

const MessageIcon = () => (
  <button
    type="button"
    className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
    aria-label="Messages"
  >
    <MdOutlineMailOutline className="h-5 w-5" />
  </button>
);

export default MessageIcon;
