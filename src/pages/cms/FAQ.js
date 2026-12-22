
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  SlidersHorizontal,
  Upload,
  ExternalLink,
  Plus,
  BookOpen,
  CheckCircle2,
  FileEdit,
  Network,
  Globe,
  Eye,
  ThumbsUp,
  ShieldCheck,
  MessageSquare,
  Smartphone,
  Clock,
  BookOpenText,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  Cell,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

import FAQModelbox from "./FAQModelbox";
import FaqEdit from "./FaqEdit";
import FaqAddfrom from "./FaqAddfrom";
import FaqCategoriesAddfrom from "./FaqCategoriesAddfrom";

import {
  faqFetchRequest,
  faqDeleteRequest,
  faqDeleteReset,
} from "../../Features/FAQS/FaqAction";

// ==========================================
// CATEGORIES
// ==========================================

const categories = [
  {
    key: "all",
    label: "All Categories",
    icon: <BookOpen className="h-4 w-4" />,
  },
];

// ==========================================
// EXTRACT FAQ API DATA
// ==========================================

const extractFaqItems = (response) => {
  const root = response?.data ?? response;

  const candidates = [
    root,
    root?.faqs,
    root?.items,
    root?.results,
    root?.records,
    root?.content,
    root?.sections,
    root?.data,
    root?.data?.faqs,
    root?.data?.items,
    root?.data?.results,
    root?.data?.records,
    root?.data?.content,
    root?.data?.sections,
    root?.page?.faqs,
    root?.page?.items,
    root?.page?.content,
    root?.data?.page?.faqs,
    root?.data?.page?.items,
  ];

  for (const value of candidates) {
    if (Array.isArray(value)) {
      return value;
    }
  }

  return [];
};

// ==========================================
// NORMALIZE FAQ DATA
// ==========================================

const normalizeFaq = (item, index) => {
  const rawLanguages =
    item.languages ?? item.language ?? [];

  const languages = (
    Array.isArray(rawLanguages)
      ? rawLanguages
      : [rawLanguages]
  )
    .map((language) =>
      typeof language === "string"
        ? language
        : language?.code ?? language?.name
    )
    .filter(Boolean);

  const rawAnswer =
    item.answer ??
    item.description ??
    item.content ??
    "";

  const answer =
    typeof rawAnswer === "string"
      ? rawAnswer
      : "";

  const rawStatus =
    item.status ??
    (item.isPublished === true
      ? "Published"
      : item.isPublished === false
      ? "Draft"
      : "—");

  const status =
    typeof rawStatus === "string"
      ? rawStatus.charAt(0).toUpperCase() +
        rawStatus.slice(1).toLowerCase()
      : "—";

  const category =
    typeof item.category === "string"
      ? item.category
      : item.category?.name ??
        item.categoryName ??
        "Uncategorized";

  return {
    ...item,

    // PUBLIC ID FOR EDIT AND DELETE APIs
    publicId:
      item.publicId ??
      item.public_id ??
      item.faqPublicId ??
      null,

    id:
      item.id ??
      item.publicId ??
      item.faq_id ??
      item._id ??
      `faq-${index}`,

    question:
      item.question ??
      item.title ??
      item.heading ??
      "Untitled FAQ",

    detail:
      item.detail ??
      item.summary ??
      answer.slice(0, 80),

    answer,

    category,

    categoryPublicId:
      item.categoryPublicId ??
      item.category?.publicId ??
      "",

    languages,

    extraLanguages:
      item.extraLanguages ?? 0,

    views:
      item.views ??
      item.viewCount ??
      "—",

    helpful:
      item.helpful ??
      item.helpfulPercentage ??
      null,

    status,

    sortOrder:
      item.sortOrder ??
      item.displayOrder ??
      index + 1,

    displayOrder:
      item.displayOrder ??
      item.sortOrder ??
      index + 1,

    featured:
      item.featured ?? false,

    lastEditedBy:
      item.lastEditedBy ?? "—",

    lastEditedAt:
      item.lastEditedAt ??
      item.updatedAt ??
      "—",
  };
};

// ==========================================
// EXISTING CHART DATA
// ==========================================

const viewsGrowth = [
  { week: "Week 01", value: 40 },
  { week: "", value: 55 },
  { week: "Week 02", value: 38 },
  { week: "", value: 62 },
  { week: "Week 03", value: 58 },
  { week: "", value: 78 },
  { week: "Week 04", value: 92 },
];

