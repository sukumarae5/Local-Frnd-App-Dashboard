import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Filter,
  FileDown,
  FileSpreadsheet,
  RefreshCw,
  Plus,
  Search,
  ChevronDown,
  Calendar,
  CheckCircle2,
  XCircle,
  Coins,
} from "lucide-react";

import {
  BarChart,
  Bar,
  ResponsiveContainer,
} from "recharts";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import Button from "../../components/ui/Button";

import UserDetailsModal from "../../pages/users/UserDetailsModal";
import AddUserModel from "../../pages/users/AddUserModel";
import EditUserModel from "../../pages/users/EditUserModel";

import {
  usersFetchRequest,

  usersEditFetchRequest,
  usersEditRequest,
  usersEditReset,

  usersStatusRequest,
  usersStatusReset,

  usersDeleteRequest,
  usersDeleteReset,
} from "../../Features/Users/UsersAction";

/* ========================================================= */
/* STAT CARDS                                                */
/* ========================================================= */

const statCards = [
  {
    label: "Total Users",
    value: "248,540",
    delta: "+12%",
    tone: "text-emerald-600",
    bars: [4, 6, 5, 8, 6, 9],
    barColor: "#818cf8",
  },
  {
    label: "Active Users",
    value: "182,104",
    delta: "+5%",
    tone: "text-emerald-600",
    bars: [5, 7, 6, 9, 7, 10],
    barColor: "#a78bfa",
  },
  {
    label: "Online Now",
    value: "12,492",
    delta: "+18%",
    tone: "text-emerald-600",
    bars: [3, 5, 4, 8, 7, 9],
    barColor: "#34d399",
  },
  {
    label: "New Today",
    value: "1,208",
    delta: "+18%",
    tone: "text-emerald-600",
    bars: [6, 5, 7, 6, 8, 7],
    barColor: "#38bdf8",
  },
  {
    label: "Verified",
    value: "204,112",
    delta: "82%",
    tone: "text-indigo-600",
    bars: [7, 8, 6, 9, 8, 9],
    barColor: "#4f46e5",
  },
  {
    label: "Blocked",
    value: "1,402",
    delta: "+2%",
    tone: "text-rose-600",
    bars: [3, 2, 4, 2, 3, 2],
    barColor: "#f43f5e",
  },
];

/* ========================================================= */
/* FILTERS                                                   */
/* ========================================================= */

const filters = [
  {
    label: "Status",
    options: [
      "All",
      "active",
      "inactive",
      "suspended",
      "blocked",
    ],
  },
  {
    label: "Verification",
    options: [
      "All",
      "Verified",
      "Unverified",
    ],
  },
  {
    label: "Subscription",
    options: [
      "All",
      "Free",
      "Platinum",
      "Gold",
    ],
  },
  {
    label: "Gender",
    options: [
      "All",
      "Male",
      "Female",
      "Other",
    ],
  },
];

/* ========================================================= */
/* HELPERS                                                   */
/* ========================================================= */

const getInitials = (
  name = ""
) => {
  if (!name) {
    return "U";
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(
      (word) =>
        word
          .charAt(0)
          .toUpperCase()
    )
    .join("");
};

const formatDate = (
  value
) => {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }
  );
};

const getSubscriptionTone = (
  subscription = ""
) => {
  const value =
    String(
      subscription
    ).toLowerCase();

  if (
    value.includes(
      "platinum"
    )
  ) {
    return "bg-violet-50 text-violet-600";
  }

  if (
    value.includes(
      "gold"
    )
  ) {
    return "bg-amber-50 text-amber-600";
  }

  if (
    value.includes(
      "premium"
    )
  ) {
    return "bg-indigo-50 text-indigo-600";
  }

  return "bg-gray-100 text-gray-600";
};

/* ========================================================= */
/* STATUS NORMALIZER                                         */
/* ========================================================= */

