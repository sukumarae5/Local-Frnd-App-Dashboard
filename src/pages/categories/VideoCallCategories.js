import React, { useState } from 'react';
import {
  ChevronRight, RotateCw, Download, Plus, SlidersHorizontal, ChevronLeft,
  Pencil, Eye, MoreVertical, Bell, Home, VideoOff, Video, User, X, Settings, Circle,
} from 'lucide-react';
import DataTable from '../../components/table/DataTable';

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
  const w = 100;
  const h = 30;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${(h - (p / 100) * h).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-7 w-full" preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatCard({ label, value, sub, subTone = 'gray', progress, sparkline, avatars, dots, accent }) {
  const subToneClass = subTone === 'indigo' ? 'text-indigo-600' : subTone === 'red' ? 'text-red-500' : 'text-gray-400';
  return (
    <Card className={`px-4 py-3.5 ${accent ? 'border-indigo-100 bg-indigo-50/70' : ''}`}>
      <p className="text-[10px] font-semibold tracking-wide text-gray-400">{label}</p>
      <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
      {progress != null && (
        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-indigo-600" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs font-semibold text-gray-500">{progress}%</span>
        </div>
      )}
      {sub && <p className={`mt-1 text-xs font-medium ${subToneClass}`}>{sub}</p>}
      {sparkline && <Sparkline points={sparkline} color="#C7C3F5" />}
      {avatars && (
        <div className="mt-2.5 flex items-center -space-x-1.5">
          {avatars.map((src, i) => (
            <img key={i} src={src} alt="" className="h-6 w-6 rounded-full border-2 border-white object-cover" />
          ))}
          <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-[9px] font-semibold text-white">+</span>
        </div>
      )}
      {dots != null && (
        <div className="mt-2 flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Circle key={i} className={`h-2.5 w-2.5 ${i < dots ? 'fill-amber-600 text-amber-600' : 'fill-gray-200 text-gray-200'}`} />
          ))}
        </div>
      )}
    </Card>
  );
}

