import React, { useState } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, Tooltip } from 'recharts';
import {
  SlidersHorizontal, Download, FileText, ChevronDown, X, Calendar,
  AlertTriangle, ShieldAlert, ChevronLeft, ChevronRight, CircleDot,
} from 'lucide-react';

import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';

// ---------- mock data ----------

const statsRow1 = [
  { label: 'Total Rejected', value: '2,650', note: '+12%', noteTone: 'text-emerald-500', bars: [40, 55, 45, 70, 60] },
  { label: 'Rejected Amount', value: '₹8.4L', note: 'Total Value', noteTone: 'text-slate-400', bars: [35, 50, 40, 65, 55], highlight: true },
  { label: "Today's Rejections", value: '42', note: 'Avg. 30 per day', noteTone: 'text-slate-400' },
  { label: 'Fraudulent', value: '156', note: null, underline: 'bg-red-400' },
  { label: 'Rejection Rate', value: '4.2%', note: 'Within Threshold', noteTone: 'text-emerald-500' },
];

const statsRow2 = [
  { label: 'KYC Failed', value: '312', note: null },
  { label: 'Bank Verif. Failed', value: '98', note: null },
  { label: 'Duplicate', value: '45', note: null },
  { label: 'Appeal Requests', value: '89', note: 'Needs Review', noteTone: 'text-indigo-500', highlight: true },
  { label: 'System Health', value: 'Optimum', note: null, dot: true },
];

const requests = [
  {
    id: 'WD-200183',
    name: 'Anjali Reddy',
    category: 'Standard',
    categoryTone: 'bg-slate-100 text-slate-500',
    amount: '₹9,200',
    reason: 'Fraud Detected',
    reasonTone: 'bg-red-50 text-red-500',
    registeredSince: 'Aug 2023',
    premium: true,
    initiallyRequested: '₹12,400',
    riskScore: 92,
    riskLevel: 'HIGH RISK',
    rejectionCode: 'F-92',
    rejectionTitle: 'Fraud Detected',
    rejectionText:
      'Withdrawal behavior does not match historical patterns. Multiple unsuccessful attempts on unauthorized device withdrawal.',
  },
  {
    id: 'WD-200089',
    name: 'Rajesh Kumar',
    category: 'Instant',
    categoryTone: 'bg-indigo-50 text-indigo-600',
    amount: '₹24,500',
    reason: 'KYC Failed',
    reasonTone: 'bg-orange-50 text-orange-500',
    registeredSince: 'Feb 2024',
    premium: false,
    initiallyRequested: '₹24,500',
    riskScore: 58,
    riskLevel: 'MEDIUM RISK',
    rejectionCode: 'K-14',
    rejectionTitle: 'KYC Mismatch',
    rejectionText:
      'Name on submitted PAN does not match bank account holder name. Re-verification required before resubmission.',
  },
  {
    id: 'WD-200085',
    name: 'Vikram Singh',
    category: 'Standard',
    categoryTone: 'bg-slate-100 text-slate-500',
    amount: '₹4,200',
    reason: 'Bank Issue',
    reasonTone: 'bg-blue-50 text-blue-500',
    registeredSince: 'Nov 2022',
    premium: false,
    initiallyRequested: '₹4,200',
    riskScore: 21,
    riskLevel: 'LOW RISK',
    rejectionCode: 'B-07',
    rejectionTitle: 'Bank Account Inactive',
    rejectionText:
      'Linked bank account failed penny-drop verification. Account may be dormant or recently closed.',
  },
];

const dailyRejections = [
  { day: 'Mon', v: 32 }, { day: 'Tue', v: 48 }, { day: 'Wed', v: 40 },
  { day: 'Thu', v: 55 }, { day: 'Fri', v: 44 }, { day: 'Sat', v: 60 }, { day: 'Sun', v: 38 },
];

const byReason = [
  { name: 'KYC Failed', value: 45, color: '#F59E0B' },
  { name: 'Fraud', value: 30, color: '#EF4444' },
  { name: 'Bank Issue', value: 25, color: '#3B82F6' },
];

const fraudCompliance = [
  { label: 'Flagged for Review', value: '156', tone: 'text-red-500' },
  { label: 'Cleared After Review', value: '64', tone: 'text-emerald-500' },
  { label: 'Escalated to Legal', value: '9', tone: 'text-orange-500' },
];

