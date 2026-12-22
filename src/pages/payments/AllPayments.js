import React, { useState } from 'react';
import { BarChart, Bar, ResponsiveContainer, Cell } from 'recharts';
import {
  SlidersHorizontal, Download, FileText, ChevronDown, Search, TrendingUp, TrendingDown,
} from 'lucide-react';

import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TableSearch';

// ---------- mock data ----------

const payments = [
  {
    id: 'PAY-100001',
    user: 'Rahul Sharma',
    type: 'Coin Purchase',
    amount: '₹499',
    gateway: 'Razorpay',
    status: 'Success',
  },
  {
    id: 'PAY-100002',
    user: 'Ananya Iyer',
    type: 'Premium Sub',
    amount: '₹1,299',
    gateway: 'PhonePe',
    status: 'Pending',
  },
  {
    id: 'PAY-100003',
    user: 'Vikram Singh',
    type: 'Coin Purchase',
    amount: '₹99',
    gateway: 'Paytm',
    status: 'Failed',
  },
  {
    id: 'PAY-100004',
    user: 'Sneha Kapur',
    type: 'Tip to RJ',
    amount: '₹200',
    gateway: 'Razorpay',
    status: 'Success',
  },
];

const dailyRevenue = [
  { day: 'MON', v: 30 }, { day: 'TUE', v: 42 }, { day: 'WED', v: 25 },
  { day: 'THU', v: 38 }, { day: 'FRI', v: 55 }, { day: 'SAT', v: 95 }, { day: 'SUN', v: 20 },
];

const revenueByType = [
  { name: 'Coin Purchases', value: '₹2.6Cr', pct: 67, color: '#6366F1' },
  { name: 'Subscriptions', value: '₹1.1Cr', pct: 26, color: '#A78BFA' },
  { name: 'RJ Tipping', value: '₹0.3Cr', pct: 7, color: '#F472B6' },
];

const gatewayPerformance = [
  { code: 'RP', name: 'Razorpay', success: '98.2%', vol: '₹2.3Cr', trend: 'up', bg: 'bg-blue-100', color: 'text-blue-600' },
  { code: 'PP', name: 'PhonePe', success: '97.2%', vol: '₹1.6Cr', trend: 'up', bg: 'bg-purple-100', color: 'text-purple-600' },
  { code: 'PT', name: 'Paytm', success: '95.5%', vol: '₹0.7Cr', trend: 'down', bg: 'bg-emerald-100', color: 'text-emerald-600' },
];

const statusTone = {
  Success: 'bg-emerald-50 text-emerald-600',
  Pending: 'bg-amber-50 text-amber-600',
  Failed: 'bg-red-50 text-red-600',
};

// ---------- table column config ----------

