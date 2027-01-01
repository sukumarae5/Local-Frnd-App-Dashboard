import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import {
  RefreshCw,
  Upload,
  Plus,
  
  CheckCircle2,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import TableSearch from "../../components/table/TableSearch";

import axios from "axios";
import AddOffers from "./AddOffers";
import OfferDetails, { ConfirmModal, TRANSITIONS } from "./OfferDetails";
import { BULKOFFERSTATUS } from "../../api/OffersApi";
import EditOffers from "./EditOffers";
import { Eye, Pencil, Pause, Play, Trash2 } from "lucide-react";

import {
  getOffersRequest,
  getOffersDashboardRequest,

  addOfferRequest,
  clearAddOfferStatus,

  editOfferRequest,
  clearEditOfferStatus,

  deleteOfferRequest,
  clearDeleteOfferStatus,
} from "../../features/Offers/OffersAction";


const statusStyles = {
  Draft: "bg-slate-100 text-slate-600",
  Paused: "bg-amber-100 text-amber-600",
  Active: "bg-green-100 text-green-600",
  Scheduled: "bg-purple-100 text-purple-600",
  Expired: "bg-slate-100 text-slate-500",
  Inactive: "bg-slate-100 text-slate-500",
};


// =========================================================
// INLINE BARS
// =========================================================

const InlineBars = ({ bars = [], color }) => {
  if (!Array.isArray(bars) || bars.length === 0) {
    return null;
  }

  const max = Math.max(...bars) || 1;

  return (
    <div className="mt-3 flex h-6 items-end gap-1">
      {bars.map((value, index) => (
        <div
          key={index}
          className="w-2.5 rounded-sm"
          style={{
            height: `${(value / max) * 100}%`,
            backgroundColor: color,
            opacity: 0.85,
          }}
        />
      ))}
    </div>
  );
};


// =========================================================
// STAT CARD
// =========================================================

const StatCard = ({
  label,
  value,
  bars,
  color,
  loading,
}) => {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">

      <p className="text-xs font-medium text-slate-400">
        {label}
      </p>

      <p className="mt-1 min-h-[32px] text-2xl font-semibold text-slate-800">

        {loading ? (
          <span className="inline-block h-7 w-16 animate-pulse rounded bg-slate-100" />
        ) : (
          value
        )}

      </p>

      <InlineBars
        bars={bars}
        color={color}
      />

    </div>
  );
};


// =========================================================
// FILTER FIELD
// =========================================================

const FilterField = ({
  label,
  value,
  onChange,
  options,
}) => {
  return (
    <div className="flex flex-col gap-1">

      <label className="text-xs text-slate-400">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="min-w-[130px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
      >
        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}
      </select>

    </div>
  );
};


// =========================================================
// NORMALIZE STATUS
// =========================================================

const normalizeStatus = (value) => {
  if (
    value === true ||
    value === "true"
  ) {
    return "Active";
  }

  if (
    value === false ||
    value === "false"
  ) {
    return "Inactive";
  }

  if (!value) {
    return "Active";
  }

  const status = String(value)
    .trim()
    .toLowerCase();

  if (status === "active") {
    return "Active";
  }

  if (status === "scheduled") {
    return "Scheduled";
  }

  if (status === "expired") {
    return "Expired";
  }

  if (status === "draft") {
    return "Draft";
  }

  if (status === "paused") {
    return "Paused";
  }

  if (status === "inactive") {
    return "Inactive";
  }

  return String(value);
};


// =========================================================
// OFFER TYPE COLOR
// =========================================================

const getTypeColor = (type) => {
  const value = String(type || "")
    .toLowerCase();

  if (value.includes("flash")) {
    return "bg-pink-100 text-pink-600";
  }

  if (value.includes("bonus")) {
    return "bg-purple-100 text-purple-600";
  }

  if (value.includes("cashback")) {
    return "bg-orange-100 text-orange-600";
  }

  return "bg-indigo-100 text-indigo-600";
};


// =========================================================
// COMPACT NUMBER FORMAT
// =========================================================

const formatCompactNumber = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "0";
  }

  const number = Number(value);

  if (Number.isNaN(number)) {
    return value;
  }

  if (number >= 1000000) {
    return `${(number / 1000000)
      .toFixed(1)
      .replace(".0", "")}M`;
  }

  if (number >= 1000) {
    return `${(number / 1000)
      .toFixed(1)
      .replace(".0", "")}k`;
  }

  return String(number);
};