const riskTone = {
  'HIGH RISK': 'bg-red-100 text-red-600',
  'MEDIUM RISK': 'bg-orange-100 text-orange-600',
  'LOW RISK': 'bg-emerald-100 text-emerald-600',
};

const riskBarColor = {
  'HIGH RISK': 'bg-red-500',
  'MEDIUM RISK': 'bg-orange-500',
  'LOW RISK': 'bg-emerald-500',
};

// ---------- small components ----------

function InlineBars({ bars }) {
  const max = Math.max(...bars);
  return (
    <div className="flex items-end gap-1 h-6 mt-3">
      {bars.map((v, i) => (
        <div
          key={i}
          className="w-2.5 rounded-sm bg-indigo-400/80"
          style={{ height: `${(v / max) * 100}%` }}
        />
      ))}
    </div>
  );
}

function StatCard({ label, value, note, noteTone, bars, underline, highlight, dot }) {
  return (
    <div
      className={`rounded-xl p-4 shadow-sm border ${
        highlight ? 'bg-indigo-50/40 border-indigo-300 ring-1 ring-indigo-300' : 'bg-white border-slate-100'
      }`}
    >
      <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">{label}</p>
      <p className="text-xl font-semibold text-slate-800 mt-1 flex items-center gap-1.5">
        {dot && <CircleDot size={14} className="text-emerald-500" />}
        {value}
      </p>
      {note && <p className={`text-xs font-medium mt-0.5 ${noteTone}`}>{note}</p>}
      {bars && <InlineBars bars={bars} />}
      {underline && <div className={`h-1 w-10 rounded-full mt-3 ${underline}`} />}
    </div>
  );
}

// ---------- table column config ----------

const columns = [
  {
    key: 'name',
    label: 'Profile',
    sortable: true,
    width: '1.5fr',
    render: (row) => (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold">
          {row.name.split(' ').map((n) => n[0]).join('')}
        </div>
        <p className="font-medium text-slate-800">{row.name}</p>
      </div>
    ),
  },
  {
    key: 'id',
    label: 'WD ID',
    width: '100px',
    render: (row) => <span className="text-xs text-slate-500 font-mono">{row.id}</span>,
  },
  {
    key: 'category',
    label: 'Category',
    width: '110px',
    render: (row) => (
      <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${row.categoryTone}`}>
        {row.category}
      </span>
    ),
  },
  {
    key: 'amount',
    label: 'Amount',
    sortable: true,
    width: '100px',
    render: (row) => <span className="font-medium text-slate-700">{row.amount}</span>,
  },
  {
    key: 'reason',
    label: 'Reason',
    width: '110px',
    render: (row) => (
      <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${row.reasonTone}`}>
        {row.reason}
      </span>
    ),
  },
];