const keywords = [
  {
    label: "RECHARGE",
    hits: "82,412",
    percent: 92,
    color: "#4F46E5",
  },
  {
    label: "WALLET",
    hits: "64,120",
    percent: 72,
    color: "#374151",
  },
  {
    label: "REFUND",
    hits: "32,900",
    percent: 42,
    color: "#C2410C",
  },
  {
    label: "RJ",
    hits: "28,500",
    percent: 36,
    color: "#4B5563",
  },
];

// ==========================================
// COMMON CARD
// ==========================================

const Card = ({ className = "", children }) => (
  <div
    className={`rounded-xl border border-gray-200 bg-white ${className}`}
  >
    {children}
  </div>
);

// ==========================================
// STAT CARD
// ==========================================

const StatCard = ({
  label,
  value,
  sub,
  subTone = "neutral",
  icon,
  iconTone = "purple",
  progress,
}) => {
  const iconTones = {
    purple: "bg-indigo-50 text-indigo-500",
    green: "bg-emerald-50 text-emerald-500",
    amber: "bg-amber-50 text-amber-500",
  };

  return (
    <Card className="px-4 py-4">
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-medium tracking-wide text-gray-400">
          {label}
        </p>

        {icon && (
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
              iconTones[iconTone]
            }`}
          >
            {icon}
          </div>
        )}
      </div>

      <p className="mt-2 text-xl font-semibold text-gray-900">
        {value}
      </p>

      {sub && (
        <p
          className={`mt-1 text-xs font-medium ${
            subTone === "success"
              ? "text-emerald-600"
              : "text-gray-400"
          }`}
        >
          {sub}
        </p>
      )}

      {progress != null && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-emerald-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </Card>
  );
};

// ==========================================
// CATEGORY ROW
// ==========================================

const CategoryRow = ({
  icon,
  label,
  count,
  active,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${
      active
        ? "bg-indigo-50 font-medium text-indigo-600"
        : "text-gray-600 hover:bg-gray-50"
    }`}
  >
    <span className="flex items-center gap-2">
      <span
        className={
          active
            ? "text-indigo-500"
            : "text-gray-400"
        }
      >
        {icon}
      </span>

      {label}
    </span>

    <span
      className={
        active
          ? "text-indigo-500"
          : "text-gray-400"
      }
    >
      {count}
    </span>
  </button>
);

// ==========================================
// PILL
// ==========================================

const Pill = ({
  children,
  tone = "gray",
}) => {
  const tones = {
    green: "bg-emerald-50 text-emerald-600",
    yellow: "bg-amber-50 text-amber-600",
    gray: "bg-gray-100 text-gray-500",
  };

  return (
    <span
      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold tracking-wide ${
        tones[tone]
      }`}
    >
      {children}
    </span>
  );
};

// ==========================================
// LANGUAGE BADGE
// ==========================================

const LangBadge = ({ children }) => (
  <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600">
    {children}
  </span>
);

// ==========================================
// STATUS DOT
// ==========================================

const StatusDot = ({ status }) => (
  <span className="flex items-center gap-1.5 text-sm text-gray-700">
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        status === "Published"
          ? "bg-emerald-500"
          : status === "Draft"
          ? "bg-amber-400"
          : "bg-gray-300"
      }`}
    />

    {status}
  </span>
);

// ==========================================
// KEYWORD BAR
// ==========================================

const KeywordBar = ({
  label,
  hits,
  percent,
  color,
}) => (
  <div>
    <div className="mb-1 flex items-center justify-between text-xs">
      <span className="font-semibold tracking-wide text-gray-700">
        {label}
      </span>

      <span className="text-gray-400">
        {hits} HITS
      </span>
    </div>

    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
      <div
        className="h-full rounded-full"
        style={{
          width: `${percent}%`,
          backgroundColor: color,
        }}
      />
    </div>
  </div>
);

// ==========================================
// MAIN FAQ COMPONENT
// ==========================================

const FAQ = () => {
  const dispatch = useDispatch();

  // ==========================================
  // REDUX DATA
  // ==========================================

  const {
    faqData: apiResponse,
    loading,
    error,
    addedCategories = [],

    // DELETE REDUX STATE
    deleteLoading = false,
    deleteSuccess = false,
    deleteError = null,
    deleteMessage = "",
    deletedPublicId = null,
    deletingPublicId = null,
  } = useSelector((state) => state.faq);

  // ==========================================
  // EXISTING STATES
  // ==========================================

  const [selectedFAQ, setSelectedFAQ] =
    useState(null);

  const [editingFAQ, setEditingFAQ] =
    useState(null);

  const [activeCategory, setActiveCategory] =
    useState("all");

  const [selectedRows, setSelectedRows] =
    useState([]);

  const [page, setPage] = useState(1);

  const [previewMode, setPreviewMode] =
    useState("web");

  const [localEdits, setLocalEdits] =
    useState({});

  const [isAddFaqOpen, setIsAddFaqOpen] =
    useState(false);

  const [
    isAddCategoryOpen,
    setIsAddCategoryOpen,
  ] = useState(false);

  // ==========================================
  // GET FAQ API
  // ==========================================

  useEffect(() => {
    dispatch(faqFetchRequest());
  }, [dispatch]);

  // ==========================================
  // DELETE API RESPONSE HANDLING
  // ==========================================

  useEffect(() => {
    if (!deleteSuccess) {
      return;
    }

    // SHOW BACKEND SUCCESS MESSAGE
    window.alert(
      deleteMessage || "FAQ deleted successfully"
    );

    // CLEAR SELECTED ROWS
    setSelectedRows([]);

    // CLOSE DETAILS MODAL FOR DELETED FAQ
    setSelectedFAQ((current) => {
      if (
        current &&
        String(current.publicId) ===
          String(deletedPublicId)
      ) {
        return null;
      }

      return current;
    });

    // CLOSE EDIT FORM IF SAME FAQ
    setEditingFAQ((current) => {
      if (
        current &&
        String(current.publicId) ===
          String(deletedPublicId)
      ) {
        return null;
      }

      return current;
    });

    // REFRESH FAQ RECORDS FROM BACKEND
    dispatch(faqFetchRequest());

    // RESET DELETE STATUS
    dispatch(faqDeleteReset());
  }, [
    deleteSuccess,
    deleteMessage,
    deletedPublicId,
    dispatch,
  ]);

  // ==========================================
  // DELETE API ERROR HANDLING
  // ==========================================

  useEffect(() => {
    if (!deleteError) {
      return;
    }

    window.alert(
      typeof deleteError === "string"
        ? deleteError
        : "Failed to delete FAQ"
    );

    dispatch(faqDeleteReset());
  }, [deleteError, dispatch]);

  // ==========================================
  // NORMALIZE FAQ DATA
  // ==========================================

  const faqData = useMemo(() => {
    const records =
      extractFaqItems(apiResponse);

    return records.map((item, index) => {
      const normalized =
        normalizeFaq(item, index);

      return {
        ...normalized,
        ...(localEdits[
          String(normalized.id)
        ] ?? {}),
      };
    });
  }, [apiResponse, localEdits]);

  // ==========================================
  // DYNAMIC CATEGORIES FROM REDUX
  // ==========================================

  const sidebarCategories = useMemo(() => {
    const existingNames = new Set(
      categories.map((item) =>
        item.label.toLowerCase()
      )
    );

    const newCategories = addedCategories
      .filter((item) =>
        item.name?.trim()
      )
      .filter(
        (item) =>
          !existingNames.has(
            item.name.trim().toLowerCase()
          )
      )
      .map((item, index) => ({
        key: `custom-${
          item.publicId ??
          item.id ??
          item._id ??
          index
        }`,

        label: item.name.trim(),

        icon: (
          <BookOpen className="h-4 w-4" />
        ),

        publicId:
          item.publicId ??
          item.categoryPublicId ??
          item.id ??
          item._id ??
          null,

        sortOrder: Number(
          item.sortOrder ?? 999
        ),
      }))
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder
      );

    return [
      ...categories,
      ...newCategories,
    ];
  }, [addedCategories]);

  // ==========================================
  // CATEGORY OPTIONS FOR ADD FAQ
  // ==========================================

  const categoryOptions = useMemo(() => {
    const uniqueCategories = new Map();

    faqData.forEach((item) => {
      if (item.categoryPublicId) {
        uniqueCategories.set(
          String(item.categoryPublicId),
          {
            publicId:
              item.categoryPublicId,
            name: item.category,
          }
        );
      }
    });

    addedCategories.forEach((item) => {
      const publicId =
        item.publicId ??
        item.categoryPublicId ??
        item.id ??
        item._id;

      if (publicId && item.name) {
        uniqueCategories.set(
          String(publicId),
          {
            publicId,
            name: item.name,
          }
        );
      }
    });

    return Array.from(
      uniqueCategories.values()
    );
  }, [faqData, addedCategories]);

  // ==========================================
  // CATEGORY FILTER
  // ==========================================

  const filteredFaqs = useMemo(() => {
    if (activeCategory === "all") {
      return faqData;
    }

    const selectedCategory =
      sidebarCategories.find(
        (item) =>
          item.key === activeCategory
      );

    if (!selectedCategory) {
      return [];
    }

    return faqData.filter((item) => {
      const sameCategoryName =
        item.category
          ?.trim()
          .toLowerCase() ===
        selectedCategory.label.toLowerCase();

      const sameCategoryId =
        selectedCategory.publicId &&
        String(item.categoryPublicId) ===
          String(
            selectedCategory.publicId
          );

      return (
        sameCategoryName ||
        sameCategoryId
      );
    });
  }, [
    activeCategory,
    faqData,
    sidebarCategories,
  ]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const pageSize = 10;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredFaqs.length / pageSize)
  );

  // ENSURE CURRENT PAGE IS VALID AFTER DELETE
  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedFaqs = useMemo(() => {
    const startIndex =
      (page - 1) * pageSize;

    return filteredFaqs.slice(
      startIndex,
      startIndex + pageSize
    );
  }, [filteredFaqs, page]);

  // ==========================================
  // CATEGORY COUNT
  // ==========================================

  const getCategoryCount = (key) => {
    if (key === "all") {
      return faqData.length;
    }

    const category =
      sidebarCategories.find(
        (item) => item.key === key
      );

    if (!category) {
      return 0;
    }

    return faqData.filter((item) => {
      const sameCategoryName =
        item.category
          ?.trim()
          .toLowerCase() ===
        category.label.toLowerCase();

      const sameCategoryId =
        category.publicId &&
        String(item.categoryPublicId) ===
          String(category.publicId);

      return (
        sameCategoryName ||
        sameCategoryId
      );
    }).length;
  };

  // ==========================================
  // DASHBOARD COUNTS
  // ==========================================

  const publishedCount = faqData.filter(
    (item) =>
      item.status === "Published"
  ).length;

  const draftCount = faqData.filter(
    (item) =>
      item.status === "Draft"
  ).length;

  const totalCategories = new Set(
    [
      ...faqData.map((item) =>
        item.category
          ?.trim()
          .toLowerCase()
      ),

      ...sidebarCategories
        .filter(
          (item) =>
            item.key !== "all"
        )
        .map((item) =>
          item.label.toLowerCase()
        ),
    ].filter(Boolean)
  ).size;

  const totalLanguages = new Set(
    faqData.flatMap(
      (item) => item.languages
    )
  ).size;

  // ==========================================
  // EDIT FAQ HANDLER
  // ==========================================

  const handleEditFaq = (row) => {
    if (
      row.publicId === null ||
      row.publicId === undefined ||
      row.publicId === ""
    ) {
      window.alert(
        "Public ID is missing for this FAQ."
      );

      return;
    }

    // OPEN EXISTING EDIT FORM
    setEditingFAQ(row);
  };

  // ==========================================
  // DELETE FAQ HANDLER - REDUX SAGA
  // ==========================================

  const handleDeleteFaq = (row) => {
    if (deleteLoading) {
      return;
    }

    const publicId = row.publicId;

    if (
      publicId === null ||
      publicId === undefined ||
      publicId === ""
    ) {
      window.alert(
        "Public ID is missing for this FAQ. Cannot delete."
      );

      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${row.question}"?`
    );

    if (!confirmed) {
      return;
    }

    // SEND SELECTED FAQ PUBLIC ID TO BACKEND
    dispatch(faqDeleteRequest(publicId));
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const faqColumns = [
    {
      key: "question",
      label: "Question",
      width: "2fr",

      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800">
            {row.question}
          </p>

          <p className="text-xs text-gray-400">
            {row.detail}
          </p>
        </div>
      ),
    },

    {
      key: "category",
      label: "Category",
      width: "1fr",

      render: (row) => (
        <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
          {row.category}
        </span>
      ),
    },

    {
      key: "language",
      label: "Language",
      width: "1fr",

      render: (row) => (
        <div className="flex items-center gap-1">
          {row.languages.map(
            (language, index) => (
              <LangBadge
                key={`${language}-${index}`}
              >
                {language}
              </LangBadge>
            )
          )}

          {row.extraLanguages > 0 && (
            <LangBadge>
              +{row.extraLanguages}
            </LangBadge>
          )}
        </div>
      ),
    },

    {
      key: "views",
      label: "Views",
      width: "90px",
      align: "right",

      render: (row) => (
        <span className="text-gray-600">
          {row.views}
        </span>
      ),
    },

    {
      key: "helpful",
      label: "Helpful %",
      width: "90px",
      align: "center",

      render: (row) =>
        row.status === "Draft" ||
        row.helpful == null ? (
          <span className="text-xs italic text-gray-400">
            Pending data
          </span>
        ) : (
          <span className="border-b-2 border-emerald-500 pb-0.5 text-sm font-semibold text-emerald-600">
            {row.helpful}
          </span>
        ),
    },

    {
      key: "status",
      label: "Status",
      width: "110px",

      render: (row) => (
        <StatusDot
          status={row.status}
        />
      ),
    },

    // ======================================
    // EDIT + DELETE ACTION BUTTONS
    // ======================================

    {
      key: "actions",
      label: "Actions",
      width: "140px",
      align: "right",

      render: (row) => (
        <div className="flex items-center justify-end gap-2">

          {/* EXISTING EDIT BUTTON */}
          <button
            type="button"
            title="Edit FAQ"
            aria-label={`Edit ${row.question}`}
            onClick={(event) => {
              event.stopPropagation();
              handleEditFaq(row);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-50 text-indigo-600 transition-colors hover:bg-indigo-100"
          >
            <Pencil className="h-4 w-4" />
          </button>

          {/* DELETE BUTTON - BACKEND API */}
          <button
            type="button"
            title="Delete FAQ"
            aria-label={`Delete ${row.question}`}
            disabled={deleteLoading}
            onClick={(event) => {
              event.stopPropagation();
              handleDeleteFaq(row);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-red-500 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleteLoading &&
            String(deletingPublicId) ===
              String(row.publicId) ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>

        </div>
      ),
    },
  ];

  // ==========================================
  // EXISTING FAQ MODELBOX SAVE
  // ==========================================

  const updateFaq = (
    updatedFAQ,
    status
  ) => {
    if (!updatedFAQ) {
      return;
    }

    setLocalEdits((current) => ({
      ...current,

      [String(updatedFAQ.id)]: {
        ...updatedFAQ,
        status,
      },
    }));

    setSelectedFAQ(null);
  };

  // ==========================================
  // ADD FAQ HANDLERS
  // ==========================================

  const handleOpenAddFaq = () => {
    setIsAddFaqOpen(true);
  };

  const handleCloseAddFaq = () => {
    setIsAddFaqOpen(false);
  };

  const handleFaqAdded = () => {
    setIsAddFaqOpen(false);

    setActiveCategory("all");

    setPage(1);

    setSelectedRows([]);

    dispatch(faqFetchRequest());
  };

  // ==========================================
  // ADD CATEGORY HANDLERS
  // ==========================================

  const handleOpenAddCategory = () => {
    setIsAddCategoryOpen(true);
  };

  const handleCloseAddCategory = () => {
    setIsAddCategoryOpen(false);
  };

  const handleCategoryAdded = () => {
    setIsAddCategoryOpen(false);

    setActiveCategory("all");

    setPage(1);

    setSelectedRows([]);
  };

  // ==========================================
  // EDIT FORM CLOSE HANDLER
  // ==========================================

  const handleCloseEditFaq = () => {
    setEditingFAQ(null);
  };

  // ==========================================
  // EDIT SUCCESS HANDLER
  // ==========================================

  const handleEditFaqSaved = () => {
    setEditingFAQ(null);

    setLocalEdits({});

    setSelectedRows([]);

    dispatch(faqFetchRequest());
  };

  // ==========================================
  // MAIN RETURN
  // ==========================================

  return (
    <>
      <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">

        {/* ====================================
            PAGE HEADER
        ==================================== */}

        <div className="mb-5 flex items-center justify-between">

          <h1 className="text-lg font-semibold text-gray-900">
            FAQ Overview
          </h1>

          <div className="flex items-center gap-2">

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Advanced Filters
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <Upload className="h-4 w-4" />
              Export
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3.5 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-100"
            >
              <ExternalLink className="h-4 w-4" />
              Preview Help Center
            </button>

          </div>

        </div>

        {/* ====================================
            FIRST STAT CARDS
        ==================================== */}

        <div className="mb-3 grid grid-cols-4 gap-4">

          <StatCard
            label="TOTAL FAQS"
            value={faqData.length}
            icon={
              <BookOpen className="h-3.5 w-3.5" />
            }
            iconTone="purple"
          />

          <StatCard
            label="PUBLISHED"
            value={publishedCount}
            sub={
              faqData.length
                ? `${Math.round(
                    (publishedCount /
                      faqData.length) *
                      100
                  )}% of total content`
                : "0% of total content"
            }
            icon={
              <CheckCircle2 className="h-3.5 w-3.5" />
            }
            iconTone="green"
          />

          <StatCard
            label="DRAFTS"
            value={draftCount}
            icon={
              <FileEdit className="h-3.5 w-3.5" />
            }
            iconTone="amber"
          />

          <StatCard
            label="CATEGORIES"
            value={totalCategories}
            sub="Active main modules"
            icon={
              <Network className="h-3.5 w-3.5" />
            }
            iconTone="purple"
          />

        </div>

        {/* ====================================
            SECOND STAT CARDS
        ==================================== */}

        <div className="mb-5 grid grid-cols-4 gap-4">

          <StatCard
            label="LANGUAGES"
            value={totalLanguages}
            sub="Multi-region support"
            icon={
              <Globe className="h-3.5 w-3.5" />
            }
            iconTone="purple"
          />

          <StatCard
            label="TOTAL VIEWS"
            value="1.24M"
            sub="+4.2% week-on-week"
            subTone="success"
            icon={
              <Eye className="h-3.5 w-3.5" />
            }
            iconTone="purple"
          />

          <StatCard
            label="HELPFUL VOTES"
            value="94.8k"
            sub="98.1% interactions total"
            icon={
              <ThumbsUp className="h-3.5 w-3.5" />
            }
            iconTone="purple"
          />

          <StatCard
            label="AVG HELPFULNESS"
            value="96.2%"
            icon={
              <ShieldCheck className="h-3.5 w-3.5" />
            }
            iconTone="green"
            progress={96.2}
          />

        </div>

        {/* ====================================
            CATEGORIES + FAQ TABLE
        ==================================== */}

        <div className="mb-5 grid grid-cols-4 gap-5">

          {/* ====================================
              CATEGORIES CARD
          ==================================== */}

          <Card className="px-3 py-4">

            <div className="mb-1 flex items-center justify-between px-2">

              <h3 className="text-sm font-semibold text-gray-800">
                Categories
              </h3>

              <button
                type="button"
                onClick={handleOpenAddCategory}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                aria-label="Add category"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>

            </div>

            <div className="space-y-0.5">

              {sidebarCategories.map(
                (category) => (
                  <CategoryRow
                    key={category.key}
                    icon={category.icon}
                    label={category.label}
                    count={getCategoryCount(
                      category.key
                    )}
                    active={
                      activeCategory ===
                      category.key
                    }
                    onClick={() => {
                      setActiveCategory(
                        category.key
                      );

                      setPage(1);

                      setSelectedRows([]);
                    }}
                  />
                )
              )}

            </div>

          </Card>

          {/* ====================================
              FAQ TABLE CARD
          ==================================== */}

          <Card className="col-span-3 px-5 py-4">

            <div className="mb-1 flex items-center justify-between">

              <div className="flex items-center gap-2">

                <h3 className="text-sm font-semibold text-gray-800">
                  FAQ Records
                </h3>

                <Pill tone="green">
                  LIVE
                </Pill>

                <Pill tone="yellow">
                  REVIEW
                </Pill>

              </div>

              <button
                type="button"
                onClick={handleOpenAddFaq}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add FAQ
              </button>

            </div>

            {/* LOADING */}

            {loading && (
              <div className="py-4 text-center text-sm text-gray-500">
                Loading FAQs...
              </div>
            )}

            {/* ERROR */}

            {error && (
              <div className="py-4 text-center text-sm text-red-500">
                {typeof error === "string"
                  ? error
                  : "Failed to fetch FAQ records"}
              </div>
            )}

            {/* EMPTY DATA */}

            {!loading &&
              !error &&
              filteredFaqs.length === 0 && (
                <div className="py-4 text-center text-sm text-gray-500">
                  No FAQ records found
                </div>
              )}

            {/* ====================================
                EXISTING DATA TABLE
            ==================================== */}

            <DataTable
              columns={faqColumns}
              data={
                loading || error
                  ? []
                  : paginatedFaqs
              }
              rowKey="id"
              selectable
              selectedRows={selectedRows}
              onSelectRows={setSelectedRows}
              onRowClick={(row) =>
                setSelectedFAQ(row)
              }
              bordered={false}
              stickyHeader={false}
              className="mt-2"
            />

            {/* ====================================
                EXISTING PAGINATION
            ==================================== */}

            <TablePagination
              page={page}
              pageSize={pageSize}
              totalItems={
                filteredFaqs.length
              }
              onPageChange={setPage}
              className="!px-0"
            />

          </Card>

        </div>

        {/* ====================================
            CHARTS
        ==================================== */}

        <div className="mb-5 grid grid-cols-2 gap-5">

          {/* FAQ VIEWS GROWTH */}

          <Card className="px-5 pb-3 pt-4">

            <div className="flex items-center justify-between">

              <h3 className="text-sm font-semibold text-gray-800">
                FAQ Views Growth
              </h3>

              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-500">
                Last 30 Days
              </span>

            </div>

            <div className="mt-4 h-44">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={viewsGrowth}
                  barCategoryGap="30%"
                >

                  <XAxis
                    dataKey="week"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: "#9CA3AF",
                    }}
                    interval={0}
                  />

                  <Tooltip
                    cursor={{
                      fill:
                        "rgba(79,70,229,0.06)",
                    }}
                    formatter={(value) => [
                      value,
                      "Views index",
                    ]}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      border:
                        "1px solid #E5E7EB",
                    }}
                  />

                  <Bar
                    dataKey="value"
                    radius={[4, 4, 0, 0]}
                  >

                    {viewsGrowth.map(
                      (entry, index) => (
                        <Cell
                          key={`${entry.week}-${index}`}
                          fill={
                            index ===
                            viewsGrowth.length - 1
                              ? "#4F46E5"
                              : "#C7C3F5"
                          }
                        />
                      )
                    )}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            </div>

          </Card>

          {/* TOP SEARCHED KEYWORDS */}

          <Card className="px-5 pb-4 pt-4">

            <div className="flex items-center justify-between">

              <h3 className="text-sm font-semibold text-gray-800">
                Top Searched Keywords
              </h3>

              <span className="text-[11px] italic text-gray-400">
                Real-time intent
              </span>

            </div>

            <div className="mt-4 space-y-4">

              {keywords.map((keyword) => (
                <KeywordBar
                  key={keyword.label}
                  {...keyword}
                />
              ))}

            </div>

          </Card>

        </div>

        {/* ====================================
            HELP CENTER RENDERING
        ==================================== */}

        <Card className="px-5 py-4">

          <div className="flex items-center justify-between">

            <div>

              <h3 className="text-sm font-semibold text-gray-800">
                Help Center Rendering
              </h3>

              <p className="text-xs text-gray-400">
                Live preview across multiple touchpoints
              </p>

            </div>

            <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">

              <button
                type="button"
                onClick={() =>
                  setPreviewMode("web")
                }
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                  previewMode === "web"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-gray-500"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Web View
              </button>

              <button
                type="button"
                onClick={() =>
                  setPreviewMode("mobile")
                }
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                  previewMode === "mobile"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-gray-500"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile App
              </button>

            </div>

          </div>

          <div className="mt-4 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4">

            <div className="rounded-lg border border-gray-200 bg-white shadow-sm">

              {/* BROWSER HEADER */}

              <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-2.5">

                <div className="flex items-center gap-1.5">

                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />

                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />

                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />

                </div>

                <div className="flex-1 rounded-md bg-gray-50 px-3 py-1 text-xs text-gray-400">
                  help.lokalfrnd.com/wallet-recharge
                </div>

              </div>

              {/* HELP CENTER PREVIEW */}

              <div className="px-6 py-5">

                <div className="flex items-center justify-between border-b border-gray-100 pb-3">

                  <span className="text-base font-bold text-indigo-600">
                    LokalFrnd Help
                  </span>

                  <div className="flex items-center gap-5 text-xs font-medium text-gray-500">

                    <span>
                      Categories
                    </span>

                    <span>
                      Submit Ticket
                    </span>

                    <span>
                      Contact
                    </span>

                  </div>

                </div>

                <h1 className="mt-4 text-xl font-bold text-gray-900">
                  How to recharge my wallet?
                </h1>

                <div className="mt-1.5 flex items-center gap-4 text-xs text-gray-400">

                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Updated 2 days ago
                  </span>

                  <span className="flex items-center gap-1">
                    <BookOpenText className="h-3.5 w-3.5" />
                    3 min read
                  </span>

                </div>

                <div className="mt-4 border-t border-gray-100 pt-4">

                  <p className="text-sm leading-relaxed text-gray-600">
                    To recharge your LokalFrnd wallet,
                    follow these simple steps to ensure
                    your coins are credited instantly.
                    We support UPI, Credit/Debit Cards,
                    and Net Banking across all major regions.
                  </p>

                  <ol className="mt-4 space-y-2 text-sm leading-relaxed text-gray-700">

                    <li>
                      1. Open the{" "}
                      <span className="font-semibold text-gray-900">
                        LokalFrnd App
                      </span>{" "}
                      and navigate to your{" "}
                      <span className="font-semibold text-gray-900">
                        Profile
                      </span>
                      .
                    </li>

                    <li>
                      2. Tap on the{" "}
                      <span className="font-medium text-indigo-600">
                        Wallet Icon
                      </span>{" "}
                      in the top right corner.
                    </li>

                    <li>
                      3. Select your desired coin package
                      or enter a custom amount.
                    </li>

                    <li>
                      4. Complete the transaction using
                      our secure payment gateway.
                    </li>

                  </ol>

                  <div className="mt-4 rounded-lg border-l-4 border-indigo-500 bg-gray-50 px-4 py-3 text-sm italic text-gray-600">
                    Tip: Recharging during "Happy Hour"
                    (6PM-8PM) grants an additional 5%
                    bonus coins!
                  </div>

                  <div className="mt-5 rounded-lg bg-gray-50 px-4 py-4 text-center">

                    <p className="text-sm font-semibold text-gray-800">
                      Was this article helpful?
                    </p>

                    <div className="mt-3 flex items-center justify-center gap-3">

                      <button
                        type="button"
                        className="rounded-lg border border-gray-200 bg-white px-5 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                      >
                        Yes
                      </button>

                      <button
                        type="button"
                        className="rounded-lg border border-gray-200 bg-white px-5 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                      >
                        No
                      </button>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </Card>

      </div>

      {/* ====================================
          ADD CATEGORY MODAL
      ==================================== */}

      <FaqCategoriesAddfrom
        isOpen={isAddCategoryOpen}
        onClose={handleCloseAddCategory}
        onSaved={handleCategoryAdded}
      />

      {/* ====================================
          ADD FAQ MODAL
      ==================================== */}

      <FaqAddfrom
        isOpen={isAddFaqOpen}
        onClose={handleCloseAddFaq}
        onSaved={handleFaqAdded}
        categoryOptions={categoryOptions}
      />

      {/* ====================================
          EXISTING EDIT FAQ FORM
      ==================================== */}

      <FaqEdit
        isOpen={Boolean(editingFAQ)}
        faq={editingFAQ}
        onClose={handleCloseEditFaq}
        onSaved={handleEditFaqSaved}
      />

      {/* ====================================
          EXISTING FAQ DETAILS MODAL
      ==================================== */}

      <FAQModelbox
        isOpen={Boolean(selectedFAQ)}
        faq={selectedFAQ}
        onClose={() =>
          setSelectedFAQ(null)
        }
        onSaveDraft={(updatedFAQ) =>
          updateFaq(
            updatedFAQ,
            "Draft"
          )
        }
        onPublish={(updatedFAQ) =>
          updateFaq(
            updatedFAQ,
            "Published"
          )
        }
      />

    </>
  );
};

export default FAQ;
