import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  ChevronRight,
  SlidersHorizontal,
  RefreshCw,
  Download,
  Plus,
  CheckCircle2,
  Star,
  Flame,
  Target,
  Heart,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";

import TablePagination from "../../components/table/TablePagination";

import {
  interestFetchRequest,
  interestDeleteRequest,
  interestDeleteReset,
  interestStatsRequest,
} from "../../features/Interest/InterestAction";

import InterestAddFrom from "./InterestAddFrom";

import IntrestEditFrom from "./IntrestEditFrom";


// ============================================================
// STATUS STYLES
// ============================================================

const STATUS_STYLES = {
  Active:
    "bg-emerald-50 text-emerald-600",

  Inactive:
    "bg-rose-50 text-rose-500",

  Hidden:
    "bg-gray-100 text-gray-500",

  Draft:
    "bg-amber-50 text-amber-600",
};


// ============================================================
// CHART DATA
// ============================================================

const TREND_TREND_BARS = [
  30,
  42,
  38,
  55,
  62,
  78,
  95,
];


// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  icon: Icon,
  iconBg,
  label,
  value,
  trend,
  note,
  noteTone,
  badge,
  progress,
  progressTone,
  filled,
  children,
}) {
  if (filled) {
    return (
      <div className="flex flex-col justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white shadow-sm shadow-indigo-200">

        <span className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
          {label}
        </span>

        <span className="mt-1 text-xl font-bold">
          {value}
        </span>

        {note && (
          <span className="mt-1 text-xs text-white/80">
            {note}
          </span>
        )}

      </div>
    );
  }


  return (
    <div className="relative flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

      {badge && (
        <span className="absolute right-3 top-3 rounded-md bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
          {badge}
        </span>
      )}


      <div className="flex items-center justify-between">

        {Icon && (
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBg}`}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}


        {trend && (
          <span className="text-xs font-medium text-emerald-600">
            {trend}
          </span>
        )}

      </div>


      <div className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </div>


      <div className="text-xl font-bold text-gray-800">
        {value}
      </div>


      {progress != null && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">

          <div
            className={`h-full rounded-full ${
              progressTone ||
              "bg-indigo-500"
            }`}
            style={{
              width:
                `${progress}%`,
            }}
          />

        </div>
      )}


      {note && (
        <span
          className={`mt-1.5 text-xs font-medium ${
            noteTone ||
            "text-gray-400"
          }`}
        >
          {note}
        </span>
      )}


      {children}

    </div>
  );
}


// ============================================================
// MINI BARS
// ============================================================

function MiniBars({
  color = "bg-indigo-200",
}) {
  const bars = [
    30,
    45,
    38,
    55,
    90,
  ];


  return (
    <div className="mt-2 flex h-6 items-end gap-1">

      {bars.map(
        (
          value,
          index
        ) => (
          <div
            key={index}

            className={`w-full rounded-sm ${
              index ===
              bars.length - 1
                ? "bg-indigo-500"
                : color
            }`}

            style={{
              height:
                `${value}%`,
            }}
          />
        )
      )}

    </div>
  );
}


// ============================================================
// INTEREST CATEGORIES
// ============================================================

const InterestCategories = () => {
  const dispatch =
    useDispatch();


  // ============================================================
  // PAGINATION
  // ============================================================

  const [
    page,
    setPage,
  ] = useState(1);


  const [
    pageSize,
    setPageSize,
  ] = useState(10);


  // ============================================================
  // SELECTED CATEGORY
  // ============================================================

  const [
    selectedId,
    setSelectedId,
  ] = useState(null);


  // ============================================================
  // PHONE PREVIEW SELECTION
  // ============================================================

  const [
    previewSelectedIds,
    setPreviewSelectedIds,
  ] = useState([]);


  // ============================================================
  // STATUS FILTER
  // ============================================================

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("All Status");


  // ============================================================
  // ADD
  // ============================================================

  const [
    isAddOpen,
    setIsAddOpen,
  ] = useState(false);


  // ============================================================
  // EDIT
  // ============================================================

  const [
    isEditOpen,
    setIsEditOpen,
  ] = useState(false);


  const [
    editingInterest,
    setEditingInterest,
  ] = useState(null);


  // ============================================================
  // REDUX
  // ============================================================

  const {
    interestData,
    pagination,
    loading,
    error,

    deleteSuccess,
    deleteMessage,
    deleteError,

    statsData,
    statsLoading,
    statsError,
  } = useSelector(
    (state) =>
      state.interest
  );


  // ============================================================
  // FETCH CATEGORY LIST
  // ============================================================

  useEffect(() => {
    dispatch(
      interestFetchRequest({
        page,
        limit:
          pageSize,
      })
    );
  }, [
    dispatch,
    page,
    pageSize,
  ]);


  // ============================================================
  // FETCH STATS
  // ============================================================

  useEffect(() => {
    dispatch(
      interestStatsRequest()
    );
  }, [
    dispatch,
  ]);


  // ============================================================
  // DELETE SUCCESS
  // ============================================================

  useEffect(() => {
    if (
      !deleteSuccess
    ) {
      return;
    }


    window.alert(
      deleteMessage ||
      "Interest category deleted successfully"
    );


    dispatch(
      interestDeleteReset()
    );


    dispatch(
      interestFetchRequest({
        page,
        limit:
          pageSize,
      })
    );


    dispatch(
      interestStatsRequest()
    );
  }, [
    deleteSuccess,
    deleteMessage,
    dispatch,
    page,
    pageSize,
  ]);


  // ============================================================
  // DELETE ERROR
  // ============================================================

  useEffect(() => {
    if (
      !deleteError
    ) {
      return;
    }


    window.alert(
      deleteError
    );


    dispatch(
      interestDeleteReset()
    );
  }, [
    deleteError,
    dispatch,
  ]);


  // ============================================================
  // API -> TABLE DATA
  // ============================================================

  const categories =
    useMemo(
      () => {
        if (
          !Array.isArray(
            interestData
          )
        ) {
          return [];
        }


        return interestData.map(
          (item) => {
            const categoryId =
              item.id ??
              item._id ??
              item.interest_category_id ??
              item.category_id ??
              item.interest_id ??
              null;


            const publicId =
              item.publicId ??
              item.public_id ??
              item.publicID ??
              null;


            const categoryName =
              item.name ??
              item.category_name ??
              item.interest_name ??
              item.title ??
              "-";


            const rawStatus =
              item.status ??
              (
                item.is_active === true
                  ? "Active"
                  : item.is_active === false
                    ? "Inactive"
                    : "Active"
              );


            const normalizedStatus =
              typeof rawStatus ===
              "string"
                ? rawStatus
                    .charAt(0)
                    .toUpperCase() +
                  rawStatus
                    .slice(1)
                    .toLowerCase()
                : "Active";


            const users =
              item.users ??
              item.user_count ??
              item.total_users ??
              item.users_count ??
              item.usersSelectedCount ??
              0;


            const score =
              item.score ??
              item.recommendationScore ??
              item.recommendation_score ??
              item.rec_score ??
              0;


            const trend =
              item.trend ??
              item.growth ??
              item.percentage ??
              "0%";


            let tags = [];


            if (
              Array.isArray(
                item.tags
              )
            ) {
              tags =
                item.tags.map(
                  (tag) => {
                    if (
                      typeof tag ===
                      "string"
                    ) {
                      return {
                        label:
                          tag.toUpperCase(),

                        tone:
                          "bg-indigo-100 text-indigo-600",
                      };
                    }


                    return {
                      label:
                        tag?.label ??
                        tag?.name ??
                        "TAG",

                      tone:
                        tag?.tone ??
                        "bg-indigo-100 text-indigo-600",
                    };
                  }
                );
            }


            return {
              ...item,

              id:
                categoryId,

              publicId,

              name:
                categoryName,

              users,

              score,

              trend:
                String(
                  trend
                ),

              tags,

              status:
                normalizedStatus,

              icon:
                Heart,

              iconBg:
                "bg-rose-100 text-rose-500",
            };
          }
        );
      },
      [
        interestData,
      ]
    );


  // ============================================================
  // FILTERED TABLE DATA
  // ============================================================

  const filteredCategories =
    useMemo(
      () => {
        if (
          statusFilter ===
          "All Status"
        ) {
          return categories;
        }


        return categories.filter(
          (category) =>
            String(
              category.status ||
              ""
            ).toLowerCase() ===
            statusFilter.toLowerCase()
        );
      },
      [
        categories,
        statusFilter,
      ]
    );


  // ============================================================
  // PHONE PREVIEW DATA FROM TABLE / API
  // ============================================================

  const phoneInterests =
    useMemo(
      () =>
        categories.map(
          (category) => ({
            id:
              category.id,

            label:
              category.name,

            icon:
              category.icon ||
              Heart,

            selected:
              previewSelectedIds.includes(
                String(
                  category.id
                )
              ),
          })
        ),
      [
        categories,
        previewSelectedIds,
      ]
    );


  // ============================================================
  // PHONE PREVIEW SELECT / UNSELECT
  // ============================================================

  const handlePreviewSelect = (
    id
  ) => {
    const normalizedId =
      String(id);


    setPreviewSelectedIds(
      (current) => {
        if (
          current.includes(
            normalizedId
          )
        ) {
          return current.filter(
            (itemId) =>
              itemId !==
              normalizedId
          );
        }


        return [
          ...current,
          normalizedId,
        ];
      }
    );
  };


  // ============================================================
  // SELECT FIRST ROW
  // ============================================================

  useEffect(() => {
    if (
      categories.length > 0 &&
      !selectedId
    ) {
      setSelectedId(
        categories[0].id
      );
    }
  }, [
    categories,
    selectedId,
  ]);


  // ============================================================
  // SELECTED CATEGORY
  // ============================================================

  const selected =
    categories.find(
      (category) =>
        String(category.id) ===
        String(selectedId)
    ) ||
    categories[0] ||
    null;


  // ============================================================
  // PAGINATION TOTAL
  // ============================================================

  const totalItems =
    pagination?.total ??
    pagination?.totalItems ??
    pagination?.total_count ??
    pagination?.count ??
    categories.length;


  // ============================================================
  // STATS HELPERS
  // ============================================================

  const stats =
    statsData || {};


  const getStatValue = (
    keys,
    fallback = 0
  ) => {
    for (
      const key of keys
    ) {
      if (
        stats?.[key] !== undefined &&
        stats?.[key] !== null
      ) {
        return stats[key];
      }
    }


    return fallback;
  };


  const toProgressNumber = (
    value
  ) => {
    const number =
      Number(
        String(
          value ?? 0
        ).replace(
          "%",
          ""
        )
      );


    if (
      Number.isNaN(number)
    ) {
      return 0;
    }


    return Math.min(
      100,
      Math.max(
        0,
        number
      )
    );
  };


  const addPercent = (
    value
  ) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "";
    }


    return String(
      value
    ).includes("%")
      ? String(value)
      : `${value}%`;
  };


  // ============================================================
  // STATS VALUES
  // ============================================================

  const totalInterestsStat =
    getStatValue(
      [
        "totalInterests",
        "total_interests",
        "totalInterest",
        "total_interest",
        "totalCategories",
        "total_categories",
      ],
      0
    );


  const totalInterestsGrowth =
    getStatValue(
      [
        "totalInterestsGrowth",
        "total_interests_growth",
        "interestGrowth",
        "interest_growth",
        "growth",
      ],
      null
    );


  const activeStatusStat =
    getStatValue(
      [
        "activeStatus",
        "active_status",
        "activeCount",
        "active_count",
        "activeInterests",
        "active_interests",
      ],
      0
    );


  const activePercentageRaw =
    getStatValue(
      [
        "activePercentage",
        "active_percentage",
        "activePercent",
        "active_percent",
      ],
      0
    );


  const activePercentage =
    toProgressNumber(
      activePercentageRaw
    );


  const featuredStat =
    getStatValue(
      [
        "featured",
        "featuredCount",
        "featured_count",
        "featuredInterests",
        "featured_interests",
      ],
      0
    );


  const trendingStat =
    getStatValue(
      [
        "trending",
        "trendingCount",
        "trending_count",
        "trendingInterests",
        "trending_interests",
      ],
      0
    );


  const trendingGrowth =
    getStatValue(
      [
        "trendingGrowth",
        "trending_growth",
        "weekOnWeek",
        "week_on_week",
        "weeklyGrowth",
        "weekly_growth",
      ],
      null
    );


  const totalUsersSelected =
    getStatValue(
      [
        "totalUsersSelected",
        "total_users_selected",
        "usersSelected",
        "users_selected",
        "selectedUsers",
        "selected_users",
      ],
      0
    );


  const totalAssignedRjs =
    getStatValue(
      [
        "totalAssignedRjs",
        "totalAssignedRJs",
        "total_assigned_rjs",
        "assignedRjs",
        "assignedRJs",
        "assigned_rjs",
        "rjCount",
        "rj_count",
      ],
      0
    );


  const mostPopularRaw =
    getStatValue(
      [
        "mostPopular",
        "most_popular",
        "mostPopularInterest",
        "most_popular_interest",
        "popularInterest",
        "popular_interest",
      ],
      null
    );


  const mostPopularName =
    typeof mostPopularRaw ===
      "object" &&
    mostPopularRaw !== null
      ? mostPopularRaw?.name ??
        mostPopularRaw?.categoryName ??
        mostPopularRaw?.category_name ??
        mostPopularRaw?.title ??
        "-"
      : mostPopularRaw || "-";


  const mostPopularPercentage =
    typeof mostPopularRaw ===
      "object" &&
    mostPopularRaw !== null
      ? mostPopularRaw?.percentage ??
        mostPopularRaw?.percent ??
        mostPopularRaw?.trafficPercentage ??
        mostPopularRaw?.traffic_percentage ??
        null
      : getStatValue(
          [
            "mostPopularPercentage",
            "most_popular_percentage",
            "popularPercentage",
            "popular_percentage",
          ],
          null
        );


  const avgEngagementRaw =
    getStatValue(
      [
        "avgEngagement",
        "avg_engagement",
        "averageEngagement",
        "average_engagement",
        "engagementPercentage",
        "engagement_percentage",
      ],
      0
    );


  const avgEngagement =
    toProgressNumber(
      avgEngagementRaw
    );


  // ============================================================
  // REFRESH
  // ============================================================

  const handleRefresh = () => {
    dispatch(
      interestFetchRequest({
        page,
        limit:
          pageSize,
      })
    );


    dispatch(
      interestStatsRequest()
    );
  };


  // ============================================================
  // EDIT
  // ============================================================

  const handleEditCategory = (
    row
  ) => {
    if (
      !row?.publicId
    ) {
      window.alert(
        "Public ID is missing for this category."
      );

      return;
    }


    setSelectedId(
      row.id
    );


    setEditingInterest(
      row
    );


    setIsEditOpen(
      true
    );
  };


  const handleCloseEdit = () => {
    setIsEditOpen(
      false
    );

    setEditingInterest(
      null
    );
  };


  const handleEditUpdated = () => {
    dispatch(
      interestFetchRequest({
        page,
        limit:
          pageSize,
      })
    );


    dispatch(
      interestStatsRequest()
    );
  };


  // ============================================================
  // DELETE
  // ============================================================

  const handleDeleteCategory = (
    row
  ) => {
    const publicId =
      row?.publicId;


    if (!publicId) {
      window.alert(
        "Interest category publicId is missing."
      );

      return;
    }


    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${row.name}"?`
      );


    if (!confirmed) {
      return;
    }


    dispatch(
      interestDeleteRequest(
        publicId
      )
    );
  };


  // ============================================================
  // TABLE COLUMNS
  // ============================================================

  const columns = [
    {
      key: "name",

      label:
        "Category",

      width:
        "200px",

      render:
        (row) => {
          const Icon =
            row.icon ||
            Heart;


          return (
            <button
              type="button"

              onClick={() =>
                setSelectedId(
                  row.id
                )
              }

              className="flex items-center gap-3 text-left"
            >

              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  row.iconBg ||
                  "bg-rose-100 text-rose-500"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>


              <div>

                <div className="text-sm font-semibold text-gray-800">
                  {row.name}
                </div>


                <div className="text-xs text-gray-400">
                  {row.displayCode || "-"}
                </div>

              </div>

            </button>
          );
        },
    },


    {
      key: "id",

      label:
        "ID",

      width:
        "70px",

      render:
        (row) => (
          <span className="text-sm font-medium text-gray-700">
            {row.id ?? "-"}
          </span>
        ),
    },


    {
      key:
        "description",

      label:
        "Description",

      width:
        "180px",

      render:
        (row) => (
          <div
            className="max-w-[180px] truncate text-sm text-gray-600"

            title={
              row.description ||
              ""
            }
          >
            {
              row.description ||
              "-"
            }
          </div>
        ),
    },


    {
      key:
        "publicId",

      label:
        "Public ID",

      width:
        "300px",

      render:
        (row) => (
          <div
            className="max-w-[300px] truncate font-mono text-xs text-gray-600"

            title={
              row.publicId ||
              ""
            }
          >
            {
              row.publicId ||
              "-"
            }
          </div>
        ),
    },


    {
      key:
        "status",

      label:
        "Status",

      width:
        "110px",

      render:
        (row) => (
          <span
            className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
              STATUS_STYLES[
                row.status
              ] ||
              "bg-gray-100 text-gray-500"
            }`}
          >
            {
              row.status ||
              "Active"
            }
          </span>
        ),
    },
  ];


  // ============================================================
  // UI
  // ============================================================

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-6">

        <div className="mx-auto max-w-[1400px]">


          {/* HEADER */}

          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">

            <div>

              <div className="flex items-center gap-1.5 text-sm text-gray-400">

                <span>
                  Dashboard
                </span>

                <ChevronRight className="h-3.5 w-3.5" />

                <span>
                  Categories
                </span>

                <ChevronRight className="h-3.5 w-3.5" />

                <span className="font-medium text-indigo-600">
                  Interest Categories
                </span>

              </div>


              <h1 className="mt-1 text-xl font-semibold text-gray-900">
                Interest Categories
              </h1>


              <p className="mt-1 max-w-xl text-sm text-gray-500">
                Manage user interests used for onboarding,
                profile personalization, RJ recommendations,
                and content discovery.
              </p>

            </div>


            <div className="flex items-center gap-2">

              <button data-unwired
                type="button"

                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50"
              >
                <SlidersHorizontal className="h-4 w-4" />

                Advanced Filters
              </button>


              <button
                type="button"

                onClick={
                  handleRefresh
                }

                disabled={
                  loading ||
                  statsLoading
                }

                className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-500 shadow-sm hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    loading ||
                    statsLoading
                      ? "animate-spin"
                      : ""
                  }`}
                />
              </button>


              <button data-unwired
                type="button"

                className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-500 shadow-sm hover:bg-gray-50"
              >
                <Download className="h-4 w-4" />
              </button>


              <button data-manage
                type="button"

                onClick={() =>
                  setIsAddOpen(
                    true
                  )
                }

                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-200 hover:from-indigo-500 hover:to-violet-500"
              >
                <Plus className="h-4 w-4" />

                ADD Category
              </button>

            </div>

          </div>


          {/* STATS ERROR */}

          {statsError && (
            <div className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-500">
              {statsError}
            </div>
          )}


          {/* CARD ROW 1 */}

          <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">


            {/* TOTAL INTERESTS */}

            <div className="rounded-2xl bg-violet-50 p-4 shadow-sm">

              <div className="flex items-center justify-between">

                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">

                  <Target className="h-4 w-4" />

                </span>


                {totalInterestsGrowth !==
                  null && (

                  <span className="text-xs font-medium text-emerald-600">

                    {
                      addPercent(
                        totalInterestsGrowth
                      )
                    }{" "}
                    ↗

                  </span>

                )}

              </div>


              <div className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                Total Interests
              </div>


              <div className="text-xl font-bold text-gray-800">

                {
                  statsLoading
                    ? "..."
                    : totalInterestsStat
                }

              </div>


              <MiniBars
                color="bg-violet-200"
              />

            </div>


            {/* ACTIVE */}

            <StatCard
              icon={
                CheckCircle2
              }

              iconBg="bg-emerald-100 text-emerald-600"

              label="Active Status"

              value={
                statsLoading
                  ? "..."
                  : activeStatusStat
              }

              note={
                statsLoading
                  ? ""
                  : `${addPercent(
                      activePercentageRaw
                    )} Active`
              }

              noteTone="text-emerald-600"

              progress={
                activePercentage
              }

              progressTone="bg-emerald-500"
            />


            {/* FEATURED */}

            <StatCard
              icon={
                Star
              }

              iconBg="bg-amber-100 text-amber-500"

              label="Featured"

              value={
                statsLoading
                  ? "..."
                  : featuredStat
              }

              note="Promoted on Onboarding"
            />


            {/* TRENDING */}

            <StatCard
              icon={
                Flame
              }

              iconBg="bg-rose-100 text-rose-500"

              label="Trending"

              value={
                statsLoading
                  ? "..."
                  : trendingStat
              }

              badge="HOT"

              note={
                trendingGrowth !==
                null
                  ? `${addPercent(
                      trendingGrowth
                    )} week-on-week`
                  : ""
              }

              noteTone="text-emerald-600"
            />

          </div>


          {/* CARD ROW 2 */}

          <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">


            {/* TOTAL USERS */}

            <StatCard
              label="Total Users Selected"

              value={
                statsLoading
                  ? "..."
                  : totalUsersSelected
              }
            >
              <MiniBars />
            </StatCard>


            {/* ASSIGNED RJS */}

            <StatCard
              label="Total Assigned RJs"

              value={
                statsLoading
                  ? "..."
                  : totalAssignedRjs
              }

              note="Across all categories"
            />


            {/* MOST POPULAR */}

            <StatCard
              filled

              label="Most Popular"

              value={
                statsLoading
                  ? "..."
                  : mostPopularName
              }

              note={
                mostPopularPercentage !==
                null
                  ? `${addPercent(
                      mostPopularPercentage
                    )} of total traffic`
                  : ""
              }
            />


            {/* ENGAGEMENT */}

            <StatCard
              label="Avg Engagement"

              value={
                statsLoading
                  ? "..."
                  : addPercent(
                      avgEngagementRaw
                    )
              }

              progress={
                avgEngagement
              }
            />

          </div>


          {/* FILTERS */}

          <div className="mb-4 grid grid-cols-2 gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-5">

            {/* STATUS */}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-400">
                Status
              </label>

              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(
                    event.target.value
                  );

                  setPage(1);
                }}
                className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="All Status">
                  All Status
                </option>

                <option value="Active">
                  Active
                </option>

                <option value="Inactive">
                  Inactive
                </option>
              </select>
            </div>


            {/* TYPE */}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-400">
                Type
              </label>

              <select className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                <option>
                  Interest Ty...
                </option>
              </select>
            </div>


            {/* VISIBILITY */}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-400">
                Visibility
              </label>

              <select className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                <option>
                  Public
                </option>
              </select>
            </div>


            {/* LANGUAGE */}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-400">
                Language
              </label>

              <select className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                <option>
                  English
                </option>
              </select>
            </div>


            <div className="flex items-end">
              <button data-unwired
                type="button"
                className="w-full rounded-lg bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-200"
              >
                Apply
              </button>
            </div>

          </div>


          {/* TABLE + RIGHT */}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">


            {/* LEFT */}

            <div className="min-w-0">


              {/* TABLE */}

              <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

                <div className="w-full overflow-x-auto overflow-y-hidden">

                  <div className="min-w-[1100px]">

                    {
                      loading &&
                      categories.length ===
                        0 ? (

                        <div className="flex min-h-[200px] items-center justify-center">

                          <RefreshCw className="h-6 w-6 animate-spin text-indigo-600" />

                        </div>

                      ) : error ? (

                        <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">

                          <p className="text-sm text-rose-500">
                            {error}
                          </p>


                          <button
                            type="button"

                            onClick={
                              handleRefresh
                            }

                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                          >
                            Try Again
                          </button>

                        </div>

                      ) : (

                        <DataTable
                          columns={
                            columns
                          }

                          data={
                            filteredCategories
                          }

                          rowKey="id"

                          emptyMessage={
                            statusFilter ===
                            "All Status"
                              ? "No categories found"
                              : `No ${statusFilter.toLowerCase()} categories found`
                          }

                          onEditRow={
                            handleEditCategory
                          }

                          onDeleteRow={
                            handleDeleteCategory
                          }
                        />

                      )
                    }

                  </div>

                </div>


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

                  className="mt-1"
                />

              </div>


              {/* CHARTS */}

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">


                {/* TREND */}

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

                  <div className="mb-3 flex items-center justify-between">

                    <h3 className="text-sm font-semibold text-gray-800">
                      Interest Selection Trend
                    </h3>


                    <span className="text-xs text-gray-400">
                      Last 30 Days
                    </span>

                  </div>


                  <div className="flex h-24 items-end gap-2">

                    {TREND_TREND_BARS.map(
                      (
                        value,
                        index
                      ) => (

                        <div
                          key={
                            index
                          }

                          className={`flex-1 rounded-t-md ${
                            index ===
                            TREND_TREND_BARS.length -
                              1
                              ? "bg-indigo-600"
                              : "bg-indigo-200"
                          }`}

                          style={{
                            height:
                              `${value}%`,
                          }}
                        />

                      )
                    )}

                  </div>

                </div>


                {/* ACCURACY */}

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

                  <div className="mb-3 flex items-center justify-between">

                    <h3 className="text-sm font-semibold text-gray-800">
                      Recommendation Accuracy
                    </h3>


                    <span className="text-xs font-semibold text-indigo-600">
                      94.2% AI Accuracy
                    </span>

                  </div>


                  <div className="mb-1 flex items-center justify-between text-xs text-gray-400">

                    <span>
                      Successful Matches
                    </span>

                    <span className="text-sm font-bold text-gray-800">
                      1.02M
                    </span>

                  </div>


                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">

                    <div className="h-full w-[94%] rounded-full bg-indigo-500" />

                  </div>


                  <div className="mt-4 grid grid-cols-2 gap-2">

                    <div className="rounded-lg bg-gray-50 p-2.5">

                      <div className="text-[10px] uppercase tracking-wide text-gray-400">
                        Engine Load
                      </div>

                      <div className="text-sm font-bold text-emerald-600">
                        Low (12%)
                      </div>

                    </div>


                    <div className="rounded-lg bg-gray-50 p-2.5">

                      <div className="text-[10px] uppercase tracking-wide text-gray-400">
                        Latency
                      </div>

                      <div className="text-sm font-bold text-gray-800">
                        42ms
                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>


            {/* RIGHT PANEL */}

            <div className="flex min-w-0 flex-col gap-4">


              {/* SELECTED CATEGORY */}

              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                <div className="relative h-32 w-full bg-gradient-to-br from-rose-200 to-orange-100">

                  <div className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow">

                    <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />

                  </div>


                  <span className="absolute bottom-3 left-3 text-sm font-semibold text-white drop-shadow">

                    {
                      selected?.name ||
                      "Select Category"
                    }

                  </span>

                </div>


                <div className="p-4">


                  <div className="grid grid-cols-2 gap-2">

                    <div className="rounded-lg bg-gray-50 p-2.5">

                      <div className="text-[10px] uppercase tracking-wide text-gray-400">
                        Rec Score
                      </div>


                      <div className="text-sm font-bold text-gray-800">

                        {
                          selected?.score ??
                          0
                        }
                        %

                      </div>

                    </div>


                    <div className="rounded-lg bg-gray-50 p-2.5">

                      <div className="text-[10px] uppercase tracking-wide text-gray-400">
                        Popularity
                      </div>


                      <div className="text-sm font-bold text-emerald-600">

                        {
                          selected?.popularity
                            ? String(
                                selected.popularity
                              ).toUpperCase()
                            : "HIGH"
                        }

                      </div>

                    </div>

                  </div>


                  <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Description
                  </h4>


                  <p className="mt-1 break-words text-sm text-gray-600">

                    {
                      selected?.description ||
                      "No description available for this category."
                    }

                  </p>


                  <div className="mt-4 flex items-center justify-between text-sm">

                    <span className="text-gray-400">
                      Assigned RJs
                    </span>


                    <span className="font-semibold text-gray-800">

                      {
                        selected?.assignedRjCount ??
                        selected?.assigned_rjs ??
                        selected?.rj_count ??
                        0
                      }{" "}
                      Professionals

                    </span>

                  </div>


                  <div className="mt-3">

                    <span className="text-sm text-gray-400">
                      Languages
                    </span>


                    <div className="mt-1.5 flex flex-wrap gap-1.5">

                      {
                        Array.isArray(
                          selected?.languages
                        ) &&
                        selected.languages.length >
                          0
                          ? selected.languages.map(
                              (
                                language,
                                index
                              ) => (

                                <span
                                  key={`${String(
                                    language
                                  )}-${index}`}

                                  className="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-600"
                                >

                                  {
                                    typeof language ===
                                    "string"
                                      ? language
                                      : language?.code ??
                                        language?.name ??
                                        "-"
                                  }

                                </span>

                              )
                            )
                          : (

                            <span className="text-xs text-gray-400">
                              No languages
                            </span>

                          )
                      }

                    </div>

                  </div>


                  <button data-manage
                    type="button"

                    onClick={() => {

                      if (
                        selected
                      ) {
                        handleEditCategory(
                          selected
                        );
                      }

                    }}

                    className="mt-4 w-full rounded-xl border border-indigo-200 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                  >
                    Edit Category Data
                  </button>

                </div>

              </div>


              {/* PHONE PREVIEW */}

              <div className="overflow-hidden rounded-[24px] border-[6px] border-gray-900 bg-gray-900 shadow-lg">

                <div className="rounded-[18px] bg-white p-4">

                  <h3 className="text-center text-sm font-bold text-gray-800">
                    What interests you?
                  </h3>


                  <p className="mb-3 text-center text-[11px] text-gray-400">
                    Select at least 3 categories
                  </p>


                  {phoneInterests.length >
                  0 ? (

                    <div className="grid grid-cols-2 gap-2">

                      {phoneInterests.map(
                        (item) => {
                          const Icon =
                            item.icon;


                          return (
                            <button
                              key={
                                item.id
                              }

                              type="button"

                              onClick={() =>
                                handlePreviewSelect(
                                  item.id
                                )
                              }

                              className={`relative flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border p-3 transition-all ${
                                item.selected
                                  ? "border-indigo-500 bg-indigo-50"
                                  : "border-gray-200 bg-white hover:border-gray-300"
                              }`}
                            >

                              {item.selected && (

                                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-white">

                                  <CheckCircle2 className="h-3 w-3" />

                                </span>

                              )}


                              <Icon
                                className={`h-5 w-5 ${
                                  item.selected
                                    ? "text-indigo-600"
                                    : "text-gray-400"
                                }`}
                              />


                              <span
                                className={`max-w-full truncate text-xs font-medium ${
                                  item.selected
                                    ? "text-indigo-700"
                                    : "text-gray-500"
                                }`}

                                title={
                                  item.label
                                }
                              >
                                {
                                  item.label
                                }
                              </span>

                            </button>
                          );
                        }
                      )}

                    </div>

                  ) : (

                    <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50">

                      <div className="px-4 text-center">

                        <Heart className="mx-auto mb-2 h-6 w-6 text-gray-300" />


                        <p className="text-xs font-medium text-gray-500">
                          No interest categories
                        </p>


                        <p className="mt-1 text-[10px] text-gray-400">
                          Add a category to see it here
                        </p>

                      </div>

                    </div>

                  )}


                  <button
                    type="button"

                    disabled={
                      previewSelectedIds.length <
                      3
                    }

                    className={`mt-4 w-full rounded-xl py-2.5 text-sm font-semibold text-white transition ${
                      previewSelectedIds.length >=
                      3
                        ? "bg-indigo-600 hover:bg-indigo-500"
                        : "cursor-not-allowed bg-indigo-300"
                    }`}
                  >
                    Continue ({
                      previewSelectedIds.length
                    } selected)
                  </button>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ADD FORM */}

      <InterestAddFrom
        isOpen={
          isAddOpen
        }

        onClose={() =>
          setIsAddOpen(
            false
          )
        }
      />


      {/* EDIT FORM */}

      <IntrestEditFrom
        isOpen={
          isEditOpen
        }

        interest={
          editingInterest
        }

        onClose={
          handleCloseEdit
        }

        onUpdated={
          handleEditUpdated
        }
      />

    </>
  );
};


export default InterestCategories;