import React, { useMemo, useState } from "react";
import {
  Filter, Download, RefreshCw, Users, Clock, ShieldCheck, ShieldX,
  Hourglass, Gauge, ChevronDown, Calendar, Eye, Check,
} from "lucide-react";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import VerificationDetailModal from "../../pages/users/VerificationDatailsModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to verification.service.js        */
/* ------------------------------------------------------------------ */

const statCards = [
  { label: "Total Requests", value: "12,482", badge: "+12%", badgeTone: "text-emerald-600",
    icon: Users, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Pending", value: "482", badge: "New", badgeTone: "bg-violet-100 text-violet-600",
    icon: Clock, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
  { label: "Approved", value: "11,204", badge: "92%", badgeTone: "text-emerald-600",
    icon: ShieldCheck, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
  { label: "Rejected", value: "642", badge: "-3%", badgeTone: "text-rose-600",
    icon: ShieldX, iconBg: "bg-rose-50", iconColor: "text-rose-600" },
  { label: "Expired", value: "154", badge: null,
    icon: Hourglass, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
];

// In a real page this comes from verification.service.js, already
// paginated server-side (page/pageSize as query params, totalItems from
// the response). Flat array here is a stand-in — pagination below is
// wired exactly as it would be against that real response.
//
// The extra fields (location, dob, nationality, expiry, faceMatchPercent,
// ocr, checklist, evidence) back the VerificationDetailModal detail view —
// once verification.service.js returns these for real, nothing here needs
// to change on the modal side, just the source of this array.
const allRequests = [
  {
    name: "Arjun Sharma", id: "LF-89241", avatar: "AS",
    docType: "Aadhaar Card", docId: "XXXX-XXXX-4921",
    submitted: "Oct 24, 2023", time: "14:22 PM",
    status: "Pending Review", statusTone: "bg-violet-100 text-violet-600",
    risk: "Low Risk", riskColor: "#22c55e", riskPercent: 12,
    location: "New Delhi, India", dob: "12 May 1982", nationality: "Indian", expiry: "Lifetime",
    faceMatchPercent: 96,
  },
  {
    name: "Priya Nair", id: "LF-89240", avatar: "PN",
    docType: "PAN Card", docId: "XXXX-XXXX-1187",
    submitted: "Oct 24, 2023", time: "13:05 PM",
    status: "Approved", statusTone: "bg-emerald-100 text-emerald-600",
    risk: "Low Risk", riskColor: "#22c55e", riskPercent: 8,
    location: "Kochi, India", dob: "3 Feb 1990", nationality: "Indian", expiry: "10 Years",
    faceMatchPercent: 94,
  },
  {
    name: "Devika Rao", id: "LF-89239", avatar: "DR",
    docType: "Passport", docId: "XXXX-XXXX-7702",
    submitted: "Oct 23, 2023", time: "18:40 PM",
    status: "Rejected", statusTone: "bg-rose-100 text-rose-600",
    risk: "High Risk", riskColor: "#f43f5e", riskPercent: 76,
    location: "Hyderabad, India", dob: "21 Sep 1995", nationality: "Indian", expiry: "5 Years",
    faceMatchPercent: 41,
  },
];

const statusIconTone = { "Pending Review": "text-violet-500", Approved: "text-emerald-500", Rejected: "text-rose-500" };

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, badge, badgeTone, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
        </div>
        {badge && (
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeTone}`}>
            {badge}
          </span>
        )}
      </div>
      <p className="mt-3 text-sm text-gray-400">{label}</p>
      <p className="text-lg font-bold text-gray-800">{value}</p>
    </div>
  );
}

function SuccessRateCard() {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white shadow-sm">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
        <Gauge className="h-4.5 w-4.5" />
      </div>
      <p className="mt-3 text-sm text-indigo-100">Success Rate</p>
      <p className="text-lg font-bold">98.4%</p>
      <div className="mt-2 h-1 w-full rounded-full bg-white/20">
        <div className="h-1 w-[98%] rounded-full bg-white" />
      </div>
    </div>
  );
}

function FilterSelect({ label, value }) {
  return (
    <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm">
      {label}: <span className="font-medium text-gray-700">{value}</span>
      <ChevronDown className="h-3.5 w-3.5" />
    </button>
  );
}

function RiskBar({ label, color, percent }) {
  return (
    <div className="w-28">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span style={{ color }} className="font-medium">{label}</span>
        <span className="text-gray-400">{percent}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-gray-100">
        <div className="h-1.5 rounded-full" style={{ width: `${percent}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

// Column config for the verification requests DataTable. The action
// column keeps its own onClick handlers (view / approve) — DataTable
// just renders whatever a column returns, so wiring real handlers later
// (open a review modal, call verification.service.approve(row.id))
// doesn't require touching DataTable at all.
//
// "View" and "Approve" both open the same detail modal for now (onOpen is
// passed in from the parent) — approve-from-the-table can call the real
// verification.service.approve(row.id) later without changing this shape.
const buildRequestColumns = (onOpen) => [
  {
    key: "name",
    label: "User",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.avatar}
        </span>
        <div>
          <p className="font-semibold text-gray-700">{row.name}</p>
          <p className="text-xs text-gray-400">ID: {row.id}</p>
        </div>
      </div>
    ),
  },
  {
    key: "docType",
    label: "ID Details",
    render: (row) => (
      <>
        <p className="text-gray-700">{row.docType}</p>
        <p className="text-xs text-gray-400">{row.docId}</p>
      </>
    ),
  },
  {
    key: "submitted",
    label: "Submitted",
    render: (row) => (
      <>
        <p className="text-gray-700">{row.submitted}</p>
        <p className="text-xs text-gray-400">{row.time}</p>
      </>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className={`rounded-full px-3 py-1 text-xs font-medium ${row.statusTone} ${statusIconTone[row.status]}`}>
        {row.status}
      </span>
    ),
  },
  {
    key: "risk",
    label: "Risk Score",
    render: (row) => <RiskBar label={row.risk} color={row.riskColor} percent={row.riskPercent} />,
  },
  {
    key: "action",
    label: "Action",
    render: (row) => (
      <div className="flex items-center gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen(row);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
          aria-label={`View ${row.name}`}
        >
          <Eye className="h-4 w-4" />
        </button>
        <button
          onClick={(e) => e.stopPropagation()}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-emerald-600 hover:bg-emerald-50"
          aria-label={`Approve ${row.name}`}
        >
          <Check className="h-4 w-4" />
        </button>
      </div>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const UserVerification = () => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeRequest, setActiveRequest] = useState(null);

  // Client-side pagination over the mock array — swap for the real
  // verification.service.js call + response.totalItems once it's live.
  const totalItems = allRequests.length;
  const paginatedRequests = useMemo(() => {
    const start = (page - 1) * pageSize;
    return allRequests.slice(start, start + pageSize);
  }, [page, pageSize]);

  const requestColumns = useMemo(() => buildRequestColumns(setActiveRequest), []);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs text-gray-400">
            Dashboard <span className="mx-1">›</span> User Management <span className="mx-1">›</span>
            <span className="font-medium text-gray-700"> User Verification</span>
          </p>
          <h1 className="mt-1 text-xl font-bold text-gray-800">User Verification</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Filter className="h-4 w-4" /> Filter
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Download className="h-4 w-4" /> Export
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <RefreshCw className="h-4 w-4" /> Refresh Data
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map((s) => <StatCard key={s.label} {...s} />)}
        <SuccessRateCard />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
        <span className="text-sm text-gray-400">Filter By:</span>
        <FilterSelect label="Status" value="All" />
        <FilterSelect label="Doc Type" value="All" />
        <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-400 shadow-sm">
          <Calendar className="h-3.5 w-3.5" /> dd-mm-yyyy
        </button>
      </div>

      {/* Table */}
      <DataTable
        columns={requestColumns}
        data={paginatedRequests}
        rowKey="id"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        onRowClick={setActiveRequest}
      />

      {/* Pagination — replaces the old manual "Showing 1-10 of 482" + prev/next buttons */}
      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {/* Detail modal — opens on row click or the row's "View" action */}
      <VerificationDetailModal request={activeRequest} onClose={() => setActiveRequest(null)} />
    </div>
  );
};

export default UserVerification;