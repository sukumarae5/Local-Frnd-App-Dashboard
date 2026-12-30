
import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  AlertCircle,
  Bug,
  CalendarDays,
  CheckCircle2,
  FolderOpen,
  Lightbulb,
  MessageSquare,
  RefreshCw,
  Star,
  Timer,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import TableSearch from "../../components/table/TableSearch";

import {
  feedbackFetchRequest,
  feedbackGetByIdRequest,
  feedbackClearError,
  feedbackClearSuccess,
} from "../../features/Feedback/FeedbackAction";
import FeedbackThread from "./FeedbackThread";

import FeedbackAddfrom from "./FeedbackAddfrom";
import FeedbackEditfrom from "./FeedbackEditfrom";

const PAGE_SIZE = 5;

const DEFAULT_FILTERS = {
  type: "All",
  status: "All",
  priority: "All",
  days: "30",
};

const COLORS = {
  violet: ["bg-violet-50 text-violet-600", "bg-violet-600"],
  purple: ["bg-purple-50 text-purple-600", "bg-purple-600"],
  green: ["bg-emerald-50 text-emerald-500", "bg-emerald-500"],
  yellow: ["bg-amber-50 text-amber-500", "bg-amber-400"],
  indigo: ["bg-indigo-50 text-indigo-500", "bg-indigo-500"],
  red: ["bg-red-50 text-red-500", "bg-red-500"],
  orange: ["bg-orange-50 text-orange-500", "bg-orange-500"],
  blue: ["bg-blue-50 text-blue-500", "bg-blue-500"],
};

const badgeColors = {
  high: "bg-red-50 text-red-600",
  medium: "bg-amber-50 text-amber-600",
  low: "bg-emerald-50 text-emerald-600",
  open: "bg-red-50 text-red-600",
  pending: "bg-red-50 text-red-600",
  in_progress: "bg-amber-50 text-amber-600",
  "in review": "bg-amber-50 text-amber-600",
  resolved: "bg-emerald-50 text-emerald-600",
  closed: "bg-gray-100 text-gray-600",
  bug: "bg-red-50 text-red-600",
  feature: "bg-violet-50 text-violet-600",
  complaint: "bg-orange-50 text-orange-600",
  "ui/ux": "bg-blue-50 text-blue-600",
};

const display = (value) =>
  String(value ?? "—").replace(/_/g, " ");

const idOf = (item) =>
  item?.feedbackId ?? item?.feedback_id ?? item?.id;

const dateOf = (item) =>
  item?.createdAt ?? item?.created_at ?? item?.date ?? null;

const getUserName = (item) =>
  item?.user?.name ??
  item?.user?.fullName ??
  item?.userName ??
  `User #${item?.userId ?? "—"}`;

const getUserEmail = (item) =>
  item?.user?.email ?? item?.email ?? "";

