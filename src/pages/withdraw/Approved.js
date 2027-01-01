import React, { useState } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, Tooltip,
} from 'recharts';
import {
  SlidersHorizontal, Download, FileText, ChevronDown,
  X, CheckCircle2, Circle, Landmark, Smartphone,
} from 'lucide-react';

import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';
import useWithdrawals, { money, count, when } from './useWithdrawals';
import TableSearch from '../../components/table/TableSearch';

// ---------- mock data ----------

const statCards = (s) => [
  { label: 'Total Approved', value: count(s.totalApproved), note: null, noteTone: 'text-emerald-500', bars: [40, 55, 45, 70, 60, 80], color: '#6366F1' },
  { label: 'Total Approved Amount', value: money(s.totalApprovedAmount), note: null, bars: [35, 50, 40, 65, 55], color: '#6366F1' },
  { label: "Today's Payouts", value: money(s.todaysPayouts), note: null, bars: [50, 35, 60, 45], color: '#6366F1' },
  { label: 'Success Rate', value: s.totalApproved === undefined ? '—' : `${s.totalApproved + s.failedCount ? Math.round((s.totalApproved / (s.totalApproved + s.failedCount)) * 100) : 0}%`, note: null, bars: [55, 40, 65, 70, 60], color: '#22C55E' },
  { label: 'Pending Settlement', value: count(s.pendingSettlement), note: 'Action Required', noteTone: 'text-red-500', bars: [30, 45, 35, 50], color: '#CBD5E1' },
];

const toRow = (p) => {
  const upi = p.method === 'upi';
  return {
    ...p,
    raw: p,
    id: p.displayCode || p.id,
    name: p.rj.fullName || 'Unnamed RJ',
    role: p.statusLabel,
    category: p.rj.category || '—',
    categoryTone: 'bg-indigo-50 text-indigo-600',
    amount: money(p.amount),
    amountFull: money(p.amount),
    method: upi ? 'UPI' : 'Bank',
    methodIcon: upi ? Smartphone : Landmark,
    ref: p.paymentReference || '—',
    bankAccount: upi ? p.vpa : p.bankAccountMasked || '—',
    ifsc: p.ifscCode || '—',
    txnRef: p.paymentReference || 'Not paid yet',
    timeline: (p.timeline || []).map((t) => ({ label: t.label, time: when(t.at), done: Boolean(t.at) })),
  };
};

const dailyPayout = [];

const settlementData = [];

const payoutMethods = [];

const adminActions = [];

// ---------- small components ----------

function InlineBars({ bars, color }) {
  const max = Math.max(...bars);
  return (
    <div className="flex items-end gap-1 h-6 mt-3">
      {bars.map((v, i) => (
        <div
          key={i}
          className="w-2.5 rounded-sm"
          style={{ height: `${(v / max) * 100}%`, backgroundColor: color, opacity: 0.85 }}
        />
      ))}
    </div>
  );
}

function StatCard({ label, value, note, noteTone, bars, color }) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-xl font-semibold text-slate-800 mt-1">{value}</p>
      {note && <p className={`text-xs font-medium mt-0.5 ${noteTone}`}>{note}</p>}
      <InlineBars bars={bars} color={color} />
    </div>
  );
}

function FilterField({ label, placeholder }) {
  return (
    <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
      <label className="text-xs text-slate-400">{label}</label>
      <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-500 bg-white">
        {placeholder}
        <ChevronDown size={14} className="text-slate-400" />
      </div>
    </div>
  );
}

// ---------- table column config ----------