const normalizeStatus = (
  value
) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "inactive";
  }

  const status =
    String(value)
      .trim()
      .toLowerCase();

  if (
    status === "active" ||
    status === "online" ||
    status === "enabled" ||
    status === "true" ||
    status === "1"
  ) {
    return "active";
  }

  if (
    status === "suspended"
  ) {
    return "suspended";
  }

  if (
    status === "blocked" ||
    status === "ban" ||
    status === "banned"
  ) {
    return "blocked";
  }

  return "inactive";
};

/* ========================================================= */
/* VERIFIED                                                  */
/* ========================================================= */

const getVerified = (
  user
) => {
  const value =
    user?.verified ??
    user?.is_verified ??
    user?.isVerified ??
    user?.email_verified ??
    user?.emailVerified ??
    false;

  if (
    typeof value ===
    "boolean"
  ) {
    return value;
  }

  if (
    typeof value ===
    "number"
  ) {
    return value === 1;
  }

  return (
    String(value)
      .toLowerCase() ===
      "true" ||
    String(value)
      .toLowerCase() ===
      "verified" ||
    String(value) ===
      "1"
  );
};

/* ========================================================= */
/* NORMALIZE BACKEND USER                                    */
/* ========================================================= */

const normalizeUser = (
  user,
  index
) => {
  const firstName =
    user?.first_name ||
    user?.firstName ||
    "";

  const lastName =
    user?.last_name ||
    user?.lastName ||
    "";

  const combinedName =
    `${firstName} ${lastName}`.trim();

  const name =
    user?.name ||
    user?.full_name ||
    user?.fullName ||
    user?.username ||
    combinedName ||
    "User";

  const id =
    user?.user_id ??
    user?.userId ??
    user?.id ??
    user?._id ??
    user?._clientId ??
    `user-${index + 1}`;

  const mobileNumber =
    user?.mobile ??
    user?.phone ??
    user?.phone_number ??
    user?.phoneNumber ??
    user?.mobile_number ??
    user?.mobileNumber ??
    "-";

  const countryCode =
    user?.mobileCountryCode ??
    user?.mobile_country_code ??
    "";

  const phone =
    mobileNumber !== "-"
      ? `${countryCode}${
          countryCode
            ? " "
            : ""
        }${mobileNumber}`
      : "-";

  const email =
    user?.email ??
    user?.email_address ??
    user?.emailAddress ??
    "-";

  const city =
    user?.city ??
    user?.address?.city ??
    "";

  const state =
    user?.state ??
    user?.address?.state ??
    "";

  const country =
    user?.country ??
    user?.address?.country ??
    "";

  const locality =
    user?.locality ??
    user?.address?.locality ??
    "";

  const generatedLocation = [
    locality,
    city,
    state,
    country,
  ]
    .filter(Boolean)
    .join(", ");

  const location =
    user?.location ??
    user?.address
      ?.formatted_address ??
    user?.address
      ?.address ??
    generatedLocation ??
    "-";

  const languages =
    user?.languages ??
    user?.language ??
    user?.languageIds ??
    user?.language_ids ??
    user?.languageId ??
    user?.language_id ??
    user?.preferred_language ??
    user?.preferredLanguage ??
    "-";

  const language =
    Array.isArray(
      languages
    )
      ? languages.join(
          ", "
        )
      : languages;

  const registeredValue =
    user?.registered ??
    user?.registered_at ??
    user?.registeredAt ??
    user?.created_at ??
    user?.createdAt ??
    user?.created_date ??
    null;

  const lastSeenValue =
    user?.last_seen ??
    user?.lastSeen ??
    user?.last_active ??
    user?.lastActive ??
    user?.updated_at ??
    user?.updatedAt ??
    null;

  const wallet =
    user?.wallet_balance ??
    user?.walletBalance ??
    user?.wallet?.balance ??
    user?.wallet ??
    user?.balance ??
    "0";

  const coins =
    user?.coins ??
    user?.coin_balance ??
    user?.coinBalance ??
    user?.wallet?.coins ??
    "0";

  const subscription =
    user?.subscription
      ?.name ??
    user?.subscription_name ??
    user?.subscriptionName ??
    user?.plan?.name ??
    user?.plan_name ??
    user?.planName ??
    user?.subscription ??
    "Free";

  const statusValue =
    user?.status ??
    user?.account_status ??
    user?.accountStatus ??
    (
      typeof user
        ?.is_active ===
        "boolean"
        ? user.is_active
          ? "active"
          : "inactive"
        : null
    ) ??
    (
      typeof user
        ?.isActive ===
        "boolean"
        ? user.isActive
          ? "active"
          : "inactive"
        : null
    ) ??
    "inactive";

  const bio =
    user?.bio ??
    "-";

  const gender =
    user?.gender ??
    "-";

  const dateOfBirth =
    user?.dateOfBirth ??
    user?.date_of_birth ??
    "-";

  return {
    id:
      String(id),

    name,

    avatar:
      getInitials(
        name
      ),

    phone,

    email,

    location:
      location ||
      "-",

    language:
      language ||
      "-",

    registered:
      registeredValue
        ? formatDate(
            registeredValue
          )
        : "-",

    lastSeen:
      lastSeenValue
        ? formatDate(
            lastSeenValue
          )
        : "-",

    wallet,

    coins,

    subscription,

    subTone:
      getSubscriptionTone(
        subscription
      ),

    status:
      normalizeStatus(
        statusValue
      ),

    verified:
      getVerified(
        user
      ),

    gender,

    dateOfBirth,

    locality,

    bio,

    rawData:
      user,
  };
};

