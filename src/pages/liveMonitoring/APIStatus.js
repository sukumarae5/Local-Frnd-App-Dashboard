import React, { useMemo, useState } from "react";
import {
  Boxes,
  CheckCircle2,
  TriangleAlert,
  Gauge,
  Zap,
  HeartPulse,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import TableSearch from "../../components/table/TableSearch";

// ---- mock data ---------------------------------------------------------

const topStats = [
  {
    label: "Total APIs",
    value: "148",
    icon: Boxes,
    iconBg: "bg-indigo-100 text-indigo-500",
    footer: "+ 4 added this month",
    footerTone: "text-gray-400",
  },
  {
    label: "Healthy",
    value: "143",
    icon: CheckCircle2,
    iconBg: "bg-emerald-100 text-emerald-500",
    progress: 97,
    progressTone: "bg-emerald-500",
  },
  {
    label: "Alerts",
    value: "3",
    icon: TriangleAlert,
    iconBg: "bg-amber-100 text-amber-500",
    footer: "Latency above 500ms",
    footerTone: "text-amber-500",
  },
  {
    label: "Avg Response",
    value: "162ms",
    icon: Gauge,
    iconBg: "bg-sky-100 text-sky-500",
    footer: "12% faster",
    footerTone: "text-emerald-500",
  },
  {
    label: "Req/Sec",
    value: "8.4k",
    icon: Zap,
    iconBg: "bg-violet-100 text-violet-500",
    footer: "Peak: 12.3k",
    footerTone: "text-gray-400",
  },
  {
    label: "Error Rate",
    value: "0.18%",
    icon: HeartPulse,
    iconBg: "bg-pink-100 text-pink-500",
    footer: "Below threshold (0.5%)",
    footerTone: "text-emerald-500",
  },
];

const perfData = [
  { v: 45 }, { v: 60 }, { v: 40 }, { v: 65 }, { v: 50 },
  { v: 70 }, { v: 90 }, { v: 55 }, { v: 40 }, { v: 60 },
  { v: 75 }, { v: 50 }, { v: 65 }, { v: 45 },
];

const microservices = [
  { name: "Auth", latency: "135ms", status: "ok" },
  { name: "User", latency: "45ms", status: "ok" },
  { name: "RJ Engine", latency: "411ms", status: "warning" },
  { name: "Wallet", latency: "159ms", status: "ok" },
];

const activity = [
  {
    type: "DEPLOYMENT",
    tone: "border-emerald-500 text-emerald-600",
    title: "Payment API Deployed",
    detail: "v2.4.1 successful on cluster 4A",
    time: "2m ago",
  },
  {
    type: "INCIDENT",
    tone: "border-amber-500 text-amber-600",
    title: "Wallet API Latency",
    detail: "Increased by 45% in us-east-1",
    time: "15m ago",
  },
  {
    type: "SYSTEM",
    tone: "border-indigo-500 text-indigo-600",
    title: "Auto-Scaling Triggered",
    detail: "Adding 3 nodes to Auth cluster",
    time: "42m ago",
  },
  {
    type: "MAINTENANCE",
    tone: "border-gray-200 text-gray-400",
    title: "DB Vacuum Completed",
    detail: "Production RDS maintenance",
    time: "1h ago",
    muted: true,
  },
];

const endpoints = [
  {
    id: "e1",
    status: "Healthy",
    name: "User Profile Fetch",
    endpoint: "/v1/users/profile",
    service: "User Service",
    method: "GET",
    response: "112ms",
    responseTone: "text-gray-800",
    success: "99.98%",
    successTone: "text-emerald-600",
  },
  {
    id: "e2",
    status: "Slow",
    name: "Recommendation Engine",
    endpoint: "/v2/feeds/personalize",
    service: "RJ Service",
    method: "POST",
    response: "842ms",
    responseTone: "text-amber-500",
    success: "98.40%",
    successTone: "text-emerald-600",
  },
  {
    id: "e3",
    status: "Failed",
    name: "Payment Process",
    endpoint: "/v1/payments/execute",
    service: "Payment Service",
    method: "POST",
    response: "timeout",
    responseTone: "text-red-500 font-medium",
    success: "62.10%",
    successTone: "text-red-500",
  },
];

const statusDot = {
  Healthy: "bg-emerald-500",
  Slow: "bg-amber-500",
  Failed: "bg-red-500",
};
const statusText = {
  Healthy: "text-emerald-600",
  Slow: "text-amber-500",
  Failed: "text-red-500",
};
const methodStyle = {
  GET: "bg-emerald-50 text-emerald-600",
  POST: "bg-indigo-50 text-indigo-600",
};

// ---- small building blocks ---------------------------------------------

function StatCard({ card }) {
  const Icon = card.icon;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-center justify-between">
        <span className={`h-9 w-9 rounded-full flex items-center justify-center ${card.iconBg}`}>
          <Icon size={16} />
        </span>
        <span className="text-xs text-gray-400">{card.label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>

      {card.progress != null && (
        <div className="h-1.5 w-full bg-gray-100 rounded-full mt-3 overflow-hidden">
          <div className={`h-full rounded-full ${card.progressTone}`} style={{ width: `${card.progress}%` }} />
        </div>
      )}

      {card.footer && (
        <p className={`text-[11px] font-medium mt-2 ${card.footerTone}`}>{card.footer}</p>
      )}
    </div>
  );
}

function MicroserviceCard({ ms }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-3 flex-1 min-w-[110px]">
      <div className="flex items-center justify-between">
        <span
          className={`h-1.5 w-1.5 rounded-full ${ms.status === "ok" ? "bg-emerald-500" : "bg-amber-500"}`}
        />
        <span className="text-[11px] text-gray-500">{ms.name}</span>
      </div>
      <p className="text-sm font-bold text-gray-900 mt-1.5">{ms.latency}</p>
      <p className="text-[9px] tracking-wide text-gray-400 mt-0.5">LATENCY</p>
    </div>
  );
}

