import React, { useState } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import {
  Download, PlusCircle, SlidersHorizontal, ChevronDown, ChevronUp, X,
  FileText, RefreshCw, MoreVertical, Landmark, 
} from 'lucide-react';

import DataTable from '../../components/table/DataTable';
import axios from 'axios';
import useApi from './useApi';

// ---------- mock data ----------







// ---------- small components ----------

function InlineBars({ bars }) {
  const max = Math.max(...bars);
  return (
    <div className="flex items-end gap-1 h-6 mt-3">
      {bars.map((v, i) => (
        <div key={i} className="w-2.5 rounded-sm bg-indigo-300" style={{ height: `${(v / max) * 100}%` }} />
      ))}
    </div>
  );
}

function StatCard({ label, value, valueTone, note, noteIcon: NoteIcon, noteTone, bars, accent }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-100 p-4 shadow-sm ${accent || ''}`}>
      <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">{label}</p>
      <p className={`text-xl font-semibold mt-1 ${valueTone || 'text-slate-800'}`}>{value}</p>
      {note && (
        <p className={`text-xs font-medium mt-1 flex items-center gap-1 ${noteTone}`}>
          {NoteIcon && <NoteIcon size={11} />} {note}
        </p>
      )}
      {bars && <InlineBars bars={bars} />}
    </div>
  );
}

// ---------- table column config ----------

const columns = [
  {
    key: 'id',
    label: 'Refund ID',
    width: '120px',
    render: (row) => <span className="text-indigo-600 font-medium text-sm">{row.id}</span>,
  },
  {
    key: 'name',
    label: 'User Profile',
    sortable: true,
    width: '1.4fr',
    render: (row) => (
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${row.avatarBg}`}>
          {row.initials}
        </div>
        <div>
          <p className="font-medium text-slate-800">{row.name}</p>
          <p className="text-[11px] text-slate-400">{row.userId}</p>
        </div>
      </div>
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
    key: 'gateway',
    label: 'Gateway',
    width: '120px',
    render: (row) => {
      const Icon = row.gatewayIcon;
      return (
        <span className="flex items-center gap-1.5 text-slate-600">
          <Icon size={14} className="text-slate-400" /> {row.gateway}
        </span>
      );
    },
  },
];

