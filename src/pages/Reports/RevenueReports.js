import React, { useState } from 'react';
import {
  ChevronRight, Calendar, SlidersHorizontal, Download, Printer, RotateCw,
  Wallet, Coins, Phone, Video, Tag, CalendarRange, TrendingUp, Sparkles,
} from 'lucide-react';
import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';

/* ------------------------------------------------------------------ */
/*  Small self-contained building blocks                               */
/* ------------------------------------------------------------------ */

function Card({ className = '', children }) {
  return (
    <div className={`rounded-xl border border-gray-200 bg-white ${className}`}>
      {children}
    </div>
  );
}

function Sparkline({ points, color }) {
  const w = 120;
  const h = 36;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${(h - (p / 100) * h).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-9 w-full" preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconBox({ icon, tone }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-500',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-500',
    blue: 'bg-blue-50 text-blue-500',
  };
  return (
    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
      {icon}
    </div>
  );
}

function StatCard({ icon, iconTone, delta, deltaTone = 'positive', deltaLabel, label, value, sparkColor, sparkPoints }) {
  const deltaClass =
    deltaTone === 'positive' ? 'text-indigo-600' : deltaTone === 'negative' ? 'text-red-500' : 'text-indigo-600';
  return (
    <Card className="px-4 py-3.5">
      <div className="flex items-start justify-between">
        <IconBox icon={icon} tone={iconTone} />
        <div className="text-right">
          <p className={`text-sm font-semibold ${deltaClass}`}>{delta}</p>
          {deltaLabel && <p className="text-[9px] font-medium tracking-wide text-gray-400">{deltaLabel}</p>}
        </div>
      </div>
      <p className="mt-2.5 text-xs text-gray-400">{label}</p>
      <p className="text-base font-semibold text-gray-900">{value}</p>
      {sparkPoints && <Sparkline points={sparkPoints} color={sparkColor} />}
    </Card>
  );
}

function FinRow({ label, value, tone = 'dark' }) {
  const toneClass = tone === 'red' ? 'text-red-500' : tone === 'indigo' ? 'text-indigo-600' : 'text-gray-800';
  return (
    <div className="flex-1 px-4 py-3 text-center">
      <p className="text-[9px] font-semibold tracking-wide text-gray-400">{label}</p>
      <p className={`mt-0.5 text-sm font-bold ${toneClass}`}>{value}</p>
    </div>
  );
}

function TrendBar({ month, back, front, dark }) {
  return (
    <div className="flex flex-1 flex-col items-center">
      <div className="relative h-40 w-8">
        <div className="absolute bottom-0 left-0 right-0 rounded-t-md bg-gray-100" style={{ height: `${back}%` }} />
        <div
          className={`absolute bottom-0 left-0 right-0 rounded-t-md ${dark ? 'bg-indigo-600' : 'bg-indigo-300'}`}
          style={{ height: `${front}%` }}
        />
      </div>
      <p className="mt-2 text-[10px] font-medium tracking-wide text-gray-400">{month}</p>
    </div>
  );
}

