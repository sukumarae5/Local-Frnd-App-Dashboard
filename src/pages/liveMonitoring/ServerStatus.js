import React, { useMemo, useState } from "react";
import useApiHealth from "./useApiHealth";

import {
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Cpu,
  Database,
  Download,
  Gauge,
  MemoryStick,
  Network,
  PhoneCall,
  RefreshCw,
  Server,
  TriangleAlert,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import ServerModelbox from "./ServerModelbox";

const metrics = [
  { label: "API LATENCY", value: "—", suffix: "ms", icon: Gauge, iconClass: "text-indigo-600", type: "latency" },
  { label: "CPU USAGE", value: "—", suffix: "%", icon: Cpu, iconClass: "text-indigo-600", progress: 0 },
  { label: "MEMORY", value: "—", suffix: "%", icon: MemoryStick, iconClass: "text-indigo-600", progress: 0 },
  { label: "DB CONNS", value: "—", icon: Database, iconClass: "text-indigo-600", note: "↗ +12% vs last hr", noteClass: "text-emerald-500" },
  { label: "REDIS HIT", value: "—", suffix: "%", icon: Zap, iconClass: "text-indigo-600" },
  { label: "WEBSOCKETS", value: "—", suffix: "k", icon: Network, iconClass: "text-indigo-600" },
  { label: "WEBRTC CALLS", value: "—", icon: PhoneCall, iconClass: "text-indigo-600" },
  { label: "ERROR RATE", value: "—", suffix: "%", icon: TriangleAlert, iconClass: "text-red-500", note: "-0.02% from peak", noteClass: "text-emerald-500" },
];






const severityStyles = {
  CRITICAL: "bg-red-50 text-red-600",
  WARNING: "bg-amber-50 text-amber-600",
  RESOLVED: "bg-emerald-50 text-emerald-600",
};

const MiniLatencyBars = () => (
  <div className="mt-3 flex h-8 items-end gap-1 overflow-hidden rounded-lg bg-gradient-to-r from-indigo-50 via-violet-50 to-indigo-100 px-2 pb-1">
    {[8, 13, 11, 19, 16, 23, 18, 27, 21, 30].map((height, index) => (
      <span
        key={index}
        className="flex-1 rounded-sm bg-indigo-300/60"
        style={{ height: `${height}px` }}
      />
    ))}
  </div>
);

const MetricCard = ({
  label,
  value,
  suffix,
  icon: Icon,
  iconClass,
  progress,
  note,
  noteClass,
  type,
}) => (
  <article className="min-h-[92px] rounded-xl border border-slate-200 bg-white p-3 shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
    <div className="flex items-center justify-between">
      <p className="text-[10px] font-bold tracking-wide text-slate-700">{label}</p>
      <Icon size={14} className={iconClass} />
    </div>

    <div className="mt-2 flex items-baseline gap-1">
      <span className="text-[13px] font-bold text-slate-900">{value}</span>
      {suffix && <span className="text-[10px] text-slate-500">{suffix}</span>}
    </div>

    {type === "latency" && <MiniLatencyBars />}

    {progress != null && (
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600"
          style={{ width: `${progress}%` }}
        />
      </div>
    )}

    {note && <p className={`mt-2 text-[10px] font-semibold ${noteClass}`}>{note}</p>}
  </article>
);

const StatusDot = ({ status }) => {
  const className =
    status === "healthy"
      ? "bg-emerald-500"
      : status === "warning"
        ? "bg-amber-400"
        : "bg-red-500";

  return <span className={`h-2 w-2 rounded-full ${className}`} />;
};

const ResourceBars = ({ cpu, memory, disk }) => (
  <div className="flex w-[100px] items-center gap-2">
    {[
      { value: cpu, className: "bg-emerald-500" },
      { value: memory, className: "bg-blue-500" },
      { value: disk, className: "bg-amber-400" },
    ].map((item, index) => (
      <div key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${item.className}`}
          style={{ width: `${item.value}%` }}
        />
      </div>
    ))}
  </div>
);

const ServerStatus = () => {
  const { results, history, failed, latency } = useApiHealth();
  const services = results.map((r) => ({ id: r.id, name: r.name, version: `${r.path} · ${r.ms}ms`, status: r.ok ? "healthy" : "warning" }));
  const responseTimeData = history;
  const rpsData = [];
  const nodeData = useMemo(() => [], []);
  const alertData = failed.map((r) => ({
    id: r.id, severity: "CRITICAL", service: r.name, description: `${r.path} returned ${r.code}`,
    duration: "—", action: "Investigate",
  }));

  const [liveRefresh, setLiveRefresh] = useState(true);
  const [lastRefresh, setLastRefresh] = useState("just now");
  const [selectedNode, setSelectedNode] = useState(null);

  const [alertPage, setAlertPage] = useState(1);
  const [alertPageSize, setAlertPageSize] = useState(10);

  const [nodePage, setNodePage] = useState(1);
  const [nodePageSize, setNodePageSize] = useState(10);

  const activeServices = useMemo(
    () => services.filter((service) => service.status === "healthy").length,
    [services]
  );

  const paginatedAlerts = useMemo(() => {
    const start = (alertPage - 1) * alertPageSize;
    return alertData.slice(start, start + alertPageSize);
  }, [alertPage, alertPageSize, alertData]);

  const paginatedNodes = useMemo(() => {
    const start = (nodePage - 1) * nodePageSize;
    return nodeData.slice(start, start + nodePageSize);
  }, [nodePage, nodePageSize, nodeData]);

  const alertColumns = useMemo(
    () => [
      {
        key: "severity",
        label: "Severity",
        width: "140px",
        render: (row) => (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold ${
              severityStyles[row.severity]
            }`}
          >
            {row.severity === "CRITICAL" && <CircleDot size={10} />}
            {row.severity === "WARNING" && <AlertTriangle size={10} />}
            {row.severity === "RESOLVED" && <CheckCircle2 size={10} />}
            {row.severity}
          </span>
        ),
      },
      {
        key: "service",
        label: "Service",
        width: "150px",
        render: (row) => (
          <span className="text-[10px] font-semibold text-slate-800">
            {row.service}
          </span>
        ),
      },
      {
        key: "description",
        label: "Description",
        width: "1.8fr",
        render: (row) => (
          <span className="text-[10px] text-slate-600">{row.description}</span>
        ),
      },
      {
        key: "duration",
        label: "Duration",
        width: "110px",
        render: (row) => (
          <span className="text-[10px] text-slate-500">{row.duration}</span>
        ),
      },
      {
        key: "action",
        label: "Action",
        width: "110px",
        render: (row) => (
          <button
            type="button"
            className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-700"
          >
            {row.action}
          </button>
        ),
      },
    ],
    []
  );

  const nodeColumns = useMemo(
    () => [
      {
        key: "name",
        label: "Node Name",
        width: "1.5fr",
        render: (row) => (
          <span className="text-[10px] font-bold text-indigo-600">
            {row.name}
          </span>
        ),
      },
      {
        key: "region",
        label: "Region",
        width: "1.1fr",
        render: (row) => (
          <span className="text-[10px] text-slate-600">{row.region}</span>
        ),
      },
      {
        key: "ip",
        label: "IP Address",
        width: "1fr",
        render: (row) => (
          <span className="text-[10px] text-slate-600">{row.ip}</span>
        ),
      },
      {
        key: "resources",
        label: "Resources (C/M/D)",
        width: "150px",
        render: (row) => (
          <ResourceBars cpu={row.cpu} memory={row.memory} disk={row.disk} />
        ),
      },
      {
        key: "status",
        label: "Status",
        width: "110px",
        render: (row) => (
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {row.status}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <>
      <main className="min-h-screen bg-[#F8FAFC] p-3 font-sans text-slate-800 sm:p-5 lg:p-6">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setLiveRefresh((value) => !value)}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-bold ${
                liveRefresh
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  liveRefresh ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              LIVE AUTO-REFRESH {liveRefresh ? "ON" : "OFF"}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLastRefresh("just now")}
                className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                <RefreshCw size={13} />
                Refresh Now
              </button>

              <button
                type="button"
                className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                <Download size={13} />
                Export Health
              </button>
            </div>
          </div>

          <section className="rounded-[18px] bg-[#EEF1F7] p-5">
            <div className="flex flex-col gap-4 rounded-[16px] bg-white px-5 py-5 shadow-[0_10px_20px_rgba(15,23,42,0.10)] lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                  <CheckCircle2 size={23} className="text-emerald-500" />
                </span>

                <div>
                  <h1 className="text-[13px] font-bold text-slate-900">
                    All Systems Operational
                  </h1>
                  <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
                    Global infrastructure is stable across all 14 nodes.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 sm:min-w-[310px]">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    Uptime
                  </p>
                  <p className="mt-1 text-[12px] font-bold text-indigo-600">—</p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    Incidents
                  </p>
                  <p className="mt-1 text-[12px] font-bold text-slate-800">{failed.length}</p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    Last Deploy
                  </p>
                  <p className="mt-1 text-[12px] font-bold text-slate-800">
                    24m ago
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {metrics.map((m) => (m.type === "latency" ? { ...m, value: latency ?? "—" } : m)).map((metric) => (
              <MetricCard key={metric.label} {...metric} />
            ))}
          </div>

          <section className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-semibold text-slate-800">
                Service Health Cluster
              </h2>

              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <span className="relative">
                  <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-red-500" />
                  <Server size={13} />
                </span>
                {activeServices} Active Services
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {services.map((service) => (
                <article
                  key={service.id}
                  className={`rounded-lg border bg-white px-3 py-3 shadow-sm ${
                    service.status === "danger"
                      ? "border-l-[3px] border-l-red-500 border-y-slate-200 border-r-slate-200"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[10px] font-medium text-slate-600">
                      {service.name}
                    </p>
                    <StatusDot status={service.status} />
                  </div>

                  <p className="mt-1 truncate text-[7px] text-slate-400">
                    {service.version}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <section className="rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[11px] font-semibold text-slate-800">
                  API Response Time
                </h2>
                <span className="rounded-md bg-slate-50 px-2 py-1 text-[9px] text-slate-500">
                  Last 6 Hours
                </span>
              </div>

              <div className="h-[210px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={responseTimeData}>
                    <CartesianGrid vertical={false} stroke="#EEF2F7" />
                    <XAxis
                      dataKey="time"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 8, fill: "#64748B" }}
                      interval={1}
                    />
                    <YAxis hide />
                    <Tooltip />
                    <Bar
                      dataKey="value"
                      fill="#E3E3FA"
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[11px] font-semibold text-slate-800">
                  Requests Per Second
                </h2>
                <span className="flex items-center gap-1.5 text-[9px] text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-blue-100" />
                  Global RPS
                </span>
              </div>

              <div className="relative h-[165px] overflow-hidden rounded-lg bg-[#F2F4F7]">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[13px] font-semibold text-indigo-300">
                    45.2k
                  </span>
                </div>

                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={rpsData}>
                    <defs>
                      <linearGradient id="rpsFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#CBD5FF" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#CBD5FF" stopOpacity={0.03} />
                      </linearGradient>
                    </defs>

                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#C7D2FE"
                      strokeWidth={1.5}
                      fill="url(#rpsFill)"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-[9px] text-slate-500">Avg RPS</p>
                  <p className="text-[12px] font-bold text-slate-800">42.1k</p>
                </div>

                <div className="text-right">
                  <p className="text-[9px] text-slate-500">Peak RPS</p>
                  <p className="text-[12px] font-bold text-indigo-600">68.4k</p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-5 rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-semibold text-slate-800">
                Real-Time Alerts
              </h2>

              <button
                type="button"
                className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View All History
              </button>
            </div>

            <DataTable
              columns={alertColumns}
              data={paginatedAlerts}
              rowKey="id"
              emptyMessage="No alerts found"
            />

            <TablePagination
              page={alertPage}
              pageSize={alertPageSize}
              totalItems={alertData.length}
              onPageChange={setAlertPage}
              onPageSizeChange={(size) => {
                setAlertPageSize(size);
                setAlertPage(1);
              }}
              pageSizeOptions={[10, 25, 50]}
            />
          </section>

          <section className="mt-5 rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-semibold text-slate-800">
                Node Inventory
              </h2>

              <span className="text-[9px] text-slate-400">
                Last refresh: {lastRefresh}
              </span>
            </div>

            <DataTable
              columns={nodeColumns}
              data={paginatedNodes}
              rowKey="id"
              onRowClick={(row) => setSelectedNode(row)}
              emptyMessage="No nodes found"
            />

            <TablePagination
              page={nodePage}
              pageSize={nodePageSize}
              totalItems={nodeData.length}
              onPageChange={setNodePage}
              onPageSizeChange={(size) => {
                setNodePageSize(size);
                setNodePage(1);
              }}
              pageSizeOptions={[10, 25, 50]}
            />
          </section>
        </div>
      </main>

      <ServerModelbox
        isOpen={Boolean(selectedNode)}
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        onAccessSSH={(node) => {
          console.log("Access SSH terminal:", node);
        }}
        onReboot={(node) => {
          console.log("Reboot instance:", node);
        }}
      />
    </>
  );
};

export default ServerStatus;