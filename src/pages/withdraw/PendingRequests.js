import React, { useMemo, useState } from 'react';
import { BarChart, Bar, LineChart, Line, ResponsiveContainer } from 'recharts';
import {
  SlidersHorizontal, Download, FileText, ChevronDown, Star,
  CheckCircle2, Circle, AlertTriangle, ShieldAlert, ChevronRight,
} from 'lucide-react';

import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';
import TableSearch from '../../components/table/TableSearch';

// ---------- mock data ----------

const statsRow1 = [
  { label: 'Total Pending', value: '₹18.4L', note: '+12%', noteTone: 'text-emerald-500' },
  { label: 'Pending Requests', value: '3,250', note: 'Across all categories', noteTone: 'text-slate-400' },
  { label: 'Received Today', value: '142', note: null, underline: true },
  { label: 'High Priority', value: '48', note: 'Requires immediate attention', noteTone: 'text-red-500', accent: 'border-l-4 border-red-400' },
  { label: 'Avg Withdrawal', value: '₹4,500', note: 'Median ticket size', noteTone: 'text-slate-400' },
];

const statsRow2 = [
  { label: 'Avg Process Time', value: '3.8h', note: 'Within SLA', noteTone: 'text-emerald-500' },
  { label: 'KYC Pending', value: '156', note: 'Verification required', noteTone: 'text-slate-400' },
  { label: 'Bank Pending', value: '92', note: 'Pending bank approval', noteTone: 'text-slate-400' },
  { label: 'Waiting > 24h', value: '12', note: 'Critical Delay', noteTone: 'text-orange-500', accent: 'border-l-4 border-orange-400' },
  { label: 'SLA Compliance', value: '98.4%', note: 'Monthly goal: 95%', noteTone: 'text-indigo-500' },
];

const requests = [
  {
    id: 'WD-100001',
    rjId: 'RJ-10023',
    name: 'Priya Sharma',
    category: 'Friendship',
    categoryTone: 'bg-purple-50 text-purple-600',
    amount: '₹4,500',
    balance: 'Bal: ₹8,200',
    method: 'UPI (Paytm)',
    kyc: 'verified',
    rating: '4.9',
    reviews: '240',
    requestedAmount: '₹4,500.00',
    withdrawableBal: '₹6,200.00',
    vpa: 'priya.sharma@paytm',
    payoutStatus: 'Verified',
    requestedOn: '24 Oct, 09:45 AM',
    checklist: [
      { label: 'PAN Verified', ok: true },
      { label: 'Aadhaar Verified', ok: true },
      { label: 'Bank Account', ok: true },
      { label: 'Fraud Check', ok: false },
    ],
    checklistPct: '85%',
    fraudRisk: 'MEDIUM',
    fraudAlerts: [
      'Unusual Earnings Spike (300% in 48h)',
      'KYC Mismatch: Name on PAN vs Bank',
    ],
  },
  {
    id: 'WD-100005',
    rjId: 'RJ-10452',
    name: 'Sneha Gupta',
    category: 'Career',
    categoryTone: 'bg-blue-50 text-blue-600',
    amount: '₹18,500',
    balance: 'Bal: ₹24,000',
    method: 'Bank (HDFC)',
    kyc: 'verified',
    rating: '4.7',
    reviews: '180',
    requestedAmount: '₹18,500.00',
    withdrawableBal: '₹24,000.00',
    vpa: 'XXXX-XXXX-4471',
    payoutStatus: 'Verified',
    requestedOn: '24 Oct, 08:10 AM',
    checklist: [
      { label: 'PAN Verified', ok: true },
      { label: 'Aadhaar Verified', ok: true },
      { label: 'Bank Account', ok: true },
      { label: 'Fraud Check', ok: true },
    ],
    checklistPct: '100%',
    fraudRisk: 'LOW',
    fraudAlerts: [],
  },
  {
    id: 'WD-100012',
    rjId: 'RJ-11201',
    name: 'Rahul Verma',
    category: 'Wellness',
    categoryTone: 'bg-emerald-50 text-emerald-600',
    amount: '₹2,200',
    balance: 'Bal: ₹3,900',
    method: 'UPI (QPay)',
    kyc: 'pending',
    rating: '4.5',
    reviews: '96',
    requestedAmount: '₹2,200.00',
    withdrawableBal: '₹3,900.00',
    vpa: 'rahul.v@qpay',
    payoutStatus: 'Pending',
    requestedOn: '24 Oct, 07:22 AM',
    checklist: [
      { label: 'PAN Verified', ok: true },
      { label: 'Aadhaar Verified', ok: false },
      { label: 'Bank Account', ok: false },
      { label: 'Fraud Check', ok: false },
    ],
    checklistPct: '25%',
    fraudRisk: 'HIGH',
    fraudAlerts: [
      'KYC documents incomplete',
      'First-time large withdrawal',
    ],
  },
];

