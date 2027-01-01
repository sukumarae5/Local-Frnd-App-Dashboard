import { useMemo, useState } from 'react';
import {
  Plus,
  Upload,
  Sparkles,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  MousePointerClick,
  Eye,
  Calendar,
  ChevronDown,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  Star,
  RefreshCw,
  Search,
  Wifi,
  Signal,
  BatteryFull,
} from 'lucide-react';

/* Your own components — imported, not redefined */
import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';
import TableSearch from '../../components/table/TableSearch';
import BannerDetailsModelbox from './BannerDetailsModelbox';
import BannerForm from './BannerForm';
import useBanners, { titleCase } from './useBanners';

/* ================================================================== */
/*  Small decorative sparkline                                         */
/* ================================================================== */

function Sparkline({ color = '#6366f1', points }) {
  const path = useMemo(() => {
    const w = 100;
    const h = 24;
    const step = w / (points.length - 1);
    const max = Math.max(...points);
    const min = Math.min(...points);
    const range = max - min || 1;
    return points
      .map((p, i) => {
        const x = i * step;
        const y = h - ((p - min) / range) * h;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points]);

  return (
    <svg viewBox="0 0 100 24" className="h-6 w-full" preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ================================================================== */
/*  Stat card                                                          */
/* ================================================================== */

function StatCard({ icon: Icon, label, value, tone, trend, sparkline, filled, progress }) {
  const tones = {
    violet: { ring: 'ring-violet-100', iconBg: 'bg-violet-50', iconText: 'text-violet-600', line: '#7c6cf0' },
    green: { ring: 'ring-emerald-100', iconBg: 'bg-emerald-50', iconText: 'text-emerald-600', line: '#10b981' },
    amber: { ring: 'ring-amber-100', iconBg: 'bg-amber-50', iconText: 'text-amber-500', line: '#f59e0b' },
    red: { ring: 'ring-rose-100', iconBg: 'bg-rose-50', iconText: 'text-rose-500', line: '#f43f5e' },
    slate: { ring: 'ring-slate-100', iconBg: 'bg-slate-50', iconText: 'text-slate-500', line: '#94a3b8' },
    blue: { ring: 'ring-sky-100', iconBg: 'bg-sky-50', iconText: 'text-sky-600', line: '#0ea5e9' },
  };
  const t = tones[tone] || tones.violet;

  if (filled) {
    return (
      <div className="flex min-w-[150px] flex-1 flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white shadow-sm shadow-indigo-200">
        <div className="flex items-center justify-between">
          <span className="rounded-lg bg-white/15 p-1.5">
            <Icon className="h-4 w-4" />
          </span>
          <span className="text-[11px] font-medium text-white/80">{label}</span>
        </div>
        <div className="mt-3 text-2xl font-semibold">{value}</div>
        <div className="mt-2 opacity-90">
          <Sparkline color="#ffffff" points={sparkline} />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-w-[150px] flex-1 flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm ring-1 ${t.ring}`}>
      <div className="flex items-center justify-between">
        <span className={`rounded-lg p-1.5 ${t.iconBg} ${t.iconText}`}>
          <Icon className="h-4 w-4" />
        </span>
        {trend && (
          <span className={`text-[11px] font-medium ${trend.startsWith('+') ? 'text-emerald-600' : 'text-rose-500'}`}>
            {trend}
          </span>
        )}
      </div>
      <div className="mt-3 text-[11px] font-medium text-gray-400">{label}</div>
      <div className="text-2xl font-semibold text-gray-800">{value}</div>
      {progress != null ? (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div className="h-full rounded-full bg-indigo-500" style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <div className="mt-2">
          <Sparkline color={t.line} points={sparkline} />
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  Sample data                                                        */
/* ================================================================== */

const PLATFORM_ICON = { mobile: Smartphone, web: Tablet };

const STATUS_STYLES = {
  Paused: 'bg-orange-50 text-orange-600',
  Archived: 'bg-gray-100 text-gray-500',
  Active: 'bg-emerald-50 text-emerald-600',
  Scheduled: 'bg-amber-50 text-amber-600',
  Expired: 'bg-rose-50 text-rose-500',
  Draft: 'bg-gray-100 text-gray-500',
};

const POSITION_STYLES = {
  blue: 'bg-blue-50 text-blue-600',
  purple: 'bg-purple-50 text-purple-600',
  orange: 'bg-orange-50 text-orange-600',
};

/* ================================================================== */
/*  Main page                                                          */
/* ================================================================== */

export default function HomeBanners() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All Status');
  const [platform, setPlatform] = useState('All Platforms');
  const [selectedRows, setSelectedRows] = useState([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const {
    items, total, summary, reload, details, setDetails, openDetails,
    editing, setEditing, openEdit, remove, removeMany, archive,
  } = useBanners('HOME', {
    page,
    limit: pageSize,
    search: search || undefined,
    status: status === 'All Status' ? undefined : status.toUpperCase(),
    platform: platform === 'All Platforms' ? undefined : platform.toUpperCase(),
    dateFrom: dateFrom ? new Date(`${dateFrom}T00:00:00`).toISOString() : undefined,
    dateTo: dateTo ? new Date(`${dateTo}T23:59:59`).toISOString() : undefined,
  });
  const tones = { TOP_SLIDER: 'blue', MIDDLE_BANNER: 'purple', BOTTOM_BANNER: 'orange' };
  const rows = items.map((b) => {
    const [position = '-', positionSub = ''] = (b.position || '').split('_');
    return {
      publicId: b.publicId,
      id: b.displayCode,
      name: b.title,
      sub: titleCase(b.category).replace('_', ' '),
      thumbUrl: b.imageUrl,
      position,
      positionSub,
      posTone: tones[b.position] || 'blue',
      priority: b.priority,
      starred: b.priority <= 2,
      platforms: [...new Set(b.platforms.map((p) => (p === 'WEB' ? 'web' : 'mobile')))],
      status: titleCase(b.status),
    };
  });
  const selectedIds = () => rows.filter((r) => selectedRows.includes(r.id)).map((r) => r.publicId);

  const columns = [
    {
      key: 'name',
      label: 'Banner ID / Name',
      width: '2fr',
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetails(row)}
          className="flex w-full items-center gap-3 rounded-lg text-left transition hover:bg-indigo-50/70 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <img src={row.thumbUrl} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-gray-800">{row.name}</div>
            <div className="truncate text-xs text-gray-400">
              #{row.id} • {row.sub}
            </div>
          </div>
        </button>
      ),
    },
    {
      key: 'position',
      label: 'Position',
      width: '1fr',
      render: (row) => (
        <div className="flex flex-col gap-1">
          <span
            className={`inline-block w-fit rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide ${POSITION_STYLES[row.posTone]}`}
          >
            {row.position}
          </span>
          <span className="text-[11px] font-medium text-gray-400">{row.positionSub}</span>
        </div>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      width: '0.8fr',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <Star
            className={`h-3.5 w-3.5 ${row.starred ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
          />
          {row.priority}
        </div>
      ),
    },
    {
      key: 'platform',
      label: 'Platform',
      width: '0.8fr',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-gray-400">
          {row.platforms.map((p) => {
            const Icon = PLATFORM_ICON[p];
            return <Icon key={p} className="h-4 w-4" />;
          })}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      width: '1fr',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[row.status]}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Home Banner Management</h1>
            <p className="mt-1 max-w-xl text-sm text-gray-500">
              Manage promotional banners displayed on the home screen. Schedule campaigns, organize display
              priority, monitor performance, and optimize user engagement.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button data-unwired
              type="button"
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <Upload className="h-4 w-4" />
              Export
            </button>
            <button data-manage onClick={() => setEditing({})}
              type="button"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-200 hover:from-indigo-500 hover:to-violet-500"
            >
              <Plus className="h-4 w-4" />
              Add New Banner
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-8">
          <StatCard icon={Sparkles} label="Total Banners" value={summary.total ?? 0} tone="violet" progress={summary.total ? Math.round((summary.active / summary.total) * 100) : 0} />
          <StatCard icon={CheckCircle2} label="Active" value={summary.active ?? 0} tone="green" sparkline={[4, 7, 5, 9, 8, 12, 10]} />
          <StatCard icon={Clock} label="Scheduled" value={summary.scheduled ?? 0} tone="amber" sparkline={[6, 5, 8, 6, 9, 7, 8]} />
          <StatCard icon={XCircle} label="Expired" value={summary.expired ?? 0} tone="red" sparkline={[10, 12, 9, 14, 11, 15, 13]} />
          <StatCard icon={FileText} label="Draft" value={summary.draft ?? 0} tone="slate" sparkline={[3, 4, 3, 5, 4, 5, 4]} />
          <StatCard icon={MousePointerClick} label="Total Clicks" value={String(summary.totalClicks ?? 0)} tone="blue" sparkline={[5, 8, 7, 11, 10, 13, 15]} />
          <StatCard icon={Sparkles} label="Banner CTR" value={`${summary.ctr ?? 0}%`} filled sparkline={[4, 6, 5, 8, 7, 10, 9]} />
          <StatCard icon={Eye} label="Impressions" value={String(summary.totalImpressions ?? 0)} tone="slate" sparkline={[8, 10, 9, 12, 11, 13, 12]} />
        </div>

        {/* Filters + Preview row */}
        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
          {/* Filters card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Date Range
                </label>
                <div className="flex gap-2">
              {[[dateFrom, setDateFrom, 'From'], [dateTo, setDateTo, 'To']].map(([value, set, label]) => (
                <input key={label} type="date" aria-label={label} value={value} onChange={(e) => { set(e.target.value); setPage(1); }} className="rounded-lg border border-gray-200 px-2 py-1.5 text-sm" />
              ))}
            </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-500">Status</label>
                <div className="relative">
                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setPage(1);
                    }}
                    className="w-full appearance-none rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none hover:border-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Scheduled</option>
                    <option>Expired</option>
                    <option>Draft</option>
                <option>Paused</option>
                <option>Archived</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-500">Platform</label>
                <div className="relative">
                  <select
                    value={platform}
                    onChange={(e) => { setPlatform(e.target.value); setPage(1); }}
                    className="w-full appearance-none rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none hover:border-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option>All Platforms</option>
                    <option>Android</option>
                <option>iOS</option>
                <option>Web</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>
            </div>
            <button data-unwired
              type="button"
              className="mt-4 flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Advanced Filters
            </button>
          </div>

          {/* Live preview card */}
          <div className="flex flex-col items-center rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-3 w-full text-sm font-semibold text-gray-800">Live App Preview</div>
            <div className="relative w-[190px] rounded-[28px] border-[8px] border-gray-900 bg-gray-900 shadow-lg">
              <div className="flex items-center justify-between px-3 pb-1 pt-2 text-[9px] font-medium text-white">
                <span>9:41</span>
                <div className="flex items-center gap-1">
                  <Signal className="h-2.5 w-2.5" />
                  <Wifi className="h-2.5 w-2.5" />
                  <BatteryFull className="h-2.5 w-2.5" />
                </div>
              </div>
              <div className="rounded-[20px] bg-white">
                <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
                  <div className="h-3 w-3 rounded-full bg-gray-200" />
                  <div className="h-2 flex-1 rounded-full bg-gray-100" />
                  <Search className="h-3 w-3 text-gray-300" />
                </div>
                <div className="p-2.5">
                  <div className="flex h-24 flex-col justify-between rounded-xl bg-gradient-to-br from-orange-400 via-pink-500 to-fuchsia-600 p-2.5 text-white">
                    <span className="w-fit rounded-full bg-white/20 px-2 py-0.5 text-[8px] font-semibold">
                      WELCOME BONUS
                    </span>
                    <div>
                      <div className="text-[11px] font-bold leading-tight">GET 500 COINS</div>
                      <div className="text-[8px] opacity-90">1 MONTH FREE PREMIUM</div>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-center gap-1">
                    <span className="h-1 w-4 rounded-full bg-indigo-500" />
                    <span className="h-1 w-1 rounded-full bg-gray-200" />
                    <span className="h-1 w-1 rounded-full bg-gray-200" />
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-8 rounded-lg bg-gray-100" />
                    ))}
                  </div>
                  <div className="mt-2 h-14 rounded-lg bg-gray-50" />
                </div>
                <div className="flex items-center justify-around border-t border-gray-100 py-2 text-indigo-500">
                  <div className="h-3.5 w-3.5 rounded-sm bg-indigo-500" />
                  <div className="h-3.5 w-3.5 rounded-sm bg-gray-200" />
                  <div className="h-3.5 w-3.5 rounded-sm bg-gray-200" />
                  <div className="h-3.5 w-3.5 rounded-sm bg-gray-200" />
                </div>
              </div>
            </div>
            <button data-unwired
              type="button"
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Preview
            </button>
          </div>
        </div>

        {/* Search bar above table */}
        <div className="mb-3">
          <TableSearch
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search banners by name or ID..."
            className="max-w-xs"
          />
        </div>

        {/* Table — imported from ./components/DataTable, not redefined here */}
        <DataTable
          columns={columns}
          data={rows}
          rowKey="id"
          selectable
          selectedRows={selectedRows}
          onSelectRows={setSelectedRows}
          onEditRow={openEdit}
          onDeleteRow={remove}
          onDeleteSelected={() => {
              removeMany(selectedIds());
              setSelectedRows([]);
            }}
          emptyMessage="No banners found"
        />

        {/* Pagination — imported from ./components/TablePagination, not redefined here */}
        <TablePagination
          page={page}
          pageSize={pageSize}
          totalItems={total}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>
        <BannerDetailsModelbox
        isOpen={Boolean(details)}
        banner={details}
        onClose={() => setDetails(null)}
        onArchive={archive}
        onEdit={openEdit}
      />
      {editing && (
        <BannerForm banner={editing} bannerType="HOME" onClose={() => setEditing(null)} onSaved={reload} />
      )}
    </div>
  );
}