// =========================================================
// NORMALIZE OFFER API DATA
// =========================================================

const normalizeOffer = (item, index) => {
  const offerType =
    item?.offerType ??
    item?.offer_type ??
    item?.type ??
    item?.category ??
    "Offer";

  const discountType =
    item?.discountType ??
    item?.discount_type ??
    "";

  const discountValue =
    item?.discountValue ??
    item?.discount_value ??
    item?.discountPercentage ??
    item?.discount_percentage ??
    item?.discount ??
    item?.amount ??
    null;

  let discount = "-";

  if (
    discountValue !== null &&
    discountValue !== undefined &&
    discountValue !== ""
  ) {
    discount =
      String(discountType).toUpperCase() === "PERCENTAGE"
        ? `${discountValue}%`
        : String(discountValue);
  }

  const offerStatus =
    item?.status ??
    item?.offerStatus ??
    item?.offer_status ??
    item?.isActive ??
    item?.is_active;

  return {
    id:
      item?.id ??
      item?._id ??
      item?.offerId ??
      item?.offer_id ??
      item?.uuid ??
      `offer-${index}`,

    offersPublicId:
      item?.offersPublicId ??
      item?.offers_public_id ??
      item?.offerPublicId ??
      item?.offer_public_id ??
      item?.publicId ??
      item?.public_id ??
      item?.id ??
      item?._id,

    name:
      item?.name ??
      item?.offerName ??
      item?.offer_name ??
      item?.title ??
      item?.offer_title ??
      "-",

    description:
      item?.description ??
      item?.offerDescription ??
      item?.offer_description ??
      "",

    typeLabel: String(
      offerType || "Offer"
    )
      .replaceAll("_", " ")
      .toUpperCase(),

    typeColor:
      getTypeColor(offerType),

    coupon:
      item?.couponCode ??
      item?.coupon_code ??
      item?.coupon ??
      item?.code ??
      item?.promoCode ??
      item?.promo_code ??
      "-",

    discount,

    discountType,

    discountValue,

    redemptions:
      Number(
        item?.analytics?.redemptionsCount ??
        item?.redemptions ??
          item?.redemptionCount ??
          item?.redemption_count ??
          item?.redeemedCount ??
          item?.redeemed_count ??
          item?.totalRedemptions ??
          item?.total_redemptions ??
          0
      ) || 0,

    status:
      normalizeStatus(offerStatus),

    bannerImage:
      item?.banner ??
      item?.bannerUrl ??
      item?.banner_url ??
      item?.bannerImage ??
      item?.banner_image ??
      item?.image ??
      item?.imageUrl ??
      item?.image_url ??
      null,

    banner:
      "from-indigo-400 to-blue-500",

    startAt:
      item?.startAt ??
      item?.start_at ??
      null,

    endAt:
      item?.endAt ??
      item?.end_at ??
      null,

    minPurchaseAmount:
      item?.minPurchaseAmount ??
      item?.min_purchase_amount ??
      null,

    maxRedemptions:
      item?.maxRedemptions ??
      item?.max_redemptions ??
      null,

    maxRedemptionsPerUser:
      item?.maxRedemptionsPerUser ??
      item?.max_redemptions_per_user ??
      null,

    applicableToAll:
      item?.applicableToAll ??
      item?.applicable_to_all ??
      false,

    publicId: item?.publicId,
    displayCode: item?.displayCode,
    redemptionsCount: Number(item?.analytics?.redemptionsCount ?? 0),
    revenueGenerated: Number(item?.analytics?.revenueGenerated ?? 0),
    createdAt: item?.createdAt,

    originalData: item,
  };
};


// =========================================================
// TABLE COLUMNS
// =========================================================

const rewardText = (offer) => {
  const value = Number(offer.discountValue || 0);
  if (offer.discountType === "BONUS_COINS") return `+${value} coins`;
  if (offer.discountType === "MULTIPLIER") return `${value}x coins`;
  const amount = offer.discountType === "PERCENTAGE" ? `${value}%` : `₹${value}`;
  return `${amount} ${offer.offerType === "CASHBACK" ? "cashback" : offer.offerType === "BONUS_COINS" ? "bonus" : "off"}`;
};

const shortDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" }) : null;