function ActivityItem({ item }) {
  return (
    <div
      className={`bg-white rounded-xl border-l-[3px] ${item.tone.split(" ")[0]} pl-3 pr-3 py-2.5 ${
        item.muted ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-semibold tracking-wide ${item.tone.split(" ")[1]}`}>
          {item.type}
        </span>
        <span className="text-[10px] text-gray-400">{item.time}</span>
      </div>
      <p className={`text-sm font-semibold mt-0.5 ${item.muted ? "text-gray-400" : "text-gray-900"}`}>
        {item.title}
      </p>
      <p className="text-[11px] text-gray-400 mt-0.5">{item.detail}</p>
    </div>
  );
}

// ---- main component ------------------------------------------------------

export default function APIStatus() {
  // ---- endpoint table state: search / sort / paginate -------------------
  // DataTable/TablePagination/TableSearch only render — this component
  // owns the state and derives what gets passed down, same pattern as
  // the Active Users / Active Calls pages.
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredEndpoints = useMemo(() => {
    const term = search.trim().toLowerCase();
    let rows = !term
      ? endpoints
      : endpoints.filter(
          (e) =>
            e.name.toLowerCase().includes(term) ||
            e.endpoint.toLowerCase().includes(term) ||
            e.service.toLowerCase().includes(term)
        );

    if (sortBy) {
      const dir = sortDirection === "asc" ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name) * dir;
        if (sortBy === "status") return a.status.localeCompare(b.status) * dir;
        return 0;
      });
    }
    return rows;
  }, [search, sortBy, sortDirection]);

  const totalItems = filteredEndpoints.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedEndpoints = filteredEndpoints.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const endpointColumns = [
    {
      key: "status",
      label: "Status",
      width: "100px",
      sortable: true,
      render: (row) => (
        <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${statusText[row.status]}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${statusDot[row.status]}`} />
          {row.status}
        </span>
      ),
    },
    {
      key: "name",
      label: "API Name",
      sortable: true,
      render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
    },
    {
      key: "endpoint",
      label: "Endpoint",
      render: (row) => (
        <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">{row.endpoint}</code>
      ),
    },
    {
      key: "service",
      label: "Service",
      render: (row) => <span className="text-gray-600">{row.service}</span>,
    },
    {
      key: "method",
      label: "Method",
      width: "90px",
      render: (row) => (
        <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${methodStyle[row.method]}`}>
          {row.method}
        </span>
      ),
    },
    {
      key: "response",
      label: "Response",
      width: "90px",
      render: (row) => <span className={row.responseTone}>{row.response}</span>,
    },
    {
      key: "success",
      label: "Success",
      width: "90px",
      render: (row) => <span className={`font-medium ${row.successTone}`}>{row.success}</span>,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f5fa] text-gray-900 p-6 font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* left column */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">API Status</h1>
            <p className="text-xs text-gray-400 mt-1">
              Monitor all backend APIs, microservices, response times, and service health in real time.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {topStats.map((c) => (
              <StatCard key={c.label} card={c} />
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-900">System Performance</h3>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="h-2 w-2 rounded-full bg-indigo-500" /> Response Time
              </span>
            </div>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perfData} barCategoryGap="30%">
                  <Bar dataKey="v" fill="#C7CBF7" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Core Microservices</h3>
            <div className="flex gap-3 flex-wrap">
              {microservices.map((ms) => (
                <MicroserviceCard key={ms.name} ms={ms} />
              ))}
            </div>
          </div>
        </div>

        {/* right column: activity feed */}
        <div className="flex flex-col gap-3">
          {activity.map((item, i) => (
            <ActivityItem key={i} item={item} />
          ))}
        </div>
      </div>

      {/* endpoint monitoring table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mt-4">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
          <h3 className="text-sm font-semibold text-gray-900">Endpoint Monitoring</h3>
          <TableSearch
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search endpoints..."
            className="w-56"
          />
        </div>

        <DataTable
          columns={endpointColumns}
          data={pagedEndpoints}
          rowKey="id"
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSortChange={(key, dir) => {
            setSortBy(key);
            setSortDirection(dir);
          }}
          emptyMessage="No endpoints match your search"
        />

        <TablePagination
          page={safePage}
          pageSize={pageSize}
          totalItems={totalItems}
          onPageChange={setPage}
        onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
        }}
        />
    </div>
    </div>
);
}