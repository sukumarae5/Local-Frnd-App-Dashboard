import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Crown,
  FileBarChart2,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

import PlanDetailsModal from "./PlanDetailsModal";
import AddPlan from "./AddPlan";
import EditPlan from "./EditPlan";

import {
  plansFetchRequest,
  plansAddRequest,
  plansAddReset,
  plansEditRequest,
  plansEditReset,
  plansDeleteRequest,
  plansDeleteReset,
  plansDashboardRequest,
} from "../../features/Plans/PlansAction";

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  note,
  noteTone,
  icon: Icon,
  iconBg,
  iconColor,
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-sm text-gray-400">
          {label}
        </p>

        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}
        >
          <Icon
            className={`h-[18px] w-[18px] ${iconColor}`}
          />
        </div>
      </div>

      <p className="mt-2 text-lg font-bold text-gray-800">
        {value}
      </p>

      <p
        className={`mt-1 text-xs font-medium ${noteTone}`}
      >
        {note}
      </p>
    </div>
  );
}

/* =========================================================
   PLATFORM HEALTH
========================================================= */

function PlatformHealthCard({
  status,
  conversionRate,
  loading,
}) {
  return (
    <div className="rounded-2xl bg-indigo-600 p-4 text-white shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-sm text-indigo-100">
          Platform Health
        </p>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
          <ShieldCheck className="h-[18px] w-[18px]" />
        </div>
      </div>

      <p className="mt-2 text-lg font-bold">
        {loading
          ? "..."
          : status || "Stable"}
      </p>

      <p className="mt-1 text-xs text-indigo-100">
        {loading
          ? ""
          : `${conversionRate ?? 0}% conversion rate`}
      </p>
    </div>
  );
}

/* =========================================================
   FILTER
========================================================= */

function FilterSelect({
  value,
}) {
  return (
    <button data-unwired
      type="button"
      className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 shadow-sm"
    >
      {value}

      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
  );
}

/* =========================================================
   RANGE
========================================================= */