const columns = [
  {
    key: 'name',
    label: 'RJ Profile',
    sortable: true,
    width: '1.6fr',
    render: (row) => (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold">
          {row.name.split(' ').map((n) => n[0]).join('')}
        </div>
        <div>
          <p className="font-medium text-slate-800">{row.name}</p>
          <p className="text-xs text-slate-400">{row.role}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'category',
    label: 'Category',
    width: '140px',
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
    width: '110px',
    render: (row) => <span className="font-medium text-slate-700">{row.amount}</span>,
  },
  {
    key: 'method',
    label: 'Method',
    width: '110px',
    render: (row) => {
      const MethodIcon = row.methodIcon;
      return (
        <span className="flex items-center gap-1.5 text-slate-600">
          <MethodIcon size={14} className="text-slate-400" /> {row.method}
        </span>
      );
    },
  },
  {
    key: 'ref',
    label: 'Transaction Ref',
    width: '130px',
    render: (row) => <span className="text-xs text-slate-400 font-mono">{row.ref}</span>,
  },
];

export default function Approved() {
  const [refineOpen, setRefineOpen] = useState(true);

  // table state, now owned by the page instead of hardcoded markup
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const { items, stats, pagination, selected, select, busy, markPaid, markFailed } = useWithdrawals('approved', {
    page,
    limit: pageSize,
    search: search.trim() || undefined,
  });
  const requests = items.map(toRow);
  const selectedRequest = selected && toRow(selected);
  const setSelectedRequest = (row) => select(row?.raw);

  // Sorts the rows on the current page; search and paging happen on the server.
  const sortValue = (r) => (sortBy === 'amount' ? Number(r.raw.amount) : String(r[sortBy]));
  const filteredSorted = sortBy
    ? [...requests].sort((a, b) => (sortValue(a) > sortValue(b) ? 1 : -1) * (sortDirection === 'asc' ? 1 : -1))
    : requests;

  const handleSortChange = (key, direction) => {
    setSortBy(key);
    setSortDirection(direction);
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setPage(1);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-6 font-sans text-slate-800">
      {/* Breadcrumb */}
      <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase mb-1">
        Dashboards &nbsp;·&nbsp; Withdrawal Requests &nbsp;·&nbsp;{' '}
        <span className="text-emerald-500">Approved</span>
      </p>

      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <h1 className="text-2xl font-semibold text-slate-900">Approved Withdrawal Requests</h1>
        <div className="flex items-center gap-3">
          <button data-unwired className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <SlidersHorizontal size={15} /> Advanced Filters
          </button>
          <button data-unwired className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={15} /> Export Data
          </button>
          <button data-unwired className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
            <FileText size={15} /> Generate Payout Report
          </button>
        </div>
      </div>

      {/* Stat cards - full width */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-5">
        {statCards(stats).map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Refine Search */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm mb-5">
        <button
          onClick={() => setRefineOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-700"
        >
          <span className="flex items-center gap-2"><SlidersHorizontal size={14} /> Refine Search</span>
          <ChevronDown size={16} className={`text-slate-400 transition-transform ${refineOpen ? 'rotate-180' : ''}`} />
        </button>
        {refineOpen && (
          <div className="px-4 pb-4 flex gap-4 flex-wrap items-end">
            <div className="flex flex-col gap-1 flex-1 min-w-[160px]">
              <label className="text-xs text-slate-400">Quick Search</label>
              <TableSearch
                value={search}
                onChange={handleSearchChange}
                placeholder="Name, ID or..."
              />
            </div>
            <FilterField label="Payment Method" placeholder="All Methods" />
            <FilterField label="Settlement Status" placeholder="All Statuses" />
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400">Date Range</label>
              <div className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-400 bg-white">
                dd-mm-yyyy
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-5">
        <div className="flex flex-col gap-5 min-w-0">
          {/* DataTable (replaces the old hardcoded table markup) */}
          <DataTable
            columns={columns}
            data={filteredSorted}
            rowKey="id"
            selectable
            selectedRows={selectedRows}
            onSelectRows={setSelectedRows}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortChange={handleSortChange}
            onRowClick={setSelectedRequest}
            emptyMessage="No withdrawal requests match your search"
          />

          {/* TablePagination (replaces the old hardcoded pagination footer) */}
          <TablePagination
            page={page}
            pageSize={pageSize}
            totalItems={pagination.total}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />

          {/* Three chart panels */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-2">Daily Payout Amount</p>
              <div className="h-28">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyPayout}>
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="v" fill="#6366F1" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700 mb-2">Settlement Distribution</p>
              <div className="flex items-center gap-3">
                <div className="w-20 h-20 shrink-0 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={settlementData} dataKey="value" innerRadius={26} outerRadius={38} startAngle={90} endAngle={-270}>
                        {settlementData.map((d, i) => (
                          <Cell key={i} fill={d.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-700">
                    88%
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 text-xs">
                  {settlementData.map((d) => (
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
              <p className="text-sm font-medium text-slate-700 mb-3">Payout Method</p>
              <div className="flex flex-col gap-3">
                {payoutMethods.map((m) => (
                  <div key={m.name}>
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }} />
                        {m.name}
                      </span>
                      <span className="font-medium text-slate-700">{m.value}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: m.value, backgroundColor: m.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Admin Actions */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
            <p className="text-sm font-medium text-slate-700 px-4 pt-4 pb-2">Recent Admin Actions</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 border-b border-slate-100">
                  <th className="py-2 px-4 font-medium">Admin Name</th>
                  <th className="py-2 px-4 font-medium">Action</th>
                  <th className="py-2 px-4 font-medium">Target</th>
                  <th className="py-2 px-4 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {adminActions.map((a, i) => (
                  <tr key={i} className="border-b border-slate-50 last:border-0">
                    <td className="py-2.5 px-4 font-medium text-slate-700">{a.admin}</td>
                    <td className="py-2.5 px-4 text-slate-600">{a.action}</td>
                    <td className="py-2.5 px-4 text-indigo-600 font-mono text-xs">{a.target}</td>
                    <td className="py-2.5 px-4 text-slate-400 text-xs">{a.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right sidebar - Details panel */}
        <div className="flex flex-col gap-5">
          {selectedRequest ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-slate-800">Details: {selectedRequest.id}</p>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-slate-400 hover:text-slate-600"
                  aria-label="Close details"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold">
                  {selectedRequest.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{selectedRequest.name}</p>
                  <p className="text-xs text-slate-400">{selectedRequest.role}</p>
                </div>
              </div>

              <div className="bg-indigo-50 rounded-lg p-3 mb-4">
                <p className="text-[11px] text-indigo-400 font-medium uppercase tracking-wide">Withdrawal Amount</p>
                <p className="text-xl font-bold text-indigo-700 mt-0.5">{selectedRequest.amountFull}</p>
              </div>

              <div className="flex flex-col gap-2.5 text-xs mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">
                    {selectedRequest.method === 'UPI' ? 'UPI ID' : 'Bank Account (Masked)'}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-slate-700">
                    {selectedRequest.bankAccount} <CheckCircle2 size={12} className="text-emerald-500" />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">IFSC Code</span>
                  <span className="font-mono text-slate-700">{selectedRequest.ifsc}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Txn Reference</span>
                  <span className="font-mono text-slate-700 truncate max-w-[120px]">{selectedRequest.txnRef}</span>
                </div>
              </div>

              <p className="text-xs font-semibold text-slate-700 mb-3">Transaction Timeline</p>
              <div className="flex flex-col gap-3 mb-4">
                {selectedRequest.timeline.map((t, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    {t.done ? (
                      <CheckCircle2 size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <Circle size={14} className="text-slate-300 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className={`text-xs font-medium ${t.done ? 'text-slate-700' : 'text-slate-400'}`}>{t.label}</p>
                      <p className="text-[10px] text-slate-400">{t.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              {['approved', 'processing'].includes(selected.status) && (
                <div className="flex gap-2">
                  <button data-manage disabled={busy} onClick={() => markFailed(selected)} className="flex-1 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium py-2">
                    Mark Failed
                  </button>
                  <button data-manage disabled={busy} onClick={() => markPaid(selected)} className="w-full flex items-center justify-center gap-2 rounded-lg border border-indigo-200 text-indigo-600 text-sm font-medium py-2 hover:bg-indigo-50">
                    Mark Paid
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 text-center">
              <p className="text-sm font-medium text-slate-500">No request selected</p>
              <p className="text-xs text-slate-400 mt-1">Click a row in the table to view its details here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}