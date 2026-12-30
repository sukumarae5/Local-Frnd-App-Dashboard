import React, { useMemo, useState } from "react";
import useAllRows from "./useAllRows";
import {
  Filter, Upload, RotateCw, Plus, ChevronRight, Search, ChevronDown,
  Share2, CheckCircle2, Users, Sparkles, Heart, TreePine, Ban, Star,
} from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, Cell } from "recharts";
import DataTable from "../../components/table/DataTable";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to categories.service.js          */
/* ------------------------------------------------------------------ */

// Bar shape below is hand-matched to the reference image (flat then a
// jump to a dark highlighted final bar) — swap for the real
// time-series once categories.service.js returns one.
const newThisMonthTrend = [];

const summaryCards = [
  { label: "Total Categories", value: "—", icon: Share2, iconBg: "bg-indigo-50", iconColor: "text-indigo-600",
    type: "line" },
  { label: "Active", value: "—", icon: CheckCircle2, iconBg: "bg-emerald-50", iconColor: "text-emerald-600",
    type: "note", note: "", noteTone: "text-emerald-600" },
  { label: "RJs Assigned", value: "—", icon: Users, iconBg: "bg-violet-50", iconColor: "text-violet-600",
    type: "note", note: "", noteTone: "text-violet-600" },
  { label: "New This Month", value: "—", icon: Sparkles, iconBg: "bg-amber-50", iconColor: "text-amber-600",
    type: "bar" },
];

const highlightCards = [
  { label: "Most Popular", value: "—", icon: Users, iconColor: "text-blue-500" },
  { label: "Highest Revenue", value: "—", icon: Heart, iconColor: "text-violet-500" },
  { label: "Highest Rated", value: "—", icon: TreePine, iconColor: "text-amber-500" },
  { label: "Inactive Categories", value: "—", icon: Ban, iconColor: "text-rose-500" },
];

// In a real page this comes from categories.service.js, already
// paginated server-side. Flat array here is a stand-in.


/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function SummaryCard({ label, value, icon: Icon, iconBg, iconColor, type, note, noteTone }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
        </div>
        <span className="text-sm text-gray-400">{label}</span>
      </div>
      <p className="mt-3 text-xl font-bold text-gray-800">{value}</p>

      {type === "line" && (
        <div className="mt-2 h-1 w-full rounded-full bg-gray-100">
          <div className="h-1 w-3/4 rounded-full bg-indigo-500" />
        </div>
      )}
      {type === "note" && <p className={`mt-2 text-xs font-medium ${noteTone}`}>{note}</p>}
      {type === "bar" && (
        <div className="mt-2 h-8">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={newThisMonthTrend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Bar dataKey="v" radius={[2, 2, 0, 0]} barSize={8}>
                {newThisMonthTrend.map((_, i) => (
                  <Cell key={i} fill={i === newThisMonthTrend.length - 1 ? "#b45309" : "#fde8c8"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function HighlightCard({ label, value, icon: Icon, iconColor }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-400">{label}</p>
      <div className="mt-2 flex items-center gap-2">
        <Icon className={`h-4 w-4 ${iconColor}`} />
        <p className="text-base font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function FilterSelect({ value }) {
  return (
    <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm">
      {value}
      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
  );
}

function RangeSlider() {
  return (
    <div className="flex min-w-[160px] flex-1 items-center gap-2">
      <span className="whitespace-nowrap text-sm text-gray-500">RJs Range:</span>
      <input
        type="range"
        min={0}
        max={1000}
        defaultValue={350}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-indigo-600"
      />
    </div>
  );
}

function ToggleSwitch({ on }) {
  return (
    <span className={`flex h-5 w-9 items-center rounded-full p-0.5 ${on ? "bg-indigo-600" : "bg-gray-200"}`}>
      <span className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : ""}`} />
    </span>
  );
}

// Column config for the RJ Categories table.
const categoryColumns = [
  {
    key: "icon",
    label: "Icon/Banner",
    render: () => (
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
          <Share2 className="h-4 w-4 text-indigo-500" />
        </span>
        <span className="h-8 w-12 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200" />
      </div>
    ),
  },
  { key: "id", label: "ID", render: (row) => <span className="text-gray-500">{row.id}</span> },
  { key: "name", label: "Name", render: (row) => <span className="font-semibold text-gray-800">{row.name}</span> },
  { key: "assignedRjs", label: "Assigned RJs", render: (row) => <span className="text-gray-700">{row.assignedRjs}</span> },
  { key: "activeUsersOn", label: "Active Users", render: (row) => <ToggleSwitch on={row.activeUsersOn} /> },
  {
    key: "rating",
    label: "Avg Rating",
    render: (row) => (
      <span className="flex items-center gap-1 text-gray-700">
        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {row.rating}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
        {row.status}
      </span>
    ),
  },
  {
    key: "actions",
    label: "Actions",
    render: () => (
      <button className="text-gray-400 hover:text-gray-600" aria-label="Row actions">
        ⋯
      </button>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const RjCategories = () => {
  const reload = 0;
  const { rows } = useAllRows("admin/interest-categories", "items", reload);
  const allCategories = useMemo(() => rows.map((r) => ({
    id: r.displayCode || r.id, name: r.name, status: r.status, rating: r.rating ?? "—",
    assignedRjs: r.rjCount ?? r.assignedRjs ?? "—", activeUsersOn: r.activeUsers ?? "—",
  })), [rows]);

  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return allCategories;
    const q = search.toLowerCase();
    return allCategories.filter((row) =>
      [row.name, row.id].some((field) => field.toLowerCase().includes(q))
    );
  }, [search, allCategories]);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb + header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard <ChevronRight className="h-3 w-3" /> RJ Management <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-indigo-600">RJ Categories</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">RJ Categories</h1>
          <p className="mt-1 max-w-lg text-sm text-gray-400">
            Manage service categories, configure RJ assignments, and monitor business performance
            across different relationship niches.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
              <Filter className="h-4 w-4" /> Filter
            </button>
            <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
              <Upload className="h-4 w-4" /> Export
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
              <RotateCw className="h-4 w-4" />
            </button>
          </div>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <Plus className="h-4 w-4" /> Add New Category
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryCards.map((c) => <SummaryCard key={c.label} {...c} value={{ "Total Categories": rows.length, Active: rows.filter((r) => r.status === "active").length }[c.label] ?? "—"} />)}
      </div>

      {/* Highlight cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {highlightCards.map((c) => <HighlightCard key={c.label} {...c} value={c.label === "Inactive Categories" ? rows.filter((r) => r.status === "inactive").length : "—"} />)}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, or description..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <FilterSelect value="All Status" />
        <FilterSelect value="All Types" />
        <RangeSlider />
      </div>

      {/* Table */}
      <DataTable
        columns={categoryColumns}
        data={filteredCategories}
        rowKey="id"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        emptyMessage="No categories found"
      />
    </div>
  );
};

export default RjCategories;