function Badge({ value }) {
  const key = String(value ?? "").toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full px-2 py-1 text-[9px] font-bold capitalize ${
        badgeColors[key] || "bg-gray-100 text-gray-600"
      }`}
    >
      {display(value)}
    </span>
  );
}

function Rating({ value }) {
  return (
    <div className="flex min-w-[80px] gap-0.5">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`h-3.5 w-3.5 ${
            index < Number(value || 0)
              ? "fill-amber-400 text-amber-400"
              : "fill-gray-100 text-gray-200"
          }`}
        />
      ))}
    </div>
  );
}

function Select({ value, onChange, children, label }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-9 w-full rounded-lg border border-gray-200 bg-white px-2 text-[10px] font-medium text-gray-600 outline-none focus:border-violet-400"
    >
      {children}
    </select>
  );
}

function SummaryCard({ card }) {
  const Icon = card.icon;
  const [iconColor, barColor] = COLORS[card.tone];

  return (
    <article className="min-w-0 rounded-xl border border-gray-100 bg-white p-2.5 shadow-sm sm:p-3">
      <div className="flex items-start justify-between gap-1">
        <p className="text-[8px] font-bold uppercase leading-3 text-gray-500">
          {card.title}
        </p>

        <div
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${iconColor}`}
        >
          <Icon className="h-3 w-3" />
        </div>
      </div>

      <p className="mt-1.5 truncate text-sm font-bold text-gray-900 sm:text-lg">
        {card.value}
      </p>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${card.progress}%` }}
        />
      </div>
    </article>
  );
}

const UserFeedback = () => {
  const dispatch = useDispatch();

  const {
    feedbackList = [],
    selectedFeedback = null,
    loading = false,
    error = null,
    success = null,
  } = useSelector((state) => state.feedback ?? {});

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [activeFeedbackId, setActiveFeedbackId] = useState(null);
  const [threadId, setThreadId] = useState(null);
  const [editingFeedback, setEditingFeedback] = useState(null);

  const feedback = useMemo(() => {
    if (!Array.isArray(feedbackList)) return [];

    return feedbackList.map((item) => ({
      ...item,
      id: idOf(item),
    }));
  }, [feedbackList]);

  useEffect(() => {
    dispatch(feedbackFetchRequest());
  }, [dispatch]);

  useEffect(() => {
    if (success === "created") {
      setSearch("");
      setFilters({
        ...DEFAULT_FILTERS,
        days: "all",
      });
      setCurrentPage(1);
      setSelectedIds([]);
    }
  }, [success]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filters]);

  // Keep selected record updated from GET BY ID,
  // but do not remove it when Redux clears the selection.
  useEffect(() => {
    if (
      showEditForm &&
      selectedFeedback &&
      String(idOf(selectedFeedback)) ===
        String(activeFeedbackId)
    ) {
      setEditingFeedback((previous) => ({
        ...previous,
        ...selectedFeedback,
      }));
    }
  }, [
    selectedFeedback,
    activeFeedbackId,
    showEditForm,
  ]);

  const filtered = useMemo(() => {
    return feedback.filter((item) => {
      const query = search.trim().toLowerCase();

      const searchableContent = [
        idOf(item),
        getUserName(item),
        getUserEmail(item),
        item.userId,
        item.type,
        item.category,
        item.subject,
        item.message,
        item.priority,
        item.status,
      ]
        .join(" ")
        .toLowerCase();

      const itemDate = dateOf(item)
        ? new Date(dateOf(item))
        : null;

      const inRange =
        filters.days === "all" ||
        !itemDate ||
        Number.isNaN(itemDate.getTime()) ||
        (
          itemDate.getTime() <= Date.now() &&
          Date.now() - itemDate.getTime() <=
            Number(filters.days) * 86400000
        );

      return (
        (!query || searchableContent.includes(query)) &&
        (filters.type === "All" ||
          String(item.type || "").toLowerCase() ===
            filters.type.toLowerCase()) &&
        (filters.status === "All" ||
          String(item.status || "").toLowerCase() ===
            filters.status.toLowerCase()) &&
        (filters.priority === "All" ||
          String(item.priority || "").toLowerCase() ===
            filters.priority.toLowerCase()) &&
        inRange
      );
    });
  }, [feedback, search, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const page = Math.min(currentPage, totalPages);

  const rows = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const allSelected =
    rows.length > 0 &&
    rows.every((item) => selectedIds.includes(idOf(item)));

  const updateFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const toggleSelection = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const toggleAll = () => {
    setSelectedIds((previous) =>
      allSelected
        ? previous.filter(
            (id) => !rows.some((row) => idOf(row) === id)
          )
        : [...new Set([...previous, ...rows.map(idOf)])]
    );
  };

  const stats = useMemo(() => {
    const count = (condition) =>
      feedback.filter(condition).length;

    const resolved = count(
      (item) =>
        String(item.status).toLowerCase() === "resolved"
    );

    const open = count(
      (item) =>
        !["resolved", "closed"].includes(
          String(item.status).toLowerCase()
        )
    );

    const ratings = feedback
      .map((item) => Number(item.rating))
      .filter(
        (value) =>
          Number.isFinite(value) &&
          value >= 1 &&
          value <= 5
      );

    const averageRating = ratings.length
      ? (
          ratings.reduce((sum, value) => sum + value, 0) /
          ratings.length
        ).toFixed(1)
      : "—";

    const features = count((item) =>
      /feature/i.test(item.type)
    );

    const bugs = count((item) =>
      /bug/i.test(item.type)
    );

    const complaints = count((item) =>
      /complaint/i.test(item.type)
    );

    const percentage = (value) =>
      feedback.length
        ? Math.round((value / feedback.length) * 100)
        : 0;

    const makeCard = (
      title,
      value,
      icon,
      tone,
      progress
    ) => ({
      title,
      value,
      icon,
      tone,
      progress,
    });

    return [
      makeCard(
        "Total Feedback",
        feedback.length,
        MessageSquare,
        "violet",
        100
      ),
      makeCard(
        "Open Tasks",
        open,
        FolderOpen,
        "purple",
        percentage(open)
      ),
      makeCard(
        "Resolved",
        resolved,
        CheckCircle2,
        "green",
        percentage(resolved)
      ),
      makeCard(
        "Avg Rating",
        averageRating,
        Star,
        "yellow",
        ratings.length ? Number(averageRating) * 20 : 0
      ),
      makeCard(
        "Features",
        features,
        Lightbulb,
        "indigo",
        percentage(features)
      ),
      makeCard(
        "Bugs",
        bugs,
        Bug,
        "red",
        percentage(bugs)
      ),
      makeCard(
        "Complaints",
        complaints,
        AlertCircle,
        "orange",
        percentage(complaints)
      ),
      makeCard(
        "Avg Response",
        "N/A",
        Timer,
        "blue",
        0
      ),
    ];
  }, [feedback]);

  const trend = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();

      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));

      const count = feedback.filter((item) => {
        const createdAt = dateOf(item);

        if (!createdAt) return false;

        const created = new Date(createdAt);

        return (
          !Number.isNaN(created.getTime()) &&
          created.toDateString() === date.toDateString()
        );
      }).length;

      return {
        day: date
          .toLocaleDateString("en-US", {
            weekday: "short",
          })
          .toUpperCase(),
        count,
      };
    });
  }, [feedback]);

  const categories = useMemo(() => {
    const counts = feedback.reduce((result, item) => {
      const category = item.category || "Uncategorized";

      result[category] = (result[category] || 0) + 1;

      return result;
    }, {});

    return Object.entries(counts)
      .sort((first, second) => second[1] - first[1])
      .slice(0, 4)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round(
          (count / (feedback.length || 1)) * 100
        ),
      }));
  }, [feedback]);

  const openDetail = (item) => {
    const feedbackId = idOf(item);

    if (feedbackId == null) return;

    dispatch(feedbackClearError());
    dispatch(feedbackClearSuccess());

    // Save row data locally before GET BY ID.
    setEditingFeedback({ ...item });
    setActiveFeedbackId(feedbackId);
    setShowEditForm(true);

    dispatch(feedbackGetByIdRequest(feedbackId));
  };

  const closeEditForm = () => {
    setShowEditForm(false);
    setActiveFeedbackId(null);
    setEditingFeedback(null);
  };

  const handleDelete = (item) => {
    window.alert(
      `Delete API is not configured for feedback #FB-${idOf(item)}.`
    );
  };

  const columns = [
    {
      key: "selection",
      header: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={toggleAll}
          aria-label="Select all feedback"
        />
      ),
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(idOf(row))}
          onChange={() => toggleSelection(idOf(row))}
          aria-label={`Select ${idOf(row)}`}
        />
      ),
    },
    {
      key: "id",
      header: "ID",
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetail(row)}
          className="font-semibold text-violet-600 hover:underline"
        >
          #FB-{idOf(row)}
        </button>
      ),
    },
    {
      key: "user",
      header: "User",
      render: (row) => (
        <div className="flex min-w-[150px] items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[10px] font-bold text-violet-600">
            {getUserName(row).slice(0, 2).toUpperCase()}
          </div>

          <div>
            <p className="text-[11px] font-semibold text-gray-800">
              {getUserName(row)}
            </p>

            <p className="text-[8px] text-gray-400">
              {getUserEmail(row)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <Badge value={row.category || row.type} />
      ),
    },
    {
      key: "subject",
      header: "Subject",
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetail(row)}
          title={row.subject}
          className="max-w-[180px] truncate text-left text-[10px] font-medium text-gray-600 hover:text-violet-600"
        >
          {row.subject || "—"}
        </button>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      render: (row) => <Rating value={row.rating} />,
    },
    {
      key: "priority",
      header: "Priority",
      render: (row) => (
        <Badge value={row.priority} />
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge value={row.status} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Reply"
            aria-label={`Reply to feedback ${idOf(row)}`}
            onClick={(event) => {
              event.stopPropagation();
              setThreadId(idOf(row));
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100"
          >
            <MessageSquare className="h-4 w-4" />
          </button>

          <button
            type="button"
            title="Edit Feedback"
            aria-label={`Edit feedback ${idOf(row)}`}
            onClick={(event) => {
              event.stopPropagation();
              openDetail(row);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 transition hover:bg-violet-100"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            type="button"
            title="Delete Feedback"
            aria-label={`Delete feedback ${idOf(row)}`}
            onClick={(event) => {
              event.stopPropagation();
              handleDelete(row);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-3 sm:p-5 lg:p-6">
      {/* HEADER */}

      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          User Feedback
        </h1>

        <button
          type="button"
          onClick={() => {
            dispatch(feedbackClearError());
            setShowAddForm(true);
          }}
          className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Add Feedback
        </button>
      </div>

      {error && !showAddForm && !showEditForm && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <section className="mb-5 grid grid-cols-4 gap-2 sm:gap-3 xl:grid-cols-8">
        {stats.map((card) => (
          <SummaryCard key={card.title} card={card} />
        ))}
      </section>

      {/* CHARTS */}

      <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <article className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <h2 className="mb-4 text-sm font-bold text-gray-800">
            Feedback Trend
          </h2>

          <div className="flex h-28 items-end justify-between gap-1 sm:h-36 sm:gap-2">
            {trend.map((item, index) => {
              const maximum = Math.max(
                1,
                ...trend.map((value) => value.count)
              );

              const height = Math.max(
                2,
                (item.count / maximum) * 100
              );

              return (
                <div
                  key={index}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                >
                  <div className="flex h-full w-full items-end justify-center">
                    <div
                      title={`${item.day}: ${item.count}`}
                      className={`w-full max-w-5 rounded-t-sm ${
                        index === 5
                          ? "bg-violet-600"
                          : index === 6
                          ? "bg-violet-400"
                          : "bg-violet-100"
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>

                  <span className="mt-2 text-[7px] font-bold text-gray-400">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <h2 className="mb-5 text-sm font-bold text-gray-800">
            Feedback by Category
          </h2>

          <div className="space-y-4">
            {categories.length ? (
              categories.map((category, index) => (
                <div key={category.name}>
                  <div className="mb-1.5 flex justify-between gap-2 text-[9px] font-semibold text-gray-600">
                    <span className="truncate">
                      {category.name}
                    </span>
                    <span>{category.pct}%</span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${
                        [
                          "bg-violet-600",
                          "bg-purple-500",
                          "bg-emerald-500",
                          "bg-red-500",
                        ][index]
                      }`}
                      style={{ width: `${category.pct}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400">
                No category data
              </p>
            )}
          </div>
        </article>
      </section>

      {/* SEARCH AND FILTERS */}

      <section className="mb-5 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_110px_110px]">
          <TableSearch
            value={search}
            onChange={setSearch}
            placeholder="ID, User, Email, Subject..."
            delay={350}
          />

          <Select
            label="Filter by type"
            value={filters.type}
            onChange={(value) =>
              updateFilter("type", value)
            }
          >
            <option value="All">All Types</option>

            {[
              ...new Set(
                feedback
                  .map((item) => item.type)
                  .filter(Boolean)
              ),
            ].map((value) => (
              <option key={value} value={value}>
                {display(value)}
              </option>
            ))}
          </Select>

          <Select
            label="Filter by status"
            value={filters.status}
            onChange={(value) =>
              updateFilter("status", value)
            }
          >
            <option value="All">Status: All</option>

            {[
              ...new Set(
                feedback
                  .map((item) => item.status)
                  .filter(Boolean)
              ),
            ].map((value) => (
              <option key={value} value={value}>
                {display(value)}
              </option>
            ))}
          </Select>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="w-[120px]">
            <Select
              label="Filter by priority"
              value={filters.priority}
              onChange={(value) =>
                updateFilter("priority", value)
              }
            >
              <option value="All">Priority: All</option>

              {["high", "medium", "low"].map((value) => (
                <option key={value} value={value}>
                  Priority: {display(value)}
                </option>
              ))}
            </Select>
          </div>

          <div className="relative w-[130px]">
            <CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />

            <select
              aria-label="Filter by date"
              value={filters.days}
              onChange={(event) =>
                updateFilter("days", event.target.value)
              }
              className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-8 pr-2 text-[10px] text-gray-600"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="all">All Dates</option>
            </select>
          </div>

          <button
            type="button"
            title="Reset filters"
            aria-label="Reset filters"
            onClick={() => {
              setSearch("");
              setFilters(DEFAULT_FILTERS);
              setSelectedIds([]);
              setCurrentPage(1);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => dispatch(feedbackFetchRequest())}
            disabled={loading}
            className="ml-auto text-xs font-semibold text-violet-600 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </section>

      {/* FEEDBACK TABLE */}

      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            <DataTable
              columns={columns}
              data={rows}
              rowKey="id"
              emptyMessage={
                loading
                  ? "Loading feedback..."
                  : "No feedback records found."
              }
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] text-gray-500">
            Showing{" "}
            {filtered.length
              ? (page - 1) * PAGE_SIZE + 1
              : 0}
            -
            {Math.min(page * PAGE_SIZE, filtered.length)}{" "}
            of {filtered.length} feedback records
          </p>

          <TablePagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            compact
          />
        </div>
      </section>

      {/* ADD FEEDBACK MODAL */}

      {showAddForm && (
        <FeedbackAddfrom
          onClose={() => setShowAddForm(false)}
        />
      )}

      {threadId && (
        <FeedbackThread
          id={threadId}
          onClose={() => setThreadId(null)}
          onReplied={() => {}}
        />
      )}

      {/* EDIT FEEDBACK MODAL */}

      {showEditForm && editingFeedback && (
        <FeedbackEditfrom
          feedback={editingFeedback}
          onClose={closeEditForm}
        />
      )}
    </div>
  );
};

export default UserFeedback;