export default function Rejected() {
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedRequest, setSelectedRequest] = useState(requests[0]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-6 font-sans text-slate-800">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-indigo-700">Rejected Withdrawal Requests</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-lg">
            Review rejected withdrawal requests, analyze rejection reasons, manage appeals, and maintain complete financial audit records.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <SlidersHorizontal size={15} /> Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={15} /> Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
            <FileText size={15} /> Generate Rejection Report
          </button>
        </div>
      </div>

      {/* Stat rows - full width */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
        {statsRow1.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-5">
        {statsRow2.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-5">
        <div className="flex flex-col gap-5 min-w-0">
          {/* Advanced Filters */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <SlidersHorizontal size={14} /> Advanced Filters
              </span>
              <button
                onClick={() => setFiltersOpen((o) => !o)}
                className="text-xs font-medium text-indigo-500 hover:underline"
              >
                Clear All
              </button>
            </div>
            {filtersOpen && (
              <div className="px-4 pb-4 flex items-end gap-3 flex-wrap">
                <div className="flex flex-col gap-1 min-w-[110px]">
                  <label className="text-xs text-slate-400">Reason</label>
                  <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                    All <ChevronDown size={14} className="text-slate-400" />
                  </div>
                </div>
                <div className="flex flex-col gap-1 min-w-[110px]">
                  <label className="text-xs text-slate-400">Appeal Status</label>
                  <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                    All <ChevronDown size={14} className="text-slate-400" />
                  </div>
                </div>
                <div className="flex flex-col gap-1 min-w-[110px]">
                  <label className="text-xs text-slate-400">Amount Range</label>
                  <input
                    placeholder="₹1,000"
                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-500 outline-none placeholder:text-slate-400"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400">Date Range</label>
                  <div className="flex items-center gap-1 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-400 bg-white">
                    <Calendar size={14} /> dd-m
                  </div>
                </div>
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
                  Apply Filter
                </button>
              </div>
            )}
          </div>

          {/* Table */}
          <DataTable
            columns={columns}
            data={requests}
            rowKey="id"
            onRowClick={setSelectedRequest}
            emptyMessage="No rejected requests"
          />
          <TablePagination
            page={page}
            pageSize={pageSize}
            totalItems={2650}
            pageSizeOptions={[25, 50, 100]}
            onPageChange={setPage}
            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          />

          {/* Three chart panels */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-2">Daily Rejections</p>
              <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyRejections}>
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="v" fill="#6366F1" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-2">Rejections by Reason</p>
              <div className="flex items-center gap-3">
                <div className="w-20 h-20 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={byReason} dataKey="value" innerRadius={26} outerRadius={38} startAngle={90} endAngle={-270}>
                        {byReason.map((d, i) => (
                          <Cell key={i} fill={d.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-1.5 text-xs">
                  {byReason.map((d) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-slate-500">{d.name}</span>
                      <span className="text-slate-700 font-medium">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-3">Fraud &amp; Compliance</p>
              <div className="flex flex-col gap-2.5">
                {fraudCompliance.map((f) => (
                  <div key={f.label} className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">{f.label}</span>
                    <span className={`font-semibold ${f.tone}`}>{f.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="flex flex-col gap-5">
          {selectedRequest && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
              {/* Purple gradient header */}
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-4 text-white relative">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-indigo-100">{selectedRequest.id}</span>
                  <button
                    onClick={() => setSelectedRequest(null)}
                    className="text-indigo-100 hover:text-white"
                    aria-label="Close details"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center font-semibold">
                    {selectedRequest.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{selectedRequest.name}</p>
                    <p className="text-[11px] text-indigo-100">Registered User Since: {selectedRequest.registeredSince}</p>
                  </div>
                </div>
                {selectedRequest.premium && (
                  <span className="inline-block mt-3 text-[10px] font-bold px-2 py-1 rounded-md bg-amber-400/90 text-amber-900">
                    PREMIUM ACCOUNT
                  </span>
                )}
              </div>

              <div className="p-4">
                {/* Amount summary */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-slate-50 rounded-lg p-2.5">
                    <p className="text-[10px] text-slate-400">Initially Requested</p>
                    <p className="text-sm font-bold text-slate-800">{selectedRequest.initiallyRequested}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2.5">
                    <p className="text-[10px] text-slate-400">Requested Amount</p>
                    <p className="text-sm font-bold text-slate-800">{selectedRequest.amount}</p>
                  </div>
                </div>

                {/* Fraud risk analysis */}
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                      <ShieldAlert size={13} /> Fraud Risk Analysis
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${riskTone[selectedRequest.riskLevel]}`}>
                      {selectedRequest.riskLevel}
                    </span>
                  </div>
                  <p className="text-xl font-bold text-red-600 mb-1.5">{selectedRequest.riskScore} / 100</p>
                  <div className="h-1.5 w-full bg-red-100 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full ${riskBarColor[selectedRequest.riskLevel]}`}
                      style={{ width: `${selectedRequest.riskScore}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-red-500 flex items-start gap-1">
                    <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                    Large KYC mismatch indicates repeated attempts, IP mismatch, or timing anomaly.
                  </p>
                </div>

                {/* Rejection reason */}
                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1.5">Rejection Reason</p>
                <p className="text-sm font-semibold text-red-500 mb-1">
                  {selectedRequest.rejectionTitle} (Code: {selectedRequest.rejectionCode})
                </p>
                <p className="text-xs text-slate-500 mb-4">{selectedRequest.rejectionText}</p>

                <div className="flex gap-2">
                  <button className="flex-1 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium py-2 hover:bg-slate-200">
                    Dismiss Appeal
                  </button>
                  <button className="flex-1 rounded-lg bg-indigo-600 text-white text-sm font-medium py-2 hover:bg-indigo-700">
                    Approve Override
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}