const columns = [
  {
    key: 'id',
    label: 'Payment ID',
    width: '130px',
    render: (row) => <span className="text-indigo-600 font-medium text-sm">{row.id}</span>,
  },
  {
    key: 'user',
    label: 'User',
    sortable: true,
    width: '1.3fr',
    render: (row) => (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold">
          {row.user.split(' ').map((n) => n[0]).join('')}
        </div>
        <p className="font-medium text-slate-800">{row.user}</p>
      </div>
    ),
  },
  {
    key: 'type',
    label: 'Type',
    width: '130px',
    render: (row) => <span className="text-slate-600">{row.type}</span>,
  },
  {
    key: 'amount',
    label: 'Amount',
    sortable: true,
    width: '100px',
    render: (row) => <span className="font-medium text-slate-700">{row.amount}</span>,
  },
  {
    key: 'gateway',
    label: 'Gateway',
    width: '110px',
    render: (row) => <span className="text-slate-600">{row.gateway}</span>,
  },
  {
    key: 'status',
    label: 'Status',
    width: '100px',
    render: (row) => (
      <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${statusTone[row.status]}`}>
        {row.status}
      </span>
    ),
  },
];

export default function AllPayments() {
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-6 font-sans text-slate-800">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">All Payments</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage and track all financial transactions across the platform.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <SlidersHorizontal size={15} /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={15} /> Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
            <FileText size={15} /> Generate Report
          </button>
        </div>
      </div>

      {/* Stat row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm relative overflow-hidden">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Total Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">₹4.2Cr</p>
          <p className="text-xs font-medium text-emerald-500 mt-1">↗ +12.5% vs last month</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Active Gateways</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">3</p>
          <div className="flex gap-1.5 mt-3">
            {gatewayPerformance.map((g) => (
              <span key={g.code} className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${g.bg} ${g.color}`}>
                {g.code}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Today's Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">₹5.8L</p>
          <div className="h-1 w-10 bg-indigo-500 rounded-full mt-2 mb-1.5" />
          <p className="text-[11px] text-slate-400">65% of daily target reached</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Success Rate</p>
          <p className="text-2xl font-bold text-emerald-500 mt-1">98.2%</p>
          <p className="text-[11px] text-slate-400 mt-1">0.4% improvement</p>
        </div>
      </div>

      {/* Stat row 2 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-5">
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Successful</p>
          <p className="text-xl font-semibold text-slate-800 mt-1">12,402</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Pending</p>
          <p className="text-xl font-semibold text-slate-800 mt-1">142</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Failed</p>
          <p className="text-xl font-semibold text-red-500 mt-1">89</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Refunded</p>
          <p className="text-xl font-semibold text-slate-800 mt-1">24</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 font-medium">Avg Transaction</p>
          <p className="text-xl font-semibold text-slate-800 mt-1">₹499</p>
        </div>
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-5">
        <div className="flex flex-col gap-5 min-w-0">
          {/* Search & Filters */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <SlidersHorizontal size={14} /> Search &amp; Filters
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
                <div className="flex flex-col gap-1 flex-1 min-w-[180px]">
                  <label className="text-xs text-slate-400">Payment ID / User</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 bg-white">
                    <Search size={14} className="text-slate-400" />
                    <input
                      placeholder="PAY-100001"
                      className="text-sm text-slate-600 outline-none w-full placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1 min-w-[140px]">
                  <label className="text-xs text-slate-400">Status</label>
                  <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                    All Statuses <ChevronDown size={14} className="text-slate-400" />
                  </div>
                </div>
                <div className="flex flex-col gap-1 min-w-[140px]">
                  <label className="text-xs text-slate-400">Gateway</label>
                  <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                    All Gateways <ChevronDown size={14} className="text-slate-400" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Table */}
          <DataTable
            columns={columns}
            data={payments}
            rowKey="id"
            emptyMessage="No payments found"
          />
          <TablePagination
            page={page}
            pageSize={pageSize}
            totalItems={12402}
            onPageChange={setPage}
            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          />
        </div>

        {/* Right sidebar */}
        <div className="flex flex-col gap-5">
          {/* Daily Revenue */}
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-slate-800">Daily Revenue</p>
              <span className="text-xs text-slate-400">Last 7 Days</span>
            </div>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyRevenue}>
                  <Bar dataKey="v" radius={[3, 3, 0, 0]}>
                    {dailyRevenue.map((d, i) => (
                      <Cell key={i} fill={d.day === 'SAT' ? '#6366F1' : '#E0E7FF'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              {dailyRevenue.map((d) => (
                <span key={d.day}>{d.day}</span>
              ))}
            </div>
          </div>

          {/* Revenue by Type */}
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-800 mb-3">Revenue by Type</p>
            <div className="flex flex-col gap-3">
              {revenueByType.map((r) => (
                <div key={r.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">{r.name}</span>
                    <span className="text-slate-700 font-medium">{r.value} ({r.pct}%)</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${r.pct}%`, backgroundColor: r.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gateway Performance */}
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-800 mb-3">Gateway Performance</p>
            <div className="flex flex-col gap-3">
              {gatewayPerformance.map((g) => (
                <div key={g.code} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-bold ${g.bg} ${g.color}`}>
                      {g.code}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{g.name}</p>
                      <p className="text-[11px] text-slate-400">Success: {g.success} · Vol: {g.vol}</p>
                    </div>
                  </div>
                  {g.trend === 'up' ? (
                    <TrendingUp size={15} className="text-emerald-500" />
                  ) : (
                    <TrendingDown size={15} className="text-red-500" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}