function FilterTab({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3.5 py-2 text-sm font-medium ${
        active ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  );
}

function StatusPills({ tags }) {
  const tones = {
    PREMIUM: 'bg-violet-50 text-violet-600',
    FEATURED: 'bg-amber-50 text-amber-600',
    ACTIVE: 'bg-emerald-50 text-emerald-600',
  };
  return (
    <div className="flex flex-col items-start gap-1">
      {tags.map((t) => (
        <span key={t} className={`rounded-md px-2 py-0.5 text-[9px] font-bold ${tones[t]}`}>
          {t}
        </span>
      ))}
    </div>
  );
}

function ActionIcons() {
  return (
    <div className="flex flex-col items-center gap-1.5 text-gray-400">
      <button type="button" className="hover:text-indigo-600" aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></button>
      <button type="button" className="hover:text-indigo-600" aria-label="Preview"><Eye className="h-3.5 w-3.5" /></button>
      <button type="button" className="hover:text-indigo-600" aria-label="More"><MoreVertical className="h-3.5 w-3.5" /></button>
    </div>
  );
}

function RevenueBars({ values }) {
  const max = Math.max(...values);
  return (
    <div className="flex h-16 items-end gap-1.5">
      {values.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-sm"
          style={{ height: `${(v / max) * 100}%`, backgroundColor: i === values.length - 1 ? '#4F46E5' : '#DAD8F5' }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const categoryColumns = [
  {
    key: 'category',
    label: 'Category',
    width: '1.5fr',
    render: (row) => (
      <div className="flex items-center gap-3">
        <img src={row.thumb} alt={row.name} className="h-10 w-10 shrink-0 rounded-lg object-cover" />
        <div>
          <p className="text-sm font-semibold text-gray-800">{row.name}</p>
          <p className="text-xs font-medium text-indigo-500">{row.code}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'performance',
    label: 'Performance',
    width: '1.3fr',
    render: (row) => (
      <div>
        <p className="text-xs text-gray-400">Revenue:</p>
        <p className="text-sm font-bold text-gray-900">{row.revenue}</p>
        <p className="text-xs text-gray-400">{row.rjs} RJs • {row.calls} calls today</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-amber-600">
          <Circle className="h-2.5 w-2.5 fill-amber-600 text-amber-600" />
          {row.rating}
        </p>
      </div>
    ),
  },
  {
    key: 'pricing',
    label: 'Pricing',
    width: '90px',
    render: (row) => (
      <div>
        <p className="text-sm font-semibold text-indigo-600">{row.price}</p>
        <p className="text-xs text-gray-400">Coins/Min</p>
      </div>
    ),
  },
  { key: 'status', label: 'Status', width: '90px', render: (row) => <StatusPills tags={row.tags} /> },
  { key: 'actions', label: 'Actions', width: '50px', align: 'right', render: () => <ActionIcons /> },
];

const categoryRows = [
  {
    id: 1, name: 'Celebrity Sessions', code: 'VC-001',
    thumb: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=100&h=100&fit=crop',
    revenue: '₹2.8L', rjs: 8, calls: 240, rating: '4.9', price: '100', tags: ['PREMIUM', 'FEATURED', 'ACTIVE'],
  },
  {
    id: 2, name: 'Live Astrology', code: 'VC-042',
    thumb: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=100&h=100&fit=crop',
    revenue: '₹1.4L', rjs: 30, calls: 412, rating: '4.7', price: '40', tags: ['PREMIUM', 'ACTIVE'],
  },
  {
    id: 3, name: 'Relationship Counseling', code: 'VC-101',
    thumb: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=100&h=100&fit=crop',
    revenue: '₹1.1L', rjs: 42, calls: 580, rating: '4.8', price: '30', tags: ['ACTIVE'],
  },
];

const phoneCategories = [
  { name: 'Celebrity', thumb: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=150&h=150&fit=crop', selected: false },
  { name: 'Astrology', thumb: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=150&h=150&fit=crop', selected: true },
  { name: 'Live Astrology', thumb: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=150&h=150&fit=crop', selected: false },
  { name: 'Entertainment', thumb: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&h=150&fit=crop', selected: false },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function VideoCallCategories() {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedRows, setSelectedRows] = useState([3]);
  const [detailsOpen, setDetailsOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">
      {/* Breadcrumb + top bar */}
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <span>Dashboard</span>
            <ChevronRight className="h-3 w-3" />
            <span>Categories</span>
            <ChevronRight className="h-3 w-3" />
            <span className="font-semibold text-indigo-600">Video Call Categories</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-gray-900">Video Call Categories</h1>
          <p className="mt-1 max-w-md text-sm text-gray-500">
            Manage all video call categories, configure pricing, assign RJs, and
            monitor performance analytics in real-time.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50" aria-label="Refresh">
            <RotateCw className="h-4 w-4" />
          </button>
          <button type="button" className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button type="button" className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            <Plus className="h-4 w-4" />
            Add New Video Category
          </button>
        </div>
      </div>

      {/* Stat cards row 1 */}
      <div className="mb-4 grid grid-cols-4 gap-4">
        <StatCard label="TOTAL CATEGORIES" value="45" sub="+3 this month" subTone="indigo" sparkline={[40, 55, 35, 60, 45, 65, 50]} />
        <StatCard label="ACTIVE CATEGORIES" value="38" progress={84} />
        <StatCard label="FEATURED" value="12" sub="● High Visibility" subTone="indigo" />
        <StatCard label="HIDDEN" value="7" sub="Maintenance mode" subTone="red" />
      </div>

      {/* Stat cards row 2 */}
      <div className="mb-5 grid grid-cols-4 gap-4">
        <StatCard
          label="ASSIGNED VIDEO RJS" value="420"
          avatars={[
            'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=60&h=60&fit=crop&crop=faces',
            'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=60&h=60&fit=crop&crop=faces',
            'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=60&h=60&fit=crop&crop=faces',
          ]}
        />
        <StatCard label="VIDEO CALLS TODAY" value="1.2K" sparkline={[35, 50, 30, 55, 40, 60, 48]} />
        <StatCard label="VIDEO CALL REVENUE" value="₹8.4L" sub="12% growth vs yesterday" subTone="indigo" accent />
        <StatCard label="AVG CATEGORY RATING" value="4.8" dots={5} />
      </div>

      {/* Filters + table */}
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-3">
          <Card className="flex flex-wrap items-center gap-2 px-4 py-2.5">
            <button type="button" className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Advanced Filters
            </button>
            <span className="h-5 w-px bg-gray-200" />
            <FilterTab label="All Categories" active={activeTab === 'all'} onClick={() => setActiveTab('all')} />
            <FilterTab label="Premium Only" active={activeTab === 'premium'} onClick={() => setActiveTab('premium')} />
            <FilterTab label="Top Revenue" active={activeTab === 'top'} onClick={() => setActiveTab('top')} />
            <span className="ml-auto flex items-center gap-2 text-xs text-gray-400">
              Showing 45 Categories
              <button type="button" className="rounded-md p-1 hover:bg-gray-100" aria-label="Previous">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button type="button" className="rounded-md bg-indigo-600 p-1 text-white" aria-label="Next">
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </span>
          </Card>

          <Card className="px-5 py-4">
            <DataTable
              columns={categoryColumns}
              data={categoryRows}
              rowKey="id"
              selectable
              selectedRows={selectedRows}
              onSelectRows={setSelectedRows}
              bordered={false}
              stickyHeader={false}
            />
            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
              <span className="text-xs text-gray-400">Page 1 of 5 (45 items)</span>
              <div className="flex items-center gap-2">
                <button type="button" className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-400" disabled>
                  Previous
                </button>
                <button type="button" className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
                  Next
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar: phone preview + category details */}
        <div className="space-y-4">
          <div className="w-full rounded-[1.75rem] border-[6px] border-gray-900 bg-white p-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-indigo-600">LokalFrnd</span>
              <Bell className="h-3.5 w-3.5 text-gray-400" />
            </div>
            <p className="mt-2 text-[10px] font-semibold tracking-wide text-gray-400">PICK A CATEGORY</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {phoneCategories.map((c) => (
                <div
                  key={c.name}
                  className={`overflow-hidden rounded-lg ${c.selected ? 'ring-2 ring-indigo-600' : ''}`}
                >
                  <img src={c.thumb} alt={c.name} className="h-16 w-full object-cover" />
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-lg bg-indigo-50 px-2.5 py-2">
              <p className="text-[9px] font-bold tracking-wide text-indigo-500">FEATURED RJ</p>
              <div className="mt-1 flex items-center gap-2">
                <img
                  src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=60&h=60&fit=crop&crop=faces"
                  alt="RJ Nikita"
                  className="h-7 w-7 rounded-full object-cover"
                />
                <div>
                  <p className="text-[10px] font-semibold text-gray-800">RJ Nikita</p>
                  <p className="text-[9px] text-gray-400">Counseling Expert</p>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-around border-t border-gray-100 pt-2.5 text-gray-300">
              <Home className="h-4 w-4 text-indigo-600" />
              <VideoOff className="h-4 w-4" />
              <Video className="h-4 w-4" />
              <User className="h-4 w-4" />
            </div>
          </div>

          {detailsOpen && (
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between px-4 pt-3 pb-2">
                <h3 className="text-sm font-semibold text-gray-800">Category Details</h3>
                <button type="button" onClick={() => setDetailsOpen(false)} className="text-gray-400 hover:text-gray-600" aria-label="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative h-24 w-full">
                <img
                  src="https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&h=200&fit=crop"
                  alt="Relationship Counseling"
                  className="h-full w-full object-cover"
                />
                <span className="absolute right-2 top-2 rounded-md bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                  ONLINE
                </span>
              </div>
              <div className="px-4 py-3">
                <p className="text-sm font-semibold text-gray-800">Relationship Counseling</p>
                <p className="text-xs text-gray-400">VC-101 • Created Feb 12, 2024</p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-gray-50 px-2.5 py-2">
                    <p className="text-[9px] font-semibold tracking-wide text-gray-400">ONLINE RJS</p>
                    <p className="text-sm font-bold text-indigo-600">18 / 42</p>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-2.5 py-2">
                    <p className="text-[9px] font-semibold tracking-wide text-gray-400">TODAY'S REV</p>
                    <p className="text-sm font-bold text-indigo-600">₹14.2K</p>
                  </div>
                </div>

                <p className="mt-3 text-[10px] font-semibold tracking-wide text-gray-400">REVENUE GRAPH (7 DAYS)</p>
                <div className="mt-2">
                  <RevenueBars values={[30, 40, 35, 50, 55, 65, 90]} />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button type="button" className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                    Assign RJ
                  </button>
                  <button type="button" className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50" aria-label="Settings">
                    <Settings className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}