const columns = [
  {
    key: "name",
    label: "Offer",
    render: (row) => (
      <div className="min-w-[150px]">
        <p className="font-medium text-slate-800">{row.name}</p>
        <span className="mt-1 inline-block rounded border border-dashed border-indigo-300 bg-indigo-50 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-600">
          {row.originalData.couponCode}
        </span>
      </div>
    ),
  },
  {
    key: "reward",
    label: "Customer gets",
    render: (row) => (
      <div className="whitespace-nowrap">
        <p className="font-semibold text-slate-700">{rewardText(row.originalData)}</p>
        <p className="text-[11px] text-slate-400">
          {row.originalData.applicableToAll ? "All plans" : `${row.originalData.applicablePlanIds?.length || 0} plan(s)`}
        </p>
      </div>
    ),
  },
  {
    key: "endAt",
    label: "Validity",
    sortable: true,
    render: (row) => (
      <div className="whitespace-nowrap text-xs">
        <p className="text-slate-700">{shortDate(row.originalData.startAt) || "Now"}</p>
        <p className="text-slate-400">to {shortDate(row.originalData.endAt) || "no end date"}</p>
      </div>
    ),
  },
  {
    key: "redemptionsCount",
    label: "Used",
    sortable: true,
    render: (row) => (
      <div className="whitespace-nowrap">
        <p className="text-slate-700">
          {row.redemptionsCount}
          {row.originalData.maxRedemptions ? ` / ${row.originalData.maxRedemptions}` : ""}
        </p>
        <p className="text-[11px] text-slate-400">₹{row.revenueGenerated} earned</p>
      </div>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[row.status] || "bg-slate-100 text-slate-600"}`}>
        {row.status}
      </span>
    ),
  },
];


// =========================================================
// OFFERS COMPONENT
// =========================================================

const Offers = () => {
  const dispatch = useDispatch();


  // =========================================================
  // REDUX
  // =========================================================

  const {
    offers: apiOffers = [],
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
    (state) => state.offers || {}
  );


  // =========================================================
  // DASHBOARD SUMMARY
  // =========================================================

  const dashboardSummary =
    useMemo(() => {
      if (
        dashboard?.summary &&
        typeof dashboard.summary === "object"
      ) {
        return dashboard.summary;
      }

      if (
        dashboard?.data?.summary &&
        typeof dashboard.data.summary === "object"
      ) {
        return dashboard.data.summary;
      }

      return dashboard || {};
    }, [dashboard]);


  // =========================================================
  // DASHBOARD DEBUG
  // =========================================================

  useEffect(() => {
    console.log(
      "DASHBOARD REDUX:",
      dashboard
    );

    console.log(
      "DASHBOARD SUMMARY:",
      dashboardSummary
    );
  }, [
    dashboard,
    dashboardSummary,
  ]);


  // =========================================================
  // DASHBOARD VALUES
  // =========================================================

  const totalClicks =
    Number(
      dashboardSummary?.totalClicks ??
      0
    );

  const totalRedeemed = Number(dashboardSummary?.redemptions ?? 0);
  const conversionRate =
    totalClicks > 0 ? ((totalRedeemed / totalClicks) * 100).toFixed(1) : "0.0";


  // =========================================================
  // DASHBOARD CARDS ROW 1
  // =========================================================

  const statsRow1 =
    useMemo(
      () => [
        {
          label: "Total Offers",
          value:
            dashboardSummary?.total ??
            0,
          bars: [
            40,
            60,
            30,
            80,
            55,
            90,
          ],
          color: "#6366F1",
        },

        {
          label: "Active",
          value:
            dashboardSummary?.active ??
            0,
          bars: [
            50,
            70,
            40,
            65,
          ],
          color: "#22C55E",
        },

        {
          label: "Scheduled",
          value:
            dashboardSummary?.scheduled ??
            0,
          bars: [
            30,
            45,
            90,
            35,
          ],
          color: "#A78BFA",
        },

        {
          label: "Expired",
          value:
            dashboardSummary?.expired ??
            0,
          bars: [
            60,
            40,
            55,
            45,
            50,
          ],
          color: "#CBD5E1",
        },

        {
          label:
            "Revenue Generated",

          value:
            `₹${
              dashboardSummary
                ?.revenueGenerated ??
              0
            }`,

          bars: [
            35,
            55,
            40,
            75,
            60,
          ],

          color: "#6366F1",
        },
      ],
      [dashboardSummary]
    );


  // =========================================================
  // DASHBOARD CARDS ROW 2
  // =========================================================

  const statsRow2 =
    useMemo(
      () => [
        {
          label: "Redemptions",

          value:
            formatCompactNumber(
              dashboardSummary
                ?.redemptions ??
              0
            ),

          bars: [
            40,
            60,
            35,
            70,
          ],

          color: "#818CF8",
        },

        {
          label: "Bonus Coins",

          value:
            formatCompactNumber(
              dashboardSummary
                ?.bonusCoinsIssued ??
              0
            ),

          bars: [
            45,
            30,
            80,
            50,
          ],

          color: "#A78BFA",
        },

        {
          label: "Conversion",

          value:
            `${conversionRate}%`,

          bars: [
            55,
            40,
            65,
            35,
          ],

          color: "#6366F1",
        },

        {
          label: "Avg Discount",

          value:
            Number(dashboardSummary?.avgDiscount ?? 0).toFixed(2),

          bars: [
            40,
            60,
            45,
          ],

          color: "#6366F1",
        },

        {
          label: "ROI",

          value: "—",

          bars: [
            50,
            65,
            40,
            70,
          ],

          color: "#22C55E",
        },
      ],
      [
        dashboardSummary,
        conversionRate,
      ]
    );


  // =========================================================
  // MODAL STATE
  // =========================================================

  const [
    showAddOffer,
    setShowAddOffer,
  ] = useState(false);

  const [
    editingOffer,
    setEditingOffer,
  ] = useState(null);


  // =========================================================
  // FILTER STATE
  // =========================================================

  const [
    offerType,
    setOfferType,
  ] = useState("All Types");

  const [
    status,
    setStatus,
  ] = useState("All Statuses");

  const [
    discountType,
    setDiscountType,
  ] = useState("All Discounts");


  // =========================================================
  // TABLE STATE
  // =========================================================

  const [
    offers,
    setOffers,
  ] = useState([]);

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    sortBy,
    setSortBy,
  ] = useState("createdAt");

  const [
    sortDirection,
    setSortDirection,
  ] = useState("desc");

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


  // =========================================================
  // GET OFFERS + DASHBOARD
  // =========================================================

  const toParam = (label, all) =>
    label === all ? undefined : label.toUpperCase().replace(/ /g, "_");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [applied, setApplied] = useState({});
  const [query, setQuery] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [detailsId, setDetailsId] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bulkResults, setBulkResults] = useState(null);
  const pagination = useSelector((state) => state.offers?.pagination);
  const reload = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    dispatch(
      getOffersRequest({
        page,
        limit: pageSize,
        sortBy,
        sortOrder: sortDirection,
        search: query || undefined,
        ...applied,
      })
    );
    setSelectedRows([]);
  }, [dispatch, page, pageSize, sortBy, sortDirection, query, applied, refreshKey]);

  useEffect(() => {
    dispatch(getOffersDashboardRequest());
  }, [dispatch, refreshKey]);

  const applyFilters = () => {
    setPage(1);
    setApplied({
      offerType: toParam(offerType, "All Types"),
      status: toParam(status, "All Statuses"),
      discountType: toParam(discountType, "All Discounts"),
      dateFrom: dateFrom ? new Date(`${dateFrom}T00:00:00`).toISOString() : undefined,
      dateTo: dateTo ? new Date(`${dateTo}T23:59:59.999`).toISOString() : undefined,
    });
  };

  const tableColumns = [
    ...columns,
    {
      key: "actions",
      label: "Actions",
      render: (row) => {
        const status = row.status.toUpperCase();
        const next = status === "PAUSED" ? "ACTIVE" : ["ACTIVE", "SCHEDULED"].includes(status) ? "PAUSED" : null;
        const button = (title, Icon, onClick, tone = "text-slate-500 hover:bg-slate-100") => (
          <button data-manage={title !== "View details" || undefined}
            type="button"
            title={title}
            aria-label={title}
            onClick={(event) => {
              event.stopPropagation();
              onClick();
            }}
            className={`rounded-md p-1.5 ${tone}`}
          >
            <Icon size={15} />
          </button>
        );
        return (
          <div className="flex items-center gap-1">
            {button("View details", Eye, () => setDetailsId(row.publicId))}
            {button("Edit", Pencil, () => handleEditRow(row))}
            {next &&
              button(next === "PAUSED" ? "Pause" : "Resume", next === "PAUSED" ? Pause : Play, () =>
                setConfirm({ status: next, ids: [row.publicId] })
              )}
            {button("Delete", Trash2, () => handleDeleteRow(row), "text-rose-500 hover:bg-rose-50")}
          </div>
        );
      },
    },
  ];

  const runConfirmed = async () => {
    if (confirm.deleteId) {
      dispatch(deleteOfferRequest(confirm.deleteId));
      setConfirm(null);
      return;
    }
    setBusy(true);
    try {
      const res = await axios.post(BULKOFFERSTATUS, {
        publicIds: confirm.ids || selectedRows,
        status: confirm.status,
      });
      setBulkResults(res.data?.data ?? []);
      reload();
    } catch (err) {
      alert(err.response?.data?.message || "Bulk update failed");
    }
    setBusy(false);
    setConfirm(null);
  };

  useEffect(() => {
    if (!addSuccess) {
      return;
    }

    alert(
      addMessage ||
      "Offer added successfully"
    );

    setShowAddOffer(false);

    dispatch(
      clearAddOfferStatus()
    );

    reload();
  }, [
    addSuccess,
    addMessage,
    dispatch,
  ]);


  // =========================================================
  // ADD ERROR
  // =========================================================

  useEffect(() => {
    if (!addError) {
      return;
    }

    alert(
      typeof addError === "string"
        ? addError
        : addError?.message ||
          "Failed to add offer"
    );

    dispatch(
      clearAddOfferStatus()
    );
  }, [
    addError,
    dispatch,
  ]);


  // =========================================================
  // EDIT SUCCESS
  // =========================================================

  useEffect(() => {
    if (!editSuccess) {
      return;
    }

    alert(
      editMessage ||
      "Offer updated successfully"
    );

    setEditingOffer(null);

    dispatch(
      clearEditOfferStatus()
    );

    reload();
  }, [
    editSuccess,
    editMessage,
    dispatch,
  ]);


  // =========================================================
  // EDIT ERROR
  // =========================================================

  useEffect(() => {
    if (!editError) {
      return;
    }

    alert(
      typeof editError === "string"
        ? editError
        : editError?.message ||
          "Failed to update offer"
    );

    dispatch(
      clearEditOfferStatus()
    );
  }, [
    editError,
    dispatch,
  ]);


  // =========================================================
  // DELETE SUCCESS
  // =========================================================

  useEffect(() => {
    if (!deleteSuccess) {
      return;
    }

    alert(
      deleteMessage ||
      "Offer deleted successfully"
    );

    dispatch(
      clearDeleteOfferStatus()
    );

    reload();
  }, [
    deleteSuccess,
    deleteMessage,
    dispatch,
  ]);


  // =========================================================
  // DELETE ERROR
  // =========================================================

  useEffect(() => {
    if (!deleteError) {
      return;
    }

    alert(
      typeof deleteError === "string"
        ? deleteError
        : deleteError?.message ||
          "Failed to delete offer"
    );

    dispatch(
      clearDeleteOfferStatus()
    );
  }, [
    deleteError,
    dispatch,
  ]);


  // =========================================================
  // NORMALIZE API OFFERS
  // =========================================================

  const formattedApiOffers =
    useMemo(() => {
      if (
        !Array.isArray(apiOffers)
      ) {
        return [];
      }

      return apiOffers.map(
        (item, index) =>
          normalizeOffer(
            item,
            index
          )
      );
    }, [apiOffers]);


  // =========================================================
  // API DATA -> TABLE
  // =========================================================

  useEffect(() => {
     setOffers(formattedApiOffers);

    setSelectedRows([]);
  }, [formattedApiOffers]);


  // =========================================================
  // FILTER + SORT
  // =========================================================

  const totalItems = pagination?.total ?? 0;
  const pageRows = offers;

  const previewOffer = pageRows?.[0] || null;


  // =========================================================
  // CONVERSION FUNNEL
  // REAL DASHBOARD DATA
  // =========================================================

  const funnelData =
    useMemo(() => {
      const views =
        Number(
          dashboardSummary
            ?.totalViews ??
          0
        );

      const clicks =
        Number(
          dashboardSummary
            ?.totalClicks ??
          0
        );

      const redeemed =
        Number(
          dashboardSummary
            ?.redemptions ??
          0
        );

      const clickPercentage =
        views > 0
          ? Math.min(
              (
                clicks /
                views
              ) * 100,
              100
            )
          : 0;

      const redeemedPercentage =
        views > 0
          ? Math.min(
              (
                redeemed /
                views
              ) * 100,
              100
            )
          : 0;

      return [
        {
          name: "Views",
          value:
            views > 0
              ? 100
              : 0,
          display:
            views > 0
              ? `100% (${formatCompactNumber(
                  views
                )})`
              : "0% (0)",
        },

        {
          name: "Clicks",
          value:
            clickPercentage,
          display:
            `${clickPercentage.toFixed(
              1
            )}% (${formatCompactNumber(
              clicks
            )})`,
        },

        {
          name: "Redeemed",
          value:
            redeemedPercentage,
          display:
            `${redeemedPercentage.toFixed(
              1
            )}% (${formatCompactNumber(
              redeemed
            )})`,
        },
      ];
    }, [dashboardSummary]);


  // =========================================================
  // REFRESH
  // =========================================================

  const handleRefresh = () => {
    reload();
  };


  // =========================================================
  // ADD OFFER
  // =========================================================

  const handleAddOffer = () => {
    dispatch(
      clearAddOfferStatus()
    );

    setShowAddOffer(true);
  };


  const handleSubmitAddOffer = (
    formData
  ) => {
    dispatch(
      addOfferRequest(
        formData
      )
    );
  };


  const handleCloseAddOffer = () => {
    if (addLoading) {
      return;
    }

    setShowAddOffer(false);

    dispatch(
      clearAddOfferStatus()
    );
  };


  // =========================================================
  // EDIT OFFER
  // =========================================================

  const handleEditRow = (row) => {
    dispatch(
      clearEditOfferStatus()
    );

    setEditingOffer(row);
  };


  const handleSubmitEditOffer = (
    formData
  ) => {
    if (!editingOffer) {
      return;
    }

    const offersPublicId =
      editingOffer
        ?.offersPublicId ||

      editingOffer
        ?.originalData
        ?.offersPublicId ||

      editingOffer
        ?.originalData
        ?.offers_public_id ||

      editingOffer
        ?.originalData
        ?.offerPublicId ||

      editingOffer
        ?.originalData
        ?.offer_public_id ||

      editingOffer
        ?.originalData
        ?.publicId ||

      editingOffer
        ?.originalData
        ?.public_id ||

      editingOffer?.id;

    if (!offersPublicId) {
      alert(
        "Offer public ID not found"
      );

      return;
    }

    dispatch(
      editOfferRequest(
        offersPublicId,
        formData
      )
    );
  };


  const handleCloseEditOffer = () => {
    if (editLoading) {
      return;
    }

    setEditingOffer(null);

    dispatch(
      clearEditOfferStatus()
    );
  };


  // =========================================================
  // DELETE SINGLE OFFER
  // =========================================================

  const handleDeleteRow = (row) => {
    if (deleteLoading) {
      return;
    }

    const offersPublicId =
      row?.offersPublicId ||

      row?.originalData
        ?.offersPublicId ||

      row?.originalData
        ?.offers_public_id ||

      row?.originalData
        ?.offerPublicId ||

      row?.originalData
        ?.offer_public_id ||

      row?.originalData
        ?.publicId ||

      row?.originalData
        ?.public_id;

    if (!offersPublicId) {
      alert(
        "Offer public ID not found"
      );

      return;
    }

    console.log(
      "DELETE CLICKED OFFER:",
      row
    );

    console.log(
      "DELETE OFFER PUBLIC ID:",
      offersPublicId
    );

    setConfirm({ deleteId: offersPublicId });
  };


  // =========================================================
  // DELETE SELECTED
  // =========================================================

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-6 font-sans text-slate-800">


      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-6 flex items-start justify-between">

        <div>

          <h1 className="text-2xl font-semibold text-slate-900">
            Recharge Offers
          </h1>

          <p className="mt-1 max-w-md text-sm text-slate-400">
            Create, schedule, monitor, and optimize promotional
            offers, bonus coin campaigns, and discounts.
          </p>

        </div>


        <div className="flex items-center gap-3">

          {/* REFRESH */}

          <button
            onClick={
              handleRefresh
            }
            disabled={
              loading ||
              dashboardLoading
            }
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
          >

            <RefreshCw
              size={15}
              className={
                loading ||
                dashboardLoading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh

          </button>


          {/* EXPORT */}

          <button data-unwired className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600">

            <Upload
              size={15}
            />

            Export

          </button>


          {/* CREATE OFFER */}

          <button data-manage
            onClick={
              handleAddOffer
            }
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >

            <Plus
              size={15}
            />

            Create New Offer

          </button>

        </div>

      </div>


      {/* =====================================================
          DASHBOARD ERROR
      ===================================================== */}

      {dashboardError && (
        <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">

          {typeof dashboardError ===
          "string"
            ? dashboardError
            : "Unable to load dashboard data."}

        </div>
      )}


      {/* =====================================================
          STATS ROW 1
      ===================================================== */}

      <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">

        {statsRow1.map(
          (stat) => (
            <StatCard
              key={stat.label}
              {...stat}
              loading={
                dashboardLoading
              }
            />
          )
        )}

      </div>


      {/* =====================================================
          STATS ROW 2
      ===================================================== */}

      <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">

        {statsRow2.map(
          (stat) => (
            <StatCard
              key={stat.label}
              {...stat}
              loading={
                dashboardLoading
              }
            />
          )
        )}

      </div>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <div className="grid max-w-full grid-cols-1 gap-5">


        {/* ===================================================
            LEFT SECTION
        =================================================== */}

        <div className="flex min-w-0 flex-col gap-5">


          {/* FILTERS */}

          <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">

            <FilterField
              label="Offer Type"
              value={offerType}
              onChange={
                setOfferType
              }
              options={[
                "All Types",
                  "Discount",
                "Flash Sale",
                "Bonus Coins",
                "Cashback",
              ]}
            />


            <FilterField
              label="Status"
              value={status}
              onChange={
                setStatus
              }
              options={[
                "All Statuses",
                  "Draft",
                  "Active",
                  "Paused",
                "Scheduled",
                "Expired",
              ]}
            />


            <FilterField
              label="Discount Type"
              value={
                discountType
              }
              onChange={
                setDiscountType
              }
              options={[
                "All Discounts",
                  "Percentage",
                  "Bonus Coins",
                "Flat",
                "Multiplier",
              ]}
            />


            {[["Created From", dateFrom, setDateFrom], ["Created To", dateTo, setDateTo]].map(([label, value, set]) => (
                <label key={label} className="flex flex-col gap-1 text-xs text-slate-400">
                  {label}
                  <input type="date" value={value} onChange={(e) => set(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700" />
                </label>
              ))}

              <button onClick={applyFilters} className="ml-auto rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white">
              Apply
            </button>

          </div>


          {/* GET OFFERS ERROR */}

          {error && (
            <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">

              {typeof error ===
              "string"
                ? error
                : "Unable to load offers."}

            </div>
          )}


          {/* DELETE LOADING */}

          {deleteLoading && (
            <div className="rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-600">
              Deleting offer...
            </div>
          )}


          {/* SEARCH */}

          <TableSearch
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search offers by name, coupon, or ID..."
          />


          {selectedRows.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
                {selectedRows.length} selected
                {["ACTIVE", "PAUSED", "EXPIRED"].map((value) => {
                  const invalid = offers.some(
                    (o) => selectedRows.includes(o.publicId) && !TRANSITIONS[o.status.toUpperCase()]?.includes(value)
                  );
                  return (
                    <button data-manage key={value} disabled={invalid} onClick={() => setConfirm({ status: value })} className="rounded-md border border-indigo-200 bg-white px-3 py-1 text-xs disabled:opacity-40">
                      Set {value}
                    </button>
                  );
                })}
              </div>
            )}

            {bulkResults && (
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
                <p className="text-green-600">{bulkResults.filter((r) => r.success).length} updated</p>
                {bulkResults.filter((r) => !r.success).map((r) => (
                  <p key={r.publicId} className="text-red-600">
                    {offers.find((o) => o.publicId === r.publicId)?.name || r.publicId}: {r.error}
                  </p>
                ))}
                <button onClick={() => setBulkResults(null)} className="mt-1 text-xs text-slate-400">Dismiss</button>
              </div>
            )}

            {/* TABLE */}

          <DataTable
            columns={tableColumns}
            data={pageRows}
            rowKey="publicId"
              onRowClick={(row) => setDetailsId(row.publicId)}

            selectable

            selectedRows={
              selectedRows
            }

            onSelectRows={
              setSelectedRows
            }

            sortBy={sortBy}

            sortDirection={
              sortDirection
            }

            onSortChange={(
              key,
              direction
            ) => {
              setSortBy(key);

              setSortDirection(
                direction
              );
            }}

            emptyMessage={
              loading
                ? "Loading offers..."
                : "No offers found"
            }


/>


          {/* PAGINATION */}

          <TablePagination
            page={page}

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
              setPageSize(size);
              setPage(1);
            }}
          />


          {/* =================================================
              CHARTS
          ================================================= */}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">


            {/* CONVERSION FUNNEL */}

            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">

              <p className="mb-3 text-sm font-medium text-slate-700">
                Conversion Funnel
              </p>


              <div className="flex flex-col gap-3">

                {funnelData.map(
                  (item) => (
                    <div
                      key={
                        item.name
                      }
                    >

                      <div className="mb-1 flex justify-between text-xs text-slate-400">

                        <span>
                          {item.name}
                        </span>

                        <span>
                          {item.display}
                        </span>

                      </div>


                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">

                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{
                            width:
                              `${item.value}%`,
                          }}
                        />

                      </div>

                    </div>
                  )
                )}

              </div>

            </div>


            {/* DAILY REDEMPTIONS */}

            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">

              <p className="mb-2 text-sm font-medium text-slate-700">
                Daily Redemptions (last 7 days)
              </p>


              <div className="h-32">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <LineChart
                    data={(dashboard?.dailyRedemptions ?? []).map((d) => ({
                        day: new Date(`${d.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" }),
                        value: d.count,
                      }))}
                  >

                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis hide />

                    <Tooltip />

                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#6366F1"
                      strokeWidth={2.5}
                      dot={false}
                    />

                  </LineChart>

                </ResponsiveContainer>

              </div>

            </div>

          </div>

        </div>


        {/* ===================================================
            RIGHT SECTION
        =================================================== */}

        <div className="flex flex-col gap-5">


          {/* =================================================
              MOBILE PREVIEW
              SAME DESIGN
              REAL TABLE/API DATA
          ================================================= */}

          <div className="rounded-2xl bg-slate-900 p-3">

            <div className="overflow-hidden rounded-xl bg-white">


              {/* MOBILE HEADER */}

              <div className="border-b border-slate-100 px-3 py-2">

                <span className="text-xs font-medium text-slate-700">
                  Offers
                </span>

              </div>


              {/* MOBILE OFFER */}

              <div className="p-3">

                {previewOffer ? (
                  <>

                    


                    {/* OFFER NAME */}

                    <p className="truncate text-xs font-semibold text-slate-800">

                      {previewOffer
                        ?.name ||
                      "-"}

                    </p>


                    {/* DESCRIPTION */}

                    <p className="mb-2 mt-1 line-clamp-2 min-h-[28px] text-[10px] text-slate-400">

                      {previewOffer
                        ?.description ||
                      "-"}

                    </p>


                    {/* RECHARGE BUTTON */}

                    <button className="w-full rounded-lg bg-indigo-600 py-1.5 text-[11px] font-medium text-white">

                      Recharge Now

                    </button>

                  </>

                ) : (

                  <div className="flex min-h-[150px] items-center justify-center">

                    <p className="text-xs text-slate-400">
                      No offers available
                    </p>

                  </div>

                )}

              </div>

            </div>

          </div>


          {/* =================================================
              RECENT ACTIVITY
          ================================================= */}

          <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">

            <p className="mb-3 text-sm font-medium text-slate-700">
              Recent Activity
            </p>


            <div className="flex flex-col gap-4">

              {(dashboard?.recentActivity ?? []).length === 0 && (
                <p className="text-xs text-slate-400">No recent activity</p>
              )}
              {(dashboard?.recentActivity ?? []).map((item) => (
                <div key={item.id} className="flex gap-2.5">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-indigo-500" />
                  <div>
                    <p className="text-xs font-medium text-slate-700">{item.action.replaceAll("_", " ")}</p>
                    <p className="text-xs text-slate-400">{item.offerName}</p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      {item.performedBy} · {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {detailsId && (
        <OfferDetails publicId={detailsId} onClose={() => setDetailsId(null)} onChanged={reload} />
      )}

      {confirm && (
        <ConfirmModal
          title={confirm.deleteId ? "Delete offer" : "Change status"}
          message={confirm.deleteId ? "Delete this offer?" : `Set ${(confirm.ids || selectedRows).length} offer(s) to ${confirm.status}?`}
          busy={busy}
          onConfirm={runConfirmed}
          onCancel={() => setConfirm(null)}
        />
      )}

      {/* =====================================================
          ADD OFFER MODAL
      ===================================================== */}

      {showAddOffer && (
        <AddOffers
          onClose={
            handleCloseAddOffer
          }

          onSubmit={
            handleSubmitAddOffer
          }

          loading={
            addLoading
          }
        />
      )}


      {/* =====================================================
          EDIT OFFER MODAL
      ===================================================== */}

      {editingOffer && (
        <EditOffers
          offer={
            editingOffer
          }

          onClose={
            handleCloseEditOffer
          }

          onSubmit={
            handleSubmitEditOffer
          }

          loading={
            editLoading
          }
        />
      )}

    </div>
  );
};


export default Offers;