function RangeField({
  label,
  min,
  max,
  defaultValue,
  minLabel,
  maxLabel,
}) {
  return (
    <div>
      <p className="mb-1 text-xs text-gray-500">
        {label}
      </p>

      <input
        type="range"
        min={min}
        max={max}
        defaultValue={defaultValue}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-indigo-600"
      />

      <div className="mt-1 flex justify-between text-[10px] text-gray-400">
        <span>{minLabel}</span>

        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

/* =========================================================
   TABLE COLUMNS
========================================================= */

const planColumns = [
  {
    key: "name",
    label: "Plan",

    render: (row) => (
      <div className="flex items-center gap-3">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            row.iconBg ||
            "bg-indigo-100"
          }`}
        >
          <ClipboardList
            className={`h-[18px] w-[18px] ${
              row.iconColor ||
              "text-indigo-600"
            }`}
          />
        </span>

        <div>
          <p className="font-semibold text-gray-700">
            {row.name}
          </p>

          <p className="text-xs text-gray-400">
            ID: {row.id}
          </p>
        </div>
      </div>
    ),
  },

  {
    key: "type",
    label: "Type",

    render: (row) => {
      const TypeIcon =
        row.typeIcon;

      return (
        <span
          className={`flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
            row.typeTone ||
            "bg-gray-100 text-gray-500"
          }`}
        >
          {TypeIcon && (
            <TypeIcon className="h-3 w-3" />
          )}

          {row.type}
        </span>
      );
    },
  },

  {
    key: "price",
    label: "Price (₹)",

    render: (row) => (
      <span className="font-medium text-gray-700">
        {row.price}
      </span>
    ),
  },

  {
    key: "coins",
    label: "Coins / Bonus",

    render: (row) => (
      <div>
        <p className="font-medium text-gray-700">
          {row.coins}
        </p>

        <p className="text-xs text-emerald-600">
          {row.bonus}
        </p>
      </div>
    ),
  },

  {
    key: "validity",
    label: "Validity",

    render: (row) => (
      <span className="text-gray-600">
        {row.validity}
      </span>
    ),
  },

  {
    key: "revenue",
    label: "Revenue",

    render: (row) => (
      <span className="font-semibold text-gray-800">
        {row.revenue}
      </span>
    ),
  },

  {
    key: "status",
    label: "Status",

    render: (row) => (
      <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
        <span
          className={`h-2 w-2 rounded-full ${
            row.statusDot ||
            "bg-gray-300"
          }`}
        />

        {row.status}
      </span>
    ),
  },
];

/* =========================================================
   PLANS PAGE
========================================================= */

const Plans = () => {
  const dispatch =
    useDispatch();

  /* =======================================================
     REDUX
  ======================================================= */

  const {
    plans: apiPlans = [],
    loading = false,
    error = null,

    dashboard = {},
    dashboardLoading = false,
    dashboardError = null,

    addLoading = false,
    addSuccess = false,
    addMessage = "",
    addError = null,

    editLoading = false,
    editSuccess = false,
    editMessage = "",
    editError = null,

    deleteLoading = false,
    deleteSuccess = false,
    deleteMessage = "",
    deleteError = null,
  } = useSelector(
    (state) =>
      state.plans || {}
  );

  /* =======================================================
     LOCAL STATE
  ======================================================= */

  const [
    plans,
    setPlans,
  ] = useState([]);

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    pageSize,
    setPageSize,
  ] = useState(10);

  const [
    selectedRows,
    setSelectedRows,
  ] = useState([]);

  const [
    selectedPlan,
    setSelectedPlan,
  ] = useState(null);

  const [
    addPlanOpen,
    setAddPlanOpen,
  ] = useState(false);

  const [
    editPlanOpen,
    setEditPlanOpen,
  ] = useState(false);

  const [
    editingPlan,
    setEditingPlan,
  ] = useState(null);

  /* =======================================================
     FETCH TABLE + DASHBOARD
  ======================================================= */

  useEffect(() => {
    dispatch(
      plansFetchRequest()
    );

    dispatch(
      plansDashboardRequest()
    );
  }, [dispatch]);

  /* =======================================================
     ADD SUCCESS
  ======================================================= */

  useEffect(() => {
    if (!addSuccess) {
      return;
    }

    setAddPlanOpen(false);

    window.alert(
      addMessage ||
        "Plan added successfully"
    );

    dispatch(
      plansFetchRequest()
    );

    dispatch(
      plansDashboardRequest()
    );

    dispatch(
      plansAddReset()
    );
  }, [
    addSuccess,
    addMessage,
    dispatch,
  ]);

  /* =======================================================
     EDIT SUCCESS
  ======================================================= */

  useEffect(() => {
    if (!editSuccess) {
      return;
    }

    setEditPlanOpen(false);

    setEditingPlan(null);

    window.alert(
      editMessage ||
        "Plan updated successfully"
    );

    dispatch(
      plansFetchRequest()
    );

    dispatch(
      plansDashboardRequest()
    );

    dispatch(
      plansEditReset()
    );
  }, [
    editSuccess,
    editMessage,
    dispatch,
  ]);

  /* =======================================================
     DELETE SUCCESS
  ======================================================= */

  useEffect(() => {
    if (!deleteSuccess) {
      return;
    }

    window.alert(
      deleteMessage ||
        "Plan deleted successfully"
    );

    setSelectedRows([]);

    dispatch(
      plansFetchRequest()
    );

    dispatch(
      plansDashboardRequest()
    );

    dispatch(
      plansDeleteReset()
    );
  }, [
    deleteSuccess,
    deleteMessage,
    dispatch,
  ]);

  /* =======================================================
     DELETE ERROR
  ======================================================= */

  useEffect(() => {
    if (!deleteError) {
      return;
    }

    window.alert(
      deleteError
    );

    dispatch(
      plansDeleteReset()
    );
  }, [
    deleteError,
    dispatch,
  ]);

  /* =======================================================
     TABLE API DATA
  ======================================================= */

  useEffect(() => {
    if (
      !Array.isArray(
        apiPlans
      )
    ) {
      setPlans([]);

      return;
    }

    const formattedPlans =
      apiPlans.map(
        (
          plan,
          index
        ) => {
          const id =
            plan.id ??
            plan.plan_id ??
            plan.planId ??
            plan._id ??
            `PLAN-${index + 1}`;

          const publicId =
            plan.publicId ??
            plan.public_id ??
            null;

          const name =
            plan.displayName ??
            plan.name ??
            plan.plan_name ??
            plan.planName ??
            plan.title ??
            "";

          const type =
            plan.planType ??
            plan.type ??
            plan.plan_type ??
            "";

          const price =
            plan.originalPrice ??
            plan.price ??
            plan.plan_price ??
            plan.amount ??
            "";

          const coins =
            plan.baseCoins ??
            plan.coins ??
            plan.base_coins ??
            plan.coin ??
            "";

          const bonusCoins =
            plan.bonusCoins ??
            plan.bonus_coins ??
            plan.bonus ??
            "";

          const validityValue =
            plan.validityDays ??
            plan.validity ??
            plan.validity_days ??
            plan.duration ??
            "";

          const revenue =
            plan.revenue ??
            plan.total_revenue ??
            plan.totalRevenue ??
            "";

          let status =
            plan.status ??
            "";

          if (
            !status &&
            typeof plan.is_active ===
              "boolean"
          ) {
            status =
              plan.is_active
                ? "Active"
                : "Inactive";
          }

          if (
            !status &&
            typeof plan.isActive ===
              "boolean"
          ) {
            status =
              plan.isActive
                ? "Active"
                : "Inactive";
          }

          if (
            !status &&
            typeof plan.isDraft ===
              "boolean"
          ) {
            status =
              plan.isDraft
                ? "Inactive"
                : "Active";
          }

          const normalizedStatus =
            String(
              status
            ).toLowerCase();

          const isActive =
            normalizedStatus ===
              "active" ||
            normalizedStatus ===
              "1" ||
            normalizedStatus ===
              "true";

          const normalizedType =
            String(
              type
            ).toLowerCase();

          const isPremium =
            normalizedType ===
            "premium";

          const isBestSeller =
            normalizedType ===
              "best seller" ||
            normalizedType ===
              "bestseller";

          let typeTone =
            "bg-gray-100 text-gray-500";

          let typeIcon =
            null;

          if (isPremium) {
            typeTone =
              "bg-violet-50 text-violet-600";

            typeIcon =
              Crown;
          }

          if (
            isBestSeller
          ) {
            typeTone =
              "bg-blue-50 text-blue-600";

            typeIcon =
              Star;
          }

          let validity =
            validityValue;

          if (
            validityValue !==
              "" &&
            (
              typeof validityValue ===
                "number" ||
              /^\d+$/.test(
                String(
                  validityValue
                )
              )
            )
          ) {
            validity =
              `${validityValue} Days`;
          }

          let bonus =
            bonusCoins;

          if (
            bonusCoins !==
              "" &&
            (
              typeof bonusCoins ===
                "number" ||
              /^\d+$/.test(
                String(
                  bonusCoins
                )
              )
            )
          ) {
            bonus =
              `+${bonusCoins} Bonus`;
          }

          return {
            ...plan,

            id,
            publicId,

            name,
            type,
            price,
            coins,
            bonus,
            validity,
            revenue,
            status,

            iconBg:
              isPremium
                ? "bg-gray-800"
                : "bg-indigo-100",

            iconColor:
              isPremium
                ? "text-white"
                : "text-indigo-600",

            typeTone,
            typeIcon,

            statusDot:
              isActive
                ? "bg-emerald-500"
                : "bg-gray-300",
          };
        }
      );

    setPlans(
      formattedPlans
    );

    setPage(1);
  }, [apiPlans]);

  /* =======================================================
     PAGINATION
  ======================================================= */

  const totalItems =
    plans.length;

  const paginatedPlans =
    useMemo(() => {
      const start =
        (page - 1) *
        pageSize;

      return plans.slice(
        start,
        start + pageSize
      );
    }, [
      plans,
      page,
      pageSize,
    ]);

  /* =======================================================
     DETAILS
  ======================================================= */

  const handlePlanClick = (
    plan
  ) => {
    setSelectedPlan(
      plan
    );
  };

  const handleCloseModal =
    () => {
      setSelectedPlan(
        null
      );
    };

  /* =======================================================
     ADD PLAN
  ======================================================= */

  const handleAddPlan =
    () => {
      dispatch(
        plansAddReset()
      );

      setAddPlanOpen(
        true
      );
    };

  const handleSaveAddPlan =
    (formData) => {
      dispatch(
        plansAddRequest(
          formData
        )
      );
    };

  const handleCloseAddPlan =
    () => {
      if (addLoading) {
        return;
      }

      setAddPlanOpen(
        false
      );

      dispatch(
        plansAddReset()
      );
    };

  /* =======================================================
     EDIT PLAN
  ======================================================= */

  const handleEditPlan = (
    row
  ) => {
    dispatch(
      plansEditReset()
    );

    setEditingPlan(
      row
    );

    setEditPlanOpen(
      true
    );
  };

  const handleSaveEditPlan =
    (formData) => {
      if (
        !editingPlan
      ) {
        return;
      }

      const publicId =
        editingPlan.publicId;

      if (!publicId) {
        console.error(
          "publicId missing from plan:",
          editingPlan
        );

        window.alert(
          "Plan Public ID not found"
        );

        return;
      }

      dispatch(
        plansEditRequest(
          publicId,
          formData
        )
      );
    };

  const handleCloseEditPlan =
    () => {
      if (editLoading) {
        return;
      }

      setEditPlanOpen(
        false
      );

      setEditingPlan(
        null
      );

      dispatch(
        plansEditReset()
      );
    };

  /* =======================================================
     DELETE
  ======================================================= */

  const handleDeletePlan = (
    row
  ) => {
    if (
      deleteLoading
    ) {
      return;
    }

    const publicId =
      row?.publicId;

    if (!publicId) {
      console.error(
        "publicId missing from plan:",
        row
      );

      window.alert(
        "Plan Public ID not found"
      );

      return;
    }

    dispatch(
      plansDeleteRequest(
        publicId
      )
    );
  };

  const handleDeleteSelected =
    (ids) => {
      console.log(
        "Selected Plan IDs:",
        ids
      );
    };

  /* =======================================================
     FORMATTERS
  ======================================================= */

  const formatNumber = (
    value
  ) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "0";
    }

    const number =
      Number(value);

    if (
      Number.isNaN(
        number
      )
    ) {
      return value;
    }

    return number.toLocaleString(
      "en-IN"
    );
  };

  const formatCurrency = (
    value
  ) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "₹0";
    }

    const number =
      Number(value);

    if (
      Number.isNaN(
        number
      )
    ) {
      return String(
        value
      ).startsWith("₹")
        ? value
        : `₹${value}`;
    }

    return `₹${number.toLocaleString(
      "en-IN"
    )}`;
  };

  /* =======================================================
     REAL DASHBOARD API STRUCTURE
  ======================================================= */

  const summary =
    dashboard?.summary ||
    {};

  const apiRevenueSummary =
    dashboard?.revenueSummary ||
    {};

  const apiTopSellingPlans =
    Array.isArray(
      dashboard?.topSellingPlans
    )
      ? dashboard.topSellingPlans
      : [];

  const apiRecentPurchases =
    Array.isArray(
      dashboard?.recentPurchases
    )
      ? dashboard.recentPurchases
      : [];

  /* =======================================================
     MOST PURCHASED
  ======================================================= */

  const mostPurchasedPlan =
    apiTopSellingPlans.length >
    0
      ? apiTopSellingPlans[0]
      : null;

  /* =======================================================
     TOP CARDS - ROW 1
  ======================================================= */

  const rowOneCards = [
    {
      label:
        "Total Plans",

      value:
        dashboardLoading
          ? "..."
          : formatNumber(
              summary?.totalPlans
            ),

      note:
        summary?.newPlansThisMonth !==
        undefined
          ? `+${formatNumber(
              summary.newPlansThisMonth
            )} this month`
          : "",

      noteTone:
        "text-emerald-600",

      icon:
        ClipboardList,

      iconBg:
        "bg-indigo-50",

      iconColor:
        "text-indigo-600",
    },

    {
      label:
        "Active Plans",

      value:
        dashboardLoading
          ? "..."
          : formatNumber(
              summary?.activePlans
            ),

      note:
        `${formatNumber(
          summary?.inactivePlans
        )} currently inactive`,

      noteTone:
        "text-gray-400",

      icon:
        CheckCircle2,

      iconBg:
        "bg-emerald-50",

      iconColor:
        "text-emerald-600",
    },

    {
      label:
        "Most Purchased",

      value:
        dashboardLoading
          ? "..."
          : mostPurchasedPlan?.name ??
            mostPurchasedPlan?.planName ??
            mostPurchasedPlan?.displayName ??
            mostPurchasedPlan?.title ??
            "-",

      note:
        mostPurchasedPlan
          ? "Top Choice"
          : "",

      noteTone:
        "text-indigo-500",

      icon:
        Crown,

      iconBg:
        "bg-indigo-50",

      iconColor:
        "text-indigo-600",
    },

    {
      label:
        "Revenue Today",

      value:
        dashboardLoading
          ? "..."
          : formatCurrency(
              apiRevenueSummary?.today
            ),

      note:
        summary?.todayTransactions !==
        undefined
          ? `From ${formatNumber(
              summary.todayTransactions
            )} transactions`
          : "",

      noteTone:
        "text-gray-400",

      icon:
        Wallet,

      iconBg:
        "bg-indigo-50",

      iconColor:
        "text-indigo-600",
    },
  ];

  /* =======================================================
     TOP CARDS - ROW 2
  ======================================================= */

  const rowTwoCards = [
    {
      label:
        "Revenue (MTD)",

      value:
        dashboardLoading
          ? "..."
          : formatCurrency(
              apiRevenueSummary?.monthly
            ),

      note:
        summary?.revenueGrowth !==
        undefined
          ? `${
              Number(
                summary.revenueGrowth
              ) > 0
                ? "+"
                : ""
            }${summary.revenueGrowth}% vs last month`
          : "",

      noteTone:
        Number(
          summary?.revenueGrowth
        ) < 0
          ? "text-red-500"
          : "text-emerald-600",

      icon:
        FileBarChart2,

      iconBg:
        "bg-indigo-50",

      iconColor:
        "text-indigo-600",
    },

    {
      label:
        "Total Purchases",

      value:
        dashboardLoading
          ? "..."
          : formatNumber(
              summary?.totalPurchases
            ),

      note:
        "Life-to-date volume",

      noteTone:
        "text-gray-400",

      icon:
        ShoppingCart,

      iconBg:
        "bg-indigo-50",

      iconColor:
        "text-indigo-600",
    },

    {
      label:
        "Avg. Plan Value",

      value:
        dashboardLoading
          ? "..."
          : formatCurrency(
              summary?.avgPlanValue
            ),

      note:
        "Premium tier average",

      noteTone:
        "text-gray-400",

      icon:
        TrendingUp,

      iconBg:
        "bg-indigo-50",

      iconColor:
        "text-indigo-600",
    },
  ];

  /* =======================================================
     PLATFORM HEALTH
  ======================================================= */

  const platformHealth =
    summary?.platformHealth ??
    dashboard?.platformHealth ??
    "Stable";

  const conversionRate =
    summary?.conversionRate ??
    dashboard?.conversionRate ??
    0;

  /* =======================================================
     REVENUE SUMMARY FROM API
  ======================================================= */

  const revenueSummary = [
    {
      label:
        "Today's Revenue",

      value:
        formatCurrency(
          apiRevenueSummary?.today
        ),

      barColor:
        "bg-indigo-500",
    },

    {
      label:
        "Weekly Revenue",

      value:
        formatCurrency(
          apiRevenueSummary?.weekly
        ),

      barColor:
        "bg-violet-500",
    },

    {
      label:
        "Monthly Revenue",

      value:
        formatCurrency(
          apiRevenueSummary?.monthly
        ),

      barColor:
        "bg-emerald-500",
    },

    {
      label:
        "Lifetime Revenue",

      value:
        formatCurrency(
          apiRevenueSummary?.lifetime ??
            summary?.revenueLifetime
        ),

      barColor:
        "bg-blue-500",
    },
  ];

  /* =======================================================
     TOP SELLING FROM API
  ======================================================= */

  const topSellingPlans =
    apiTopSellingPlans.map(
      (
        plan,
        index
      ) => {
        const purchases =
          plan?.totalPurchases ??
          plan?.purchaseCount ??
          plan?.purchases ??
          plan?.sold ??
          0;

        return {
          ...plan,

          rank:
            plan?.rank ??
            index + 1,

          name:
            plan?.name ??
            plan?.planName ??
            plan?.displayName ??
            plan?.title ??
            "-",

          sold:
            typeof purchases ===
              "string" &&
            purchases
              .toLowerCase()
              .includes("sold")
              ? purchases
              : `${formatNumber(
                  purchases
                )} sold`,
        };
      }
    );

  /* =======================================================
     RECENT PURCHASES FROM API
  ======================================================= */

  const recentPurchases =
    apiRecentPurchases.map(
      (
        purchase,
        index
      ) => {
        const name =
          purchase?.name ??
          purchase?.userName ??
          purchase?.customerName ??
          purchase?.user?.name ??
          "User";

        const words =
          String(name)
            .trim()
            .split(/\s+/)
            .filter(Boolean);

        const avatar =
          purchase?.avatar ??
          words
            .slice(0, 2)
            .map(
              (word) =>
                word[0]
            )
            .join("")
            .toUpperCase();

        const planName =
          purchase?.planName ??
          purchase?.plan?.name ??
          purchase?.displayName ??
          "";

        const time =
          purchase?.time ??
          purchase?.timeAgo ??
          purchase?.createdAt ??
          "";

        return {
          ...purchase,

          id:
            purchase?.id ??
            purchase?.publicId ??
            index,

          name,

          avatar:
            avatar || "U",

          detail:
            purchase?.detail ??
            [
              planName,
              time,
            ]
              .filter(Boolean)
              .join(" • "),

          amount:
            formatCurrency(
              purchase?.amount ??
                purchase?.price ??
                purchase?.revenue ??
                0
            ),
        };
      }
    );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="min-h-screen space-y-4 bg-[#f6f5fb] p-4 sm:p-6">

      {/* =========================
          FIRST ROW
      ========================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rowOneCards.map(
          (card) => (
            <StatCard
              key={
                card.label
              }
              {...card}
            />
          )
        )}
      </div>

      {/* =========================
          SECOND ROW
      ========================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rowTwoCards.map(
          (card) => (
            <StatCard
              key={
                card.label
              }
              {...card}
            />
          )
        )}

        <PlatformHealthCard
          status={
            platformHealth
          }
          conversionRate={
            conversionRate
          }
          loading={
            dashboardLoading
          }
        />
      </div>

      {/* =========================
          MAIN
      ========================= */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">

        {/* =========================
            LEFT
        ========================= */}

        <div className="space-y-4">

          {/* ADVANCED FILTERS */}

          <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-gray-700">
              <SlidersHorizontal className="h-4 w-4" />

              Advanced Filters
            </h3>

            <div>
              <p className="mb-1 text-xs text-gray-500">
                Status
              </p>

              <FilterSelect
                value="All Statuses"
              />
            </div>

            <div>
              <p className="mb-1 text-xs text-gray-500">
                Plan Type
              </p>

              <FilterSelect
                value="All Types"
              />
            </div>

            <RangeField
              label="Price Range"
              min={0}
              max={10000}
              defaultValue={
                3000
              }
              minLabel="₹0"
              maxLabel="₹10000"
            />

            <RangeField
              label="Coin Range"
              min={100}
              max={10000}
              defaultValue={
                4000
              }
              minLabel="100"
              maxLabel="10,000"
            />

            <div>
              <p className="mb-1.5 text-xs text-gray-500">
                Validity
                (Days)
              </p>

              <div className="flex gap-2">
                <button data-unwired
                  type="button"
                  className="flex-1 rounded-xl border border-gray-200 bg-white py-1.5 text-xs font-medium text-gray-600"
                >
                  30 Days
                </button>

                <button data-unwired
                  type="button"
                  className="flex-1 rounded-xl border border-gray-200 bg-white py-1.5 text-xs font-medium text-gray-600"
                >
                  90 Days
                </button>
              </div>
            </div>

            <button data-unwired
              type="button"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-50 py-2 text-sm font-medium text-indigo-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />

              Reset Filters
            </button>
          </div>

          {/* =========================
              TOP SELLING
          ========================= */}

          <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

            <h3 className="mb-3 text-sm font-semibold text-gray-700">
              Top Selling Plans
            </h3>

            {dashboardLoading ? (
              <p className="text-xs text-gray-400">
                Loading...
              </p>
            ) : topSellingPlans.length ===
              0 ? (
              <p className="text-xs text-gray-400">
                No selling data
                available
              </p>
            ) : (
              <div className="space-y-3">
                {topSellingPlans.map(
                  (
                    plan,
                    index
                  ) => (
                    <div
                      key={
                        plan.id ??
                        plan.publicId ??
                        plan.rank ??
                        index
                      }
                      className="flex items-center gap-3"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                        {
                          plan.rank
                        }
                      </span>

                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {
                            plan.name
                          }
                        </p>

                        <p className="text-xs text-gray-400">
                          {
                            plan.sold
                          }
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>

        {/* =========================
            RIGHT
        ========================= */}

        <div className="min-w-0 space-y-4">

          {/* =========================
              TABLE
          ========================= */}

          {loading &&
          plans.length ===
            0 ? (
            <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-gray-100 bg-white shadow-sm">

              <div className="text-center">

                <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-gray-200 border-t-indigo-600" />

                <p className="mt-3 text-sm text-gray-500">
                  Loading
                  plans...
                </p>
              </div>
            </div>
          ) : error &&
            plans.length ===
              0 ? (
            <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-red-100 bg-white shadow-sm">

              <div className="text-center">

                <p className="text-sm font-medium text-red-500">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    dispatch(
                      plansFetchRequest()
                    );

                    dispatch(
                      plansDashboardRequest()
                    );
                  }}
                  className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : (
            <>
              <DataTable
                columns={
                  planColumns
                }

                data={
                  paginatedPlans
                }

                rowKey="id"

                emptyMessage="No plans found"

                onRowClick={
                  handlePlanClick
                }

                selectable

                selectedRows={
                  selectedRows
                }

                onSelectRows={
                  setSelectedRows
                }

                onAdd={
                  handleAddPlan
                }

                addLabel="Add plan"

                onEditRow={
                  handleEditPlan
                }

                onDeleteRow={
                  handleDeletePlan
                }

                onDeleteSelected={
                  handleDeleteSelected
                }
              />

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

                  setPage(1);
                }}
              />
            </>
          )}

          {/* =========================
              BOTTOM
          ========================= */}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">

            {/* REVENUE SUMMARY */}

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Revenue Summary
              </h3>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                {revenueSummary.map(
                  (item) => (
                    <div
                      key={
                        item.label
                      }
                    >
                      <p className="text-xs text-gray-400">
                        {
                          item.label
                        }
                      </p>

                      <p className="text-base font-bold text-gray-800">
                        {
                          dashboardLoading
                            ? "..."
                            : item.value
                        }
                      </p>

                      <div
                        className={`mt-2 h-1 w-full rounded-full ${item.barColor}`}
                      />
                    </div>
                  )
                )}
              </div>
            </div>

            {/* =========================
                RECENT PURCHASES
            ========================= */}

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

              <div className="mb-3 flex items-center justify-between">

                <h3 className="text-sm font-semibold text-gray-800">
                  Recent
                  Purchases
                </h3>

                <button data-unwired
                  type="button"
                  className="flex items-center gap-1 text-xs font-medium text-indigo-600"
                >
                  View All

                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              {dashboardLoading ? (
                <p className="text-xs text-gray-400">
                  Loading...
                </p>
              ) : recentPurchases.length ===
                0 ? (
                <p className="text-xs text-gray-400">
                  No recent
                  purchases
                </p>
              ) : (
                <div className="space-y-3">

                  {recentPurchases.map(
                    (
                      purchase,
                      index
                    ) => (
                      <div
                        key={
                          purchase.id ??
                          index
                        }
                        className="flex items-center justify-between gap-3"
                      >

                        <div className="flex min-w-0 items-center gap-2">

                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                            {
                              purchase.avatar
                            }
                          </span>

                          <div className="min-w-0">

                            <p className="truncate text-sm font-medium text-gray-700">
                              {
                                purchase.name
                              }
                            </p>

                            <p className="truncate text-xs text-gray-400">
                              {
                                purchase.detail
                              }
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-sm font-semibold text-gray-800">
                          {
                            purchase.amount
                          }
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* =========================
          DASHBOARD ERROR
      ========================= */}

      {dashboardError && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-500">
          {dashboardError}
        </div>
      )}

      {/* =========================
          ADD PLAN
      ========================= */}

      <AddPlan
        isOpen={
          addPlanOpen
        }

        onClose={
          handleCloseAddPlan
        }

        onSave={
          handleSaveAddPlan
        }

        loading={
          addLoading
        }

        error={
          addError
        }
      />

      {/* =========================
          EDIT PLAN
      ========================= */}

      <EditPlan
        isOpen={
          editPlanOpen
        }

        plan={
          editingPlan
        }

        onClose={
          handleCloseEditPlan
        }

        onSave={
          handleSaveEditPlan
        }

        loading={
          editLoading
        }

        error={
          editError
        }
      />

      {/* =========================
          PLAN DETAILS
      ========================= */}

      <PlanDetailsModal
        plan={
          selectedPlan
        }

        isOpen={
          Boolean(
            selectedPlan
          )
        }

        onClose={
          handleCloseModal
        }
      />
    </div>
  );
};

export default Plans;