const dailyRequests = [
  { day: 'Mon', v: 40 }, { day: 'Tue', v: 55 }, { day: 'Wed', v: 48 },
  { day: 'Thu', v: 70 }, { day: 'Fri', v: 62 }, { day: 'Sat', v: 85 }, { day: 'Sun', v: 58 },
];

const amountTrend = [
  { x: 1, v: 20 }, { x: 2, v: 35 }, { x: 3, v: 28 }, { x: 4, v: 45 },
  { x: 5, v: 40 }, { x: 6, v: 55 }, { x: 7, v: 48 },
];

const byCategory = [
  { name: 'Friendship', pct: 65, color: '#8B5CF6' },
  { name: 'Career', pct: 25, color: '#3B82F6' },
  { name: 'Wellness', pct: 10, color: '#22C55E' },
];

const urgentQueue = [
  { name: 'Sneha Gupta', amount: '₹18.5k', initials: 'SG', bg: 'bg-pink-100', color: 'text-pink-600' },
  { name: 'Amit Kumar', amount: '₹12.2k', initials: 'AK', bg: 'bg-blue-100', color: 'text-blue-600' },
  { name: 'Riya Patel', amount: '₹9.5k', initials: 'RP', bg: 'bg-orange-100', color: 'text-orange-600' },
];

// ---------- small components ----------