function RingStat({ percent, color, label, sub }) {
  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);
  return (
    <div className="flex items-center gap-3">
      <svg width="36" height="36" viewBox="0 0 36 36" className="shrink-0">
        <circle cx="18" cy="18" r={radius} fill="none" stroke="#EEF0F5" strokeWidth="4" />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
        <text x="18" y="21.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={color}>
          {percent}%
        </text>
      </svg>
      <div>
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        <p className="text-[9px] font-medium tracking-wide text-gray-400">{sub}</p>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const tones = {
    SUCCESSFUL: 'bg-emerald-50 text-emerald-600',
    PENDING: 'bg-amber-50 text-amber-600',
    FAILED: 'bg-red-50 text-red-500',
    REFUNDED: 'bg-blue-50 text-blue-500',
  };
  return (
    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${tones[status]}`}>
      {status}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const finRows = [
  { label: 'NET REVENUE', value: '₹3,92,40k' },
  { label: 'TAXES (GST)', value: '₹72,45k', tone: 'red' },
  { label: 'COMMISSION', value: '₹1,12,00k' },
  { label: 'RJ PAYOUTS', value: '₹1,54,30k' },
  { label: 'REFUNDS', value: '₹12,45k', tone: 'red' },
  { label: 'SETTLEMENTS', value: '₹82,45k' },
  { label: 'GATEWAY FEES', value: '₹12,45k' },
  { label: 'PROFIT', value: '₹1,26,45k', tone: 'indigo' },
];

const trendMonths = [
  { month: 'JAN', back: 60, front: 45 },
  { month: 'FEB', back: 78, front: 62 },
  { month: 'MAR', back: 88, front: 72 },
  { month: 'APR', back: 58, front: 40 },
  { month: 'MAY', back: 96, front: 96, dark: true },
  { month: 'JUN', back: 90, front: 78 },
];

const distribution = [
  { percent: 38, color: '#4F46E5', label: 'Coin Purchases', sub: 'MOST ACTIVE' },
  { percent: 27, color: '#8B5CF6', label: 'Video Calls', sub: 'HIGH MARGIN' },
  { percent: 19, color: '#C2751C', label: 'Voice Calls', sub: 'STEADY VOLUME' },
];

const ledgerColumns = [
  {
    key: 'invoice',
    label: 'Invoice #',
    width: '90px',
    render: (row) => <span className="font-medium text-indigo-600">{row.invoice}</span>,
  },
  {
    key: 'user',
    label: 'User',
    width: '1.1fr',
    render: (row) => (
      <div className="flex items-center gap-2">
        <span className="h-6 w-6 shrink-0 rounded-full bg-indigo-100" />
        <span className="text-gray-700">{row.user}</span>
      </div>
    ),
  },
  { key: 'source', label: 'Revenue Source', width: '1.2fr', render: (row) => <span className="text-gray-600">{row.source}</span> },
  { key: 'amount', label: 'Amount', width: '80px', render: (row) => <span className="font-semibold text-gray-800">{row.amount}</span> },
  { key: 'commission', label: 'Commission', width: '90px', render: (row) => <span className="text-gray-500">{row.commission}</span> },
  { key: 'tax', label: 'Tax', width: '70px', render: (row) => <span className="text-gray-500">{row.tax}</span> },
  { key: 'status', label: 'Status', width: '100px', render: (row) => <StatusPill status={row.status} /> },
  {
    key: 'date',
    label: 'Date',
    width: '90px',
    render: (row) => (
      <div className="text-xs text-gray-400">
        <p>{row.date}</p>
        <p>{row.time}</p>
      </div>
    ),
  },
];

const ledgerRows = [
  { id: 1, invoice: 'LF-INV-89241', user: 'Rahul Sharma', source: 'Coin Purchase (500)', amount: '₹4,999', commission: '₹499', tax: '₹900', status: 'SUCCESSFUL', date: 'Oct 24,', time: '14:32' },
  { id: 2, invoice: 'LF-INV-89240', user: 'Ananya Verma', source: 'Video Call (15m)', amount: '₹1,200', commission: '₹360', tax: '₹216', status: 'PENDING', date: 'Oct 24,', time: '14:15' },
  { id: 3, invoice: 'LF-INV-89239', user: 'Vikram Singh', source: 'Subscription (Pro)', amount: '₹2,499', commission: '₹250', tax: '₹450', status: 'FAILED', date: 'Oct 24,', time: '13:58' },
  { id: 4, invoice: 'LF-INV-89238', user: 'Priya Das', source: 'Voice Call (30m)', amount: '₹600', commission: '₹180', tax: '₹108', status: 'REFUNDED', date: 'Oct 24,', time: '13:45' },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function RevenueReports() {
  const [page, setPage] = useState(1);

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">
      {/* Top bar */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <span>Dashboard</span>
            <ChevronRight className="h-3 w-3" />
            <span>Reports</span>
            <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-indigo-600">Revenue Reports</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-indigo-600">Revenue Reports</h1>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <button type="button" className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50">
              <Calendar className="h-3.5 w-3.5" />
              Oct 01, 2023 - Oct 31, 2023
            </button>
            <button type="button" className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Advanced Filters
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50" aria-label="Download">
              <Download className="h-3.5 w-3.5" />
            </button>
            <button type="button" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50" aria-label="Print">
              <Printer className="h-3.5 w-3.5" />
            </button>
            <button type="button" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50" aria-label="Refresh">
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Stat cards row 1 */}
      <div className="mb-4 grid grid-cols-4 gap-4">
        <StatCard
          icon={<Wallet className="h-4 w-4" />} iconTone="indigo"
          delta="+22.4%" deltaLabel="VS LAST MONTH"
          label="Total Gross Revenue" value="₹4,82,45,000"
          sparkColor="#6366F1" sparkPoints={[55, 30, 70, 45, 60, 20, 35]}
        />
        <StatCard
          icon={<Coins className="h-4 w-4" />} iconTone="amber"
          delta="+18.4%" deltaLabel="GROWTH"
          label="Coin Purchases" value="₹1,82,50,000"
          sparkColor="#C2751C" sparkPoints={[20, 30, 55, 70, 60, 55, 65]}
        />
        <StatCard
          icon={<Phone className="h-4 w-4" />} iconTone="violet"
          delta="+12.8%" deltaLabel="GROWTH"
          label="Voice Calls" value="₹96,40,000"
          sparkColor="#8B5CF6" sparkPoints={[30, 35, 45, 55, 65, 70, 68]}
        />
        <StatCard
          icon={<Video className="h-4 w-4" />} iconTone="indigo"
          delta="+24.1%" deltaLabel="PEAK"
          label="Video Calls" value="₹1,24,80,000"
          sparkColor="#6366F1" sparkPoints={[40, 60, 35, 55, 30, 65, 45]}
        />
      </div>

      {/* Stat cards row 2 */}
      <div className="mb-4 grid grid-cols-4 gap-4">
        <StatCard icon={<Tag className="h-4 w-4" />} iconTone="indigo" delta="+15.8%" label="Subscriptions" value="₹58,75,000" />
        <StatCard icon={<Calendar className="h-4 w-4" />} iconTone="blue" delta="-2.4%" deltaTone="negative" label="Today's Revenue" value="₹12,45,200" />
        <StatCard icon={<CalendarRange className="h-4 w-4" />} iconTone="blue" delta="+42%" label="Year-to-Date" value="₹42,88,50,000" />
        <StatCard icon={<TrendingUp className="h-4 w-4" />} iconTone="indigo" delta="High" label="Avg. Profit Margin" value="32.4%" />
      </div>

      {/* Financial breakdown strip */}
      <Card className="mb-5 flex divide-x divide-gray-100">
        {finRows.map((r) => <FinRow key={r.label} {...r} />)}
      </Card>

      {/* Trend + Distribution */}
      <div className="mb-5 grid grid-cols-3 gap-5">
        <Card className="col-span-2 px-5 pt-4 pb-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Revenue Growth Trend</h3>
              <p className="text-xs text-gray-400">Monthly revenue comparison for the current fiscal year</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
              Monthly ▾
            </span>
          </div>
          <div className="mt-5 flex items-end gap-3">
            {trendMonths.map((m) => <TrendBar key={m.month} {...m} />)}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="px-5 py-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">Revenue Distribution</h3>
            <div className="space-y-3.5">
              {distribution.map((d) => <RingStat key={d.label} {...d} />)}
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-600 to-indigo-500 px-5 py-4 text-white">
            <div className="flex items-center justify-between">
              <Sparkles className="h-4 w-4 text-white/80" />
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold tracking-wide">
                AI FORECAST
              </span>
            </div>
            <p className="mt-3 text-xs text-indigo-100">Next 30 Days Estimate</p>
            <p className="text-xl font-bold">₹5,24,00,000</p>
            <p className="mt-2 text-xs leading-relaxed text-indigo-100">
              Projected 12% increase based on recent engagement trends and
              weekend activity peaks.
            </p>
          </Card>
        </div>
      </div>

      {/* Recent Transaction Ledger */}
      <Card className="px-5 py-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">Recent Transaction Ledger</h3>
          <div className="flex items-center gap-2">
            <button type="button" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
              Download CSV
            </button>
            <button type="button" className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
              View All
            </button>
          </div>
        </div>

        <DataTable
          columns={ledgerColumns}
          data={ledgerRows}
          rowKey="id"
          bordered={false}
          stickyHeader={false}
          className="mt-2"
        />

        <TablePagination
          compact
          showPageNumbers
          page={page}
          pageSize={10}
          totalItems={1245}
          itemLabel="transactions"
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}