/* ========================================================= */
/* STATUS STYLES                                             */
/* ========================================================= */

const statusStyles = {
  active:
    "text-emerald-600",

  inactive:
    "text-gray-400",

  suspended:
    "text-rose-600",

  blocked:
    "text-red-600",
};

/* ========================================================= */
/* STAT CARD                                                 */
/* ========================================================= */

function StatCard({
  label,
  value,
  delta,
  tone,
  bars,
  barColor,
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
          {label}
        </p>

        <span
          className={`text-xs font-semibold ${tone}`}
        >
          {delta}
        </span>
      </div>

      <p className="mt-1 text-xl font-bold text-gray-800">
        {value}
      </p>

      <div className="mt-2 h-8">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <BarChart
            data={bars.map(
              (
                valueItem,
                index
              ) => ({
                i: index,
                v:
                  valueItem,
              })
            )}
          >
            <Bar
              dataKey="v"
              radius={[
                3,
                3,
                0,
                0,
              ]}
              fill={
                barColor
              }
              barSize={
                5
              }
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ========================================================= */
/* FILTER SELECT                                             */
/* ========================================================= */

function FilterSelect({
  label,
  options,
}) {
  return (
    <button
      type="button"
      className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm"
    >
      {label}:

      <span className="font-medium text-gray-700">
        {options[0]}
      </span>

      <ChevronDown className="h-3.5 w-3.5" />
    </button>
  );
}

/* ========================================================= */
/* STATUS BADGE                                              */
/* ========================================================= */

function StatusBadge({
  status,
  verified,
}) {
  const dot =
    {
      active:
        "bg-emerald-500",

      inactive:
        "bg-gray-400",

      suspended:
        "bg-rose-500",

      blocked:
        "bg-red-500",
    }[status] ||
    "bg-gray-400";

  const textColor =
    statusStyles[
      status
    ] ||
    "text-gray-400";

  return (
    <div className="space-y-1">
      <span
        className={`flex items-center gap-1.5 text-xs font-medium ${textColor}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${dot}`}
        />

        {status}
      </span>

      <span className="flex items-center gap-1 text-xs text-gray-400">
        {verified ? (
          <>
            <CheckCircle2 className="h-3 w-3 text-blue-500" />

            Verified
          </>
        ) : (
          <>
            <XCircle className="h-3 w-3 text-gray-300" />

            Unverified
          </>
        )}
      </span>
    </div>
  );
}

/* ========================================================= */
/* MAIN COMPONENT                                            */
/* ========================================================= */

const AllUsers = () => {
  const dispatch =
    useDispatch();

  /* ======================================================= */
  /* SEARCH                                                  */
  /* ======================================================= */

  const [
    search,
    setSearch,
  ] = useState("");

  /* ======================================================= */
  /* SELECTED ROWS                                           */
  /* ======================================================= */

  const [
    selectedRows,
    setSelectedRows,
  ] = useState([]);

  /* ======================================================= */
  /* PAGINATION                                              */
  /* ======================================================= */

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    pageSize,
    setPageSize,
  ] = useState(10);

  /* ======================================================= */
  /* USER DETAILS MODAL                                      */
  /* ======================================================= */

  const [
    activeUser,
    setActiveUser,
  ] = useState(null);

  /* ======================================================= */
  /* ADD USER MODAL                                          */
  /* ======================================================= */

  const [
    isAddUserOpen,
    setIsAddUserOpen,
  ] = useState(false);

  /* ======================================================= */
  /* REDUX                                                   */
  /* ======================================================= */

  const {
    users,

    loading,
    error,

    addSuccess,
    addedUser,

    /* EDIT */

    editFetchLoading,
    editLoading,
    editSuccess,
    editError,
    editUser,
    editingUserId,
    editMessage,

    /* STATUS */

    statusLoading,
    statusSuccess,
    statusError,
    statusUpdatingUserId,
    statusMessage,

    /* DELETE */

    deleteLoading,
    deleteSuccess,
    deleteError,
    deletingUserId,
    deleteMessage,
  } = useSelector(
    (state) =>
      state.users
  );

  /* ======================================================= */
  /* INITIAL FETCH                                           */
  /* ======================================================= */

  useEffect(() => {
    console.log(
      "ALL USERS PAGE -> FETCH USERS"
    );

    dispatch(
      usersFetchRequest()
    );
  }, [
    dispatch,
  ]);

  /* ======================================================= */
  /* DEBUG                                                   */
  /* ======================================================= */

  useEffect(() => {
    console.log(
      "ALL USERS REDUX USERS:",
      users
    );

    if (
      addedUser
    ) {
      console.log(
        "LAST ADDED USER:",
        addedUser
      );
    }

    if (
      error
    ) {
      console.error(
        "ALL USERS ERROR:",
        error
      );
    }
  }, [
    users,
    addedUser,
    error,
  ]);

  /* ======================================================= */
  /* ADD SUCCESS                                             */
  /* ======================================================= */

  useEffect(() => {
    if (
      !addSuccess
    ) {
      return;
    }

    setPage(
      1
    );

    setSearch(
      ""
    );

    console.log(
      "ADD USER SUCCESS"
    );
  }, [
    addSuccess,
  ]);

  /* ======================================================= */
  /* EDIT SUCCESS                                            */
  /* ======================================================= */

  useEffect(() => {
    if (
      !editSuccess
    ) {
      return;
    }

    window.alert(
      editMessage ||
        "User updated successfully"
    );

    dispatch(
      usersEditReset()
    );
  }, [
    editSuccess,
    editMessage,
    dispatch,
  ]);

  /* ======================================================= */
  /* EDIT FETCH ERROR                                        */
  /* ======================================================= */

  useEffect(() => {
    if (
      !editError ||
      editUser ||
      editLoading
    ) {
      return;
    }

    window.alert(
      typeof editError ===
        "string"
        ? editError
        : "Failed to load user details"
    );

    dispatch(
      usersEditReset()
    );
  }, [
    editError,
    editUser,
    editLoading,
    dispatch,
  ]);

  /* ======================================================= */
  /* STATUS SUCCESS / ERROR                                  */
  /* ======================================================= */

  useEffect(() => {
    if (
      statusSuccess
    ) {
      console.log(
        "STATUS UPDATE SUCCESS:",
        statusMessage
      );

      dispatch(
        usersStatusReset()
      );

      return;
    }

    if (
      statusError
    ) {
      window.alert(
        typeof statusError ===
          "string"
          ? statusError
          : "Failed to update user status"
      );

      dispatch(
        usersStatusReset()
      );
    }
  }, [
    statusSuccess,
    statusError,
    statusMessage,
    dispatch,
  ]);

  /* ======================================================= */
  /* DELETE SUCCESS / ERROR                                  */
  /* ======================================================= */

  useEffect(() => {
    if (
      deleteSuccess
    ) {
      console.log(
        "DELETE USER SUCCESS:",
        deleteMessage
      );

      window.alert(
        deleteMessage ||
          "User deleted successfully"
      );

      /*
       * Remove deleted ID from
       * selected checkboxes.
       */

      if (
        deletingUserId
      ) {
        setSelectedRows(
          (
            previous
          ) =>
            previous.filter(
              (
                id
              ) =>
                String(
                  id
                ) !==
                String(
                  deletingUserId
                )
            )
        );
      }

      dispatch(
        usersDeleteReset()
      );

      return;
    }

    if (
      deleteError
    ) {
      window.alert(
        typeof deleteError ===
          "string"
          ? deleteError
          : "Failed to delete user"
      );

      dispatch(
        usersDeleteReset()
      );
    }
  }, [
    deleteSuccess,
    deleteError,
    deleteMessage,
    deletingUserId,
    dispatch,
  ]);

  /* ======================================================= */
  /* NORMALIZE USERS                                         */
  /* ======================================================= */

  const normalizedUsers =
    useMemo(() => {
      if (
        !Array.isArray(
          users
        )
      ) {
        return [];
      }

      return users.map(
        (
          user,
          index
        ) =>
          normalizeUser(
            user,
            index
          )
      );
    }, [
      users,
    ]);

  /* ======================================================= */
  /* DEBUG NORMALIZED                                        */
  /* ======================================================= */

  useEffect(() => {
    console.log(
      "NORMALIZED USERS FOR TABLE:",
      normalizedUsers
    );
  }, [
    normalizedUsers,
  ]);

  /* ======================================================= */
  /* SEARCH                                                  */
  /* ======================================================= */

  const filteredUsers =
    useMemo(() => {
      const searchValue =
        search
          .trim()
          .toLowerCase();

      if (
        !searchValue
      ) {
        return normalizedUsers;
      }

      return normalizedUsers.filter(
        (
          user
        ) =>
          String(
            user.name
          )
            .toLowerCase()
            .includes(
              searchValue
            ) ||

          String(
            user.id
          )
            .toLowerCase()
            .includes(
              searchValue
            ) ||

          String(
            user.phone
          )
            .toLowerCase()
            .includes(
              searchValue
            ) ||

          String(
            user.email
          )
            .toLowerCase()
            .includes(
              searchValue
            ) ||

          String(
            user.location
          )
            .toLowerCase()
            .includes(
              searchValue
            )
      );
    }, [
      normalizedUsers,
      search,
    ]);

  /* ======================================================= */
  /* PAGINATION                                              */
  /* ======================================================= */

  const totalItems =
    filteredUsers.length;

  const paginatedUsers =
    useMemo(() => {
      const start =
        (
          page -
          1
        ) *
        pageSize;

      return filteredUsers.slice(
        start,
        start +
          pageSize
      );
    }, [
      filteredUsers,
      page,
      pageSize,
    ]);

  /* ======================================================= */
  /* PAGE CORRECTION AFTER DELETE                            */
  /* ======================================================= */

  useEffect(() => {
    const totalPages =
      Math.max(
        1,
        Math.ceil(
          totalItems /
            pageSize
        )
      );

    if (
      page >
      totalPages
    ) {
      setPage(
        totalPages
      );
    }
  }, [
    totalItems,
    page,
    pageSize,
  ]);

  /* ======================================================= */
  /* SEARCH PAGE RESET                                       */
  /* ======================================================= */

  useEffect(() => {
    setPage(
      1
    );
  }, [
    search,
  ]);

  /* ======================================================= */
  /* REFRESH                                                 */
  /* ======================================================= */

  const handleRefresh =
    () => {
      console.log(
        "REFRESHING USERS..."
      );

      dispatch(
        usersFetchRequest()
      );
    };

  /* ======================================================= */
  /* EDIT CLICK                                              */
  /* ======================================================= */

  const handleEditUser = (
    row
  ) => {
    if (
      !row?.id
    ) {
      console.error(
        "EDIT USER ID NOT FOUND:",
        row
      );

      return;
    }

    console.log(
      "EDIT BUTTON CLICKED USER:",
      row
    );

    console.log(
      "EDIT USER ID SENT:",
      row.id
    );

    dispatch(
      usersEditFetchRequest(
        row.id
      )
    );
  };

  /* ======================================================= */
  /* DELETE CLICK                                            */
  /* ======================================================= */

  const handleDeleteUser = (
    row
  ) => {
    if (
      !row?.id
    ) {
      console.error(
        "DELETE USER ID NOT FOUND:",
        row
      );

      return;
    }

    if (
      deleteLoading
    ) {
      return;
    }

    console.log(
      "DELETE BUTTON CLICKED USER:",
      row
    );

    console.log(
      "DELETE USER ID:",
      row.id
    );

    const confirmed =
      window.confirm(
        `Are you sure you want to delete ${
          row?.name ||
          "this user"
        }?`
      );

    if (
      !confirmed
    ) {
      return;
    }

    dispatch(
      usersDeleteRequest(
        row.id
      )
    );
  };

  /* ======================================================= */
  /* SAVE EDIT                                               */
  /* ======================================================= */

  const handleSaveEditUser = (
    formData
  ) => {
    if (
      !editingUserId
    ) {
      console.error(
        "EDITING USER ID NOT FOUND"
      );

      return;
    }

    console.log(
      "SAVE EDIT USER ID:",
      editingUserId
    );

    console.log(
      "SAVE EDIT FORM DATA:",
      formData
    );

    dispatch(
      usersEditRequest({
        userId:
          editingUserId,

        data:
          formData,
      })
    );
  };

  /* ======================================================= */
  /* CLOSE EDIT                                              */
  /* ======================================================= */

  const handleCloseEditUser =
    () => {
      if (
        editLoading
      ) {
        return;
      }

      dispatch(
        usersEditReset()
      );
    };

  /* ======================================================= */
  /* OPEN ADD USER                                           */
  /* ======================================================= */

  const handleOpenAddUser =
    () => {
      setIsAddUserOpen(
        true
      );
    };

  /* ======================================================= */
  /* CLOSE ADD USER                                          */
  /* ======================================================= */

  const handleCloseAddUser =
    () => {
      setIsAddUserOpen(
        false
      );
    };

  /* ======================================================= */
  /* USER STATUS TOGGLE                                      */
  /* ======================================================= */

  const handleUserStatusToggle = (
    row,
    isActive
  ) => {
    if (
      !row?.id
    ) {
      console.error(
        "STATUS USER ID NOT FOUND:",
        row
      );

      return;
    }

    const nextStatus =
      isActive
        ? "active"
        : "inactive";

    console.log(
      "CLICKED USER ID:",
      row.id
    );

    console.log(
      "NEW STATUS:",
      nextStatus
    );

    dispatch(
      usersStatusRequest({
        userId:
          row.id,

        status:
          nextStatus,
      })
    );
  };

  /* ======================================================= */
  /* TABLE COLUMNS                                           */
  /* ======================================================= */

  const userColumns = [
    {
      key:
        "name",

      label:
        "User Info",

      render: (
        row
      ) => (
        <button
          type="button"
          onClick={() =>
            setActiveUser(
              row
            )
          }
          className="flex items-center gap-3 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
            {row.avatar}
          </span>

          <div>
            <p className="font-medium text-gray-700 hover:underline">
              {row.name}
            </p>

            <p className="text-xs text-gray-400">
              {row.id}
            </p>
          </div>
        </button>
      ),
    },

    {
      key:
        "phone",

      label:
        "Mobile & Email",

      render: (
        row
      ) => (
        <>
          <p className="text-gray-700">
            {row.phone}
          </p>

          <p className="text-xs text-gray-400">
            {row.email}
          </p>
        </>
      ),
    },

    {
      key:
        "location",

      label:
        "Location & Language",

      render: (
        row
      ) => (
        <>
          <p className="text-gray-700">
            {row.location}
          </p>

          <p className="text-xs text-gray-400">
            {row.language}
          </p>
        </>
      ),
    },

    {
      key:
        "registered",

      label:
        "Registration",

      render: (
        row
      ) => (
        <>
          <p className="text-gray-700">
            {
              row.registered
            }
          </p>

          <p className="text-xs text-gray-400">
            Last:{" "}
            {row.lastSeen}
          </p>
        </>
      ),
    },

    {
      key:
        "wallet",

      label:
        "Wallet / Coins",

      render: (
        row
      ) => (
        <>
          <p className="text-gray-700">
            {row.wallet}
          </p>

          <span className="flex items-center gap-1 text-xs text-amber-500">
            <Coins className="h-3 w-3" />

            {row.coins}
          </span>
        </>
      ),
    },

    {
      key:
        "subscription",

      label:
        "Subscription",

      render: (
        row
      ) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${row.subTone}`}
        >
          {
            row.subscription
          }
        </span>
      ),
    },

    /* ===================================================== */
    /* STATUS + TOGGLE                                       */
    /* ===================================================== */

    {
      key:
        "status",

      label:
        "Status",

      render: (
        row
      ) => {
        const isUpdatingThisUser =
          statusLoading &&
          String(
            statusUpdatingUserId
          ) ===
            String(
              row.id
            );

        return (
          <div className="flex flex-col items-start gap-2">
            <StatusBadge
              status={
                row.status
              }
              verified={
                row.verified
              }
            />

            <Button
              defaultOn={
                row.status ===
                "active"
              }
              disabled={
                isUpdatingThisUser
              }
              onChange={(
                isActive
              ) =>
                handleUserStatusToggle(
                  row,
                  isActive
                )
              }
            />
          </div>
        );
      },
    },
  ];

  /* ======================================================= */
  /* UI                                                      */
  /* ======================================================= */

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* ================================================= */}
      {/* BREADCRUMB                                        */}
      {/* ================================================= */}

      <p className="text-xs text-gray-400">
        Dashboard

        <span className="mx-1">
          /
        </span>

        User Management

        <span className="mx-1">
          /
        </span>

        <span className="text-gray-600">
          All Users
        </span>
      </p>

      {/* ================================================= */}
      {/* HEADER                                            */}
      {/* ================================================= */}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            All Users
          </h1>

          <p className="mt-1 max-w-md text-sm text-gray-400">
            Manage all registered users,
            verify accounts, monitor activity,
            and perform administrative actions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* FILTER */}

          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm"
          >
            <Filter className="h-4 w-4" />

            Filter
          </button>

          {/* EXPORT */}

          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm"
          >
            <FileDown className="h-4 w-4" />

            Export
          </button>

          {/* EXCEL */}

          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm"
          >
            <FileSpreadsheet className="h-4 w-4" />

            Excel
          </button>

          {/* REFRESH */}

          <button
            type="button"
            onClick={
              handleRefresh
            }
            disabled={
              loading
            }
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              border
              border-gray-200
              bg-white
              text-gray-500
              shadow-sm
              transition
              hover:bg-gray-50
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <RefreshCw
              className={`h-4 w-4 ${
                loading
                  ? "animate-spin"
                  : ""
              }`}
            />
          </button>

          {/* ADD USER */}

          <button
            type="button"
            onClick={
              handleOpenAddUser
            }
            className="
              flex
              items-center
              gap-2
              rounded-xl
              bg-indigo-600
              px-4
              py-2
              text-sm
              font-medium
              text-white
              shadow-sm
              transition
              hover:bg-indigo-700
            "
          >
            <Plus className="h-4 w-4" />

            Add User
          </button>
        </div>
      </div>

      {/* ================================================= */}
      {/* STAT CARDS                                        */}
      {/* ================================================= */}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map(
          (
            stat
          ) => (
            <StatCard
              key={
                stat.label
              }
              {...stat}
            />
          )
        )}
      </div>

      {/* ================================================= */}
      {/* FILTER BAR                                        */}
      {/* ================================================= */}

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
        {/* SEARCH */}

        <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-gray-200 px-3 py-2">
          <Search className="h-4 w-4 text-gray-400" />

          <input
            type="text"
            value={
              search
            }
            onChange={(
              event
            ) =>
              setSearch(
                event
                  .target
                  .value
              )
            }
            placeholder="Search name, ID, mobile..."
            className="w-full text-sm text-gray-600 outline-none placeholder:text-gray-400"
          />
        </div>

        {/* FILTERS */}

        {filters.map(
          (
            filter
          ) => (
            <FilterSelect
              key={
                filter.label
              }
              {...filter}
            />
          )
        )}

        {/* DATE */}

        <button
          type="button"
          className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm"
        >
          <Calendar className="h-3.5 w-3.5" />

          Jan 01 - Jan 31
        </button>
      </div>

      {/* ================================================= */}
      {/* FETCH ERROR                                       */}
      {/* ================================================= */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {typeof error ===
          "string"
            ? error
            : "Failed to fetch users"}
        </div>
      )}

      {/* ================================================= */}
      {/* LOADING                                           */}
      {/* ================================================= */}

      {loading &&
        normalizedUsers.length ===
          0 && (
          <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center text-sm text-gray-400 shadow-sm">
            Loading users...
          </div>
        )}

      {/* ================================================= */}
      {/* DELETE LOADING                                    */}
      {/* ================================================= */}

      {deleteLoading && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-500">
          Deleting user...
        </div>
      )}

      {/* ================================================= */}
      {/* TABLE                                             */}
      {/* ================================================= */}

      {(!loading ||
        normalizedUsers.length >
          0) && (
        <DataTable
          columns={
            userColumns
          }

          data={
            paginatedUsers
          }

          rowKey="id"

          selectable

          selectedRows={
            selectedRows
          }

          onSelectRows={
            setSelectedRows
          }

          onEditRow={
            handleEditUser
          }

          onDeleteRow={
            handleDeleteUser
          }
        />
      )}

      {/* ================================================= */}
      {/* PAGINATION                                        */}
      {/* ================================================= */}

      <TablePagination
        page={
          page
        }

        pageSize={
          pageSize
        }

        totalItems={
          totalItems
        }

        onPageChange={
          setPage
        }

        onPageSizeChange={(
          size
        ) => {
          setPageSize(
            size
          );

          setPage(
            1
          );
        }}
      />

      {/* ================================================= */}
      {/* USER DETAILS MODAL                                */}
      {/* ================================================= */}

      <UserDetailsModal
        user={
          activeUser
        }

        onClose={() =>
          setActiveUser(
            null
          )
        }
      />

      {/* ================================================= */}
      {/* ADD USER MODAL                                    */}
      {/* ================================================= */}

      <AddUserModel
        isOpen={
          isAddUserOpen
        }

        onClose={
          handleCloseAddUser
        }
      />

      {/* ================================================= */}
      {/* EDIT FETCH LOADING                                */}
      {/* ================================================= */}

      {editFetchLoading && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30">
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-medium text-gray-600 shadow-xl">
            <RefreshCw className="h-4 w-4 animate-spin text-indigo-600" />

            Loading user details...
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* EDIT USER MODAL                                   */}
      {/* ================================================= */}

      <EditUserModel
        isOpen={
          Boolean(
            editUser
          )
        }

        user={
          editUser
        }

        loading={
          editLoading
        }

        error={
          editError
        }

        onSave={
          handleSaveEditUser
        }

        onClose={
          handleCloseEditUser
        }
      />
    </div>
  );
};

export default AllUsers;