export default function Refunds() {
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [list, reload] = useApi('refunds', { limit: 100 });
  const [dash, reloadStats] = useApi('refunds/dashboard');
  const stats = dash?.stats || {};
  const n = (v) => (v === undefined ? '—' : v.toLocaleString('en-IN'));
  const statsRow1 = [
    { label: 'Total Requests', value: n(stats.total) },
    { label: 'Pending Refunds', value: n(stats.pending) },
    { label: 'Approved Refunds', value: n(stats.approved), valueTone: 'text-indigo-600', accent: 'border-l-4 border-indigo-400' },
    { label: 'Completed Refunds', value: n(stats.completed), valueTone: 'text-purple-600', accent: 'border-l-4 border-purple-400' },
    { label: 'Rejected Refunds', value: n(stats.rejected), valueTone: 'text-red-500', accent: 'border-l-4 border-red-400' },
  ];
  const statsRow2 = [
    { label: 'Total Refund Amount', value: `₹${n(stats.totalRefundAmount)}` },
    { label: 'Avg Refund Time', value: '—' },
    { label: 'Success Rate', value: stats.successRate === undefined ? '—' : `${stats.successRate}%` },
  ];
  const refundRequests = (list?.refunds || []).map((r) => {
    const name = r.payment?.user?.fullName || 'Unknown user';
    return {
      raw: r,
      id: r.displayCode || r.id,
      name,
      userId: r.payment?.user?.mobile || '',
      email: r.payment?.user?.mobile || '',
      initials: name.split(' ').map((w) => w[0]).join('').slice(0, 2),
      avatarBg: 'bg-indigo-100 text-indigo-600',
      amount: `₹${r.requestedAmount}`,
      originalAmount: `₹${r.payment?.totalAmount ?? '—'}`,
      refundAmount: `₹${r.approvedAmount ?? r.requestedAmount}`,
      gateway: r.payment?.gateway || '—',
      gatewayIcon: Landmark,
      platinum: false,
      reason: r.reason,
      timeline: [
        { label: 'Requested', time: new Date(r.requestedAt).toLocaleString('en-IN'), done: true },
        { label: r.status, time: r.resolvedAt ? new Date(r.resolvedAt).toLocaleString('en-IN') : 'Waiting', done: Boolean(r.resolvedAt) },
      ],
    };
  });
  const trendData = [];
  const methodDistribution = [];
  const gatewayPerformance = [];
  const resolve = async (action) => {
    const r = selectedRefund.raw;
    if (r.status !== 'pending') return alert(`This refund is already ${r.status}`);
    let extra = {};
    if (action === 'approve') {
      const amount = window.prompt('Refund amount in ₹. Coins bought with this payment will be taken back.', r.requestedAmount);
      if (amount === null) return;
      if (!(Number(amount) > 0)) return alert('Enter a valid amount');
      const how = window.prompt(
        'How is the money returned?\nType RAZORPAY to send it back now.\nType MANUAL if you will return it yourself.'
      );
      if (how === null) return;
      const moneyBack = how.trim().toLowerCase();
      if (!['razorpay', 'manual'].includes(moneyBack)) return alert('Nothing was done. Type RAZORPAY or MANUAL.');
      extra = { approvedAmount: Number(amount), moneyBack };
    }
    const note = window.prompt(action === 'approve' ? 'Add a note' : `Reject refund of ₹${r.requestedAmount}? Add a note`);
    if (note === null) return;
    try {
      const body = { resolutionNote: note, ...extra };
      await axios.patch(`${process.env.REACT_APP_API}/api/refunds/${r.id}/${action}`, body);
      setSelectedRefund(null);
      reload();
      reloadStats();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };
  const [trendMode, setTrendMode] = useState('AMOUNT');

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-6 font-sans text-slate-800">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">
            <span className="text-indigo-600">Refund</span> <span className="text-slate-900">Management</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-lg">
            Review, approve, process, and monitor refund requests for completed payment transactions.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button data-unwired className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={15} /> Export (CSV/PDF)
          </button>
          <button data-unwired className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
            <PlusCircle size={15} /> Generate Refund Report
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
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 mb-5">
        <div className="flex flex-col gap-5 min-w-0">
          {/* Advanced Filters */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
            <button
              onClick={() => setFiltersOpen((o) => !o)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-700"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal size={14} /> Advanced Filters
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600">2 ACTIVE</span>
              </span>
              {filtersOpen ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
            </button>
            {filtersOpen && (
              <div className="px-4 pb-4">
                <div className="flex gap-4 flex-wrap mb-3">
                  <div className="flex flex-col gap-1 min-w-[130px]">
                    <label className="text-xs text-slate-400">Refund/Payment ID</label>
                    <input
                      placeholder="REF-1234"
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-500 outline-none placeholder:text-slate-400"
                    />
                  </div>
                  <div className="flex flex-col gap-1 min-w-[120px]">
                    <label className="text-xs text-slate-400">Status</label>
                    <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                      Pending <ChevronDown size={14} className="text-slate-400" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 min-w-[120px]">
                    <label className="text-xs text-slate-400">Reason</label>
                    <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                      All Reasons <ChevronDown size={14} className="text-slate-400" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 min-w-[120px]">
                    <label className="text-xs text-slate-400">Gateway</label>
                    <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white">
                      All Gateways <ChevronDown size={14} className="text-slate-400" />
                    </div>
                  </div>
                </div>
                <div className="flex items-end gap-4 flex-wrap">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Amount Range</label>
                    <div className="flex items-center gap-2">
                      <input placeholder="Min" className="w-16 border border-slate-200 rounded-lg px-2.5 py-2 text-sm text-slate-500 outline-none placeholder:text-slate-400" />
                      <input placeholder="Max" className="w-16 border border-slate-200 rounded-lg px-2.5 py-2 text-sm text-slate-500 outline-none placeholder:text-slate-400" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Date Range</label>
                    <div className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-400 bg-white">dd-mm</div>
                  </div>
                  <div className="ml-auto flex items-center gap-4">
                    <button data-unwired className="text-xs font-medium text-indigo-500 hover:underline">Clear All</button>
                    <button data-unwired className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recent Refund Requests */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-slate-700">Recent Refund Requests</p>
              <div className="flex items-center gap-2">
                <button data-unwired className="text-slate-400 hover:text-slate-600"><RefreshCw size={15} /></button>
                <button data-unwired className="text-slate-400 hover:text-slate-600"><MoreVertical size={15} /></button>
              </div>
            </div>
            <DataTable
              columns={columns}
              data={refundRequests}
              rowKey="id"
              selectable
              selectedRows={[]}
              onSelectRows={() => {}}
              onRowClick={setSelectedRefund}
              emptyMessage="No refund requests"
            />
          </div>

          {/* Refund Trends vs Performance */}
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-slate-800">Refund Trends vs Performance</p>
              <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden text-xs font-medium">
                <button
                  onClick={() => setTrendMode('AMOUNT')}
                  className={`px-3 py-1.5 ${trendMode === 'AMOUNT' ? 'bg-slate-900 text-white' : 'text-slate-500 bg-white'}`}
                >
                  AMOUNT
                </button>
                <button
                  onClick={() => setTrendMode('COUNT')}
                  className={`px-3 py-1.5 ${trendMode === 'COUNT' ? 'bg-slate-900 text-white' : 'text-slate-500 bg-white'}`}
                >
                  COUNT
                </button>
              </div>
            </div>
            <p className="text-xl font-bold text-indigo-600">—</p>
            <p className="text-xs text-slate-400 mb-2">Daily Peak (June 24)</p>
            <div className="h-28">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData}>
                  <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                    {trendData.map((d, i) => (
                      <Cell key={i} fill={i === trendData.length - 1 ? '#6366F1' : '#C7D2FE'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gateway Performance - full width, same column as the trends chart above it */}
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-800 mb-3">Gateway Performance</p>
            <div className="flex flex-col gap-2">
              {gatewayPerformance.map((g) => {
                const Icon = g.icon;
                return (
                  <div key={g.name} className="flex items-center justify-between bg-indigo-50/60 rounded-lg p-2.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${g.iconBg}`}>
                        <Icon size={15} className={g.iconColor} />
                      </span>
                      <span className="text-sm font-medium text-slate-700">{g.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-800">{g.req} Req</p>
                      <p className="text-[11px] text-emerald-500">{g.success} Success</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="flex flex-col gap-5">
          {selectedRefund && selectedRefund.email && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="bg-indigo-600 px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold text-indigo-200 uppercase tracking-wide">Active Review</p>
                  <p className="text-sm font-bold text-white">{selectedRefund.id}</p>
                </div>
                <button data-manage onClick={() => setSelectedRefund(null)} className="text-indigo-200 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center font-semibold ${selectedRefund.avatarBg}`}>
                    {selectedRefund.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{selectedRefund.name}</p>
                    <p className="text-xs text-slate-400">{selectedRefund.email}</p>
                    {selectedRefund.platinum && (
                      <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                        PLATINUM USER
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
                  <FileText size={13} /> Transaction Details
                </p>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-slate-50 rounded-lg p-2.5">
                    <p className="text-[10px] text-slate-400 uppercase">Original Amt.</p>
                    <p className="text-sm font-bold text-slate-800">{selectedRefund.originalAmount}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2.5">
                    <p className="text-[10px] text-slate-400 uppercase">Refund Amt.</p>
                    <p className="text-sm font-bold text-indigo-600">{selectedRefund.refundAmount}</p>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 font-semibold uppercase mb-1">Reason</p>
                <p className="text-xs text-slate-600 mb-4">{selectedRefund.reason}</p>

                <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-3">
                  <RefreshCw size={12} /> Activity Timeline
                </p>
                <div className="flex flex-col gap-3 mb-4">
                  {selectedRefund.timeline.map((t, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${t.tone}`} />
                      <div>
                        <p className={`text-xs font-medium ${t.done ? 'text-slate-700' : 'text-slate-400'}`}>{t.label}</p>
                        <p className="text-[10px] text-slate-400">{t.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  <button data-manage onClick={() => resolve('approve')} className="w-full rounded-full bg-indigo-600 text-white text-sm font-semibold py-2.5 hover:bg-indigo-700">
                    Approve &amp; Process
                  </button>
                  <button data-manage onClick={() => resolve('reject')} className="w-full rounded-full border border-red-200 text-red-500 text-sm font-medium py-2.5 hover:bg-red-50">
                    Reject Refund
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Method Distribution */}
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-800 mb-3">Method Distribution</p>
            <div className="relative w-32 h-32 mx-auto mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={methodDistribution}
                    dataKey="value"
                    innerRadius={44}
                    outerRadius={58}
                    startAngle={90}
                    endAngle={-270}
                  >
                    {methodDistribution.map((d, i) => (
                      <Cell key={i} fill={d.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-lg font-bold text-slate-800">—</p>
                <p className="text-[9px] text-slate-400 font-semibold uppercase text-center leading-tight">Original<br />Source</p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5 text-xs">
              {methodDistribution.filter((d) => d.showInLegend).map((d) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name}
                  </span>
                  <span className="font-medium text-slate-700">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reconciliation Status - same column as Method Distribution above it */}
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-800 mb-3">Reconciliation Status</p>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-indigo-50 rounded-lg p-3">
                <p className="text-[10px] text-indigo-500 font-semibold uppercase">Settled</p>
                <p className="text-lg font-bold text-slate-800">—</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Pending</p>
                <p className="text-lg font-bold text-slate-800">—</p>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-300">Adjustment Req.</p>
                <p className="text-sm font-bold text-white">—</p>
              </div>
              <button data-unwired className="bg-white text-slate-900 text-xs font-semibold px-3 py-1.5 rounded-full">
                Review
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}