function StatCard({ label, value, note, noteTone, underline, accent }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-100 p-4 shadow-sm ${accent || ''}`}>
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-xl font-semibold text-slate-800 mt-1">{value}</p>
      {note && <p className={`text-xs font-medium mt-0.5 ${noteTone}`}>{note}</p>}
      {underline && <div className="h-1 w-10 bg-indigo-500 rounded-full mt-3" />}
    </div>
  );
}

const riskTone = {
  LOW: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  MEDIUM: 'bg-orange-50 text-orange-600 border-orange-200',
  HIGH: 'bg-red-50 text-red-600 border-red-200',
};

// ---------- table column config ----------

const columns = [
  {
    key: 'name',
    label: 'RJ Profile',
    sortable: true,
    width: '1.5fr',
    render: (row) => (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold">
          {row.name.split(' ').map((n) => n[0]).join('')}
        </div>
        <div>
          <p className="font-medium text-slate-800">{row.name}</p>
          <p className="text-xs text-slate-400">ID: {row.rjId}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'id',
    label: 'WD-ID',
    width: '110px',
    render: (row) => <span className="text-xs text-slate-500 font-mono">{row.id}</span>,
  },
  {
    key: 'category',
    label: 'Category',
    width: '120px',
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
    width: '120px',
    render: (row) => (
      <div>
        <p className="font-medium text-slate-700">{row.amount}</p>
        <p className="text-[11px] text-slate-400">{row.balance}</p>
      </div>
    ),
  },
  {
    key: 'method',
    label: 'Method',
    width: '120px',
    render: (row) => <span className="text-slate-600">{row.method}</span>,
  },
  {
    key: 'kyc',
    label: 'KYC',
    width: '70px',
    align: 'center',
    render: (row) =>
      row.kyc === 'verified' ? (
        <CheckCircle2 size={16} className="text-emerald-500 mx-auto" />
      ) : (
        <Circle size={16} className="text-slate-300 mx-auto" />
      ),
  },
];

export default function PendingRequests() {
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState(requests[0]);
  const [note, setNote] = useState('');

  const filteredRequests = useMemo(() => {
    if (!search.trim()) return requests;
    const q = search.trim().toLowerCase();
    return requests.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.rjId.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }, [search]);

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-6 font-sans text-slate-800">
      {/* Breadcrumb */}
      <p className="text-[11px] font-medium tracking-wide text-slate-400 mb-1">
        Dashboard &nbsp;/&nbsp; Withdrawal Requests &nbsp;/&nbsp;{' '}
        <span className="text-indigo-500 font-semibold">Pending</span>
      </p>

      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <h1 className="text-2xl font-semibold text-slate-900">Pending Withdrawal Requests</h1>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <SlidersHorizontal size={15} /> Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={15} /> Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
            <FileText size={15} /> Generate Payout Report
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

      {/* Advanced Filters */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm mb-5">
        <button
          onClick={() => setFiltersOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-700"
        >
          <span className="flex items-center gap-2"><SlidersHorizontal size={14} /> Advanced Filters</span>
          <ChevronDown size={16} className={`text-slate-400 transition-transform ${filtersOpen ? 'rotate-180' : ''}`} />
        </button>
        {filtersOpen && (
          <div className="px-4 pb-4 flex gap-4 flex-wrap">
            <div className="flex flex-col gap-1 flex-1 min-w-[160px]">
              <label className="text-xs text-slate-400">RJ ID / WD-ID</label>
              <TableSearch
                value={search}
                onChange={handleSearchChange}
                placeholder="e.g. RJ-2045"
              />
            </div>
            <div className="flex flex-col gap-1 min-w-[140px]">
              <label className="text-xs text-slate-400">Status</label>
              <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                All Pending <ChevronDown size={14} className="text-slate-400" />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400">Amount Range</label>
              <div className="flex items-center gap-2">
                <input placeholder="Min" className="w-20 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 outline-none placeholder:text-slate-400" />
                <input placeholder="Max" className="w-20 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 outline-none placeholder:text-slate-400" />
              </div>
            </div>
            <div className="flex flex-col gap-1 min-w-[100px]">
              <label className="text-xs text-slate-400">Category</label>
              <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                All <ChevronDown size={14} className="text-slate-400" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-5">
        <div className="flex flex-col gap-5 min-w-0">
          {/* Table */}
          <DataTable
            columns={columns}
            data={filteredRequests}
            rowKey="id"
            onRowClick={setSelectedRequest}
            emptyMessage="No pending requests match your search"
          />
          <TablePagination
            page={page}
            pageSize={pageSize}
            totalItems={3250}
            onPageChange={setPage}
            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          />

          {/* Three chart panels */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-2">Daily Requests</p>
              <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyRequests}>
                    <Bar dataKey="v" fill="#6366F1" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-2">Amount Trend</p>
              <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={amountTrend}>
                    <Line type="monotone" dataKey="v" stroke="#A78BFA" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-3">By Category</p>
              <div className="flex flex-col gap-3">
                {byCategory.map((c) => (
                  <div key={c.name}>
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{c.name}</span>
                      <span className="font-medium text-slate-700">{c.pct}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${c.pct}%`, backgroundColor: c.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="flex flex-col gap-5">
          {selectedRequest && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-semibold text-slate-800">Details: {selectedRequest.id}</p>
                <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-orange-100 text-orange-600">
                  PENDING
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-4">Requested on {selectedRequest.requestedOn}</p>

              <div className="flex items-center gap-3 mb-1">
                <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold">
                  {selectedRequest.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{selectedRequest.name}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    {selectedRequest.category} · <Star size={11} className="fill-amber-400 text-amber-400" />
                    {selectedRequest.rating} ({selectedRequest.reviews} reviews)
                  </p>
                </div>
              </div>
              <button className="text-xs text-indigo-500 font-medium mb-4">View full profile</button>

              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-2">Transaction Summary</p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-[10px] text-slate-400">Requested Amount</p>
                  <p className="text-sm font-bold text-slate-800">{selectedRequest.requestedAmount}</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-2.5">
                  <p className="text-[10px] text-slate-400">Withdrawable Bal</p>
                  <p className="text-sm font-bold text-emerald-600">{selectedRequest.withdrawableBal}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Payout Method</span>
                  <span className="text-slate-700 font-medium">{selectedRequest.method.split(' ')[0]}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">VPA</span>
                  <span className="font-mono text-slate-700">{selectedRequest.vpa}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Status</span>
                  <span className={`font-medium ${selectedRequest.payoutStatus === 'Verified' ? 'text-emerald-500' : 'text-orange-500'}`}>
                    {selectedRequest.payoutStatus}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Verification Checklist</p>
                <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  {selectedRequest.checklistPct} Complete
                </span>
              </div>
              <div className="flex flex-col gap-1.5 mb-4">
                {selectedRequest.checklist.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    {c.ok ? (
                      <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle size={13} className="text-orange-400 shrink-0" />
                    )}
                    <span className="text-slate-600">{c.label}</span>
                  </div>
                ))}
              </div>

              {selectedRequest.fraudAlerts.length > 0 && (
                <div className={`rounded-lg border p-3 mb-4 ${riskTone[selectedRequest.fraudRisk]}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold">
                      <ShieldAlert size={13} /> Fraud Alerts
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/70">
                      RISK: {selectedRequest.fraudRisk}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-1 text-[11px]">
                    {selectedRequest.fraudAlerts.map((a, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <AlertTriangle size={11} className="mt-0.5 shrink-0" /> {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1.5">Admin Notes</p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note for internal review..."
                rows={2}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-600 outline-none placeholder:text-slate-400 mb-4 resize-none"
              />

              <div className="flex gap-2">
                <button className="flex-1 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium py-2 hover:bg-slate-200">
                  Hold Request
                </button>
                <button className="flex-1 rounded-lg bg-indigo-600 text-white text-sm font-medium py-2 hover:bg-indigo-700">
                  Approve Payout
                </button>
              </div>
            </div>
          )}

          {/* Urgent Queue */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
            <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 mb-3">
              <AlertTriangle size={14} className="text-red-500" /> Urgent Queue
            </p>
            <div className="flex flex-col gap-3">
              {urgentQueue.map((u) => (
                <div key={u.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold ${u.bg} ${u.color}`}>
                      {u.initials}
                    </div>
                    <span className="text-sm text-slate-700">{u.name}</span>
                  </div>
                  <span className="text-sm font-medium text-slate-800">{u.amount}</span>
                </div>
              ))}
            </div>
            <button className="flex items-center justify-center gap-1 w-full text-xs font-medium text-indigo-600 mt-3">
              View all critical (12) <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}