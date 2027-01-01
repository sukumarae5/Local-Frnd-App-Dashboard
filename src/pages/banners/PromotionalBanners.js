import { useEffect, useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  Download,
  Plus,
  Image as ImageIcon,
  Rocket,
  Target,
  Search,
  Menu,
  Smartphone,
  Grid3x3,
  Monitor,
  Bell,
  MessageSquare,
  Play,
} from 'lucide-react';

/* Reused from the shared table kit */
import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';
import BannerDetailsModelbox from './BannerDetailsModelbox';
import BannerForm from './BannerForm';
import useBanners, { titleCase } from './useBanners';
import { bannerDistribution, bannerTop } from '../../api/BannersApi';

/* ================================================================== */
/*  Sample data                                                        */
/* ================================================================== */

const PLATFORM_ICON = { mobile: Smartphone, grid: Grid3x3, monitor: Monitor };

const PRIORITY_STYLES = {
  HIGH: 'bg-orange-100 text-orange-600',
  MEDIUM: 'bg-purple-100 text-purple-500',
  LOW: 'bg-gray-100 text-gray-500',
};

const STATUS_DOT = {
  Paused: 'text-orange-500',
  Draft: 'text-gray-400',
  Expired: 'text-rose-500',
  Archived: 'text-gray-400',
  Active: 'text-indigo-600',
  Scheduled: 'text-gray-400',
};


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
    <svg viewBox="0 0 100 24" className="h-8 w-full" preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ================================================================== */
/*  Stat card                                                          */
/* ================================================================== */

function StatCard({ icon: Icon, iconBg, iconText, label, value, trend, sparkline, filled, filledNote, progress }) {
  if (filled) {
    return (
      <div className="flex min-w-[160px] flex-1 flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white shadow-sm shadow-indigo-200">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-white/85">{label}</span>
          <span className="rounded-lg bg-white/15 p-1.5">
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 text-[26px] font-semibold leading-none">{value}</div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
          <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-2 text-[11px] text-white/75">{filledNote}</div>
      </div>
    );
  }

  return (
    <div className="flex min-w-[160px] flex-1 flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-gray-500">{label}</span>
        <span className={`rounded-lg p-1.5 ${iconBg} ${iconText}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-2 text-[26px] font-semibold text-gray-800">{value}</div>
      <div className="mt-1 flex items-center gap-2">
        {trend && <span className="text-[11px] font-medium text-emerald-600">{trend}</span>}
      </div>
      <div className="mt-1">
        <Sparkline color={iconText === 'text-orange-500' ? '#f97316' : '#8b5cf6'} points={sparkline} />
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Donut chart                                                        */
/* ================================================================== */

function EngagementDonut({ segments, centerValue, centerLabel }) {
  const radius = 70;
  const stroke = 22;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 180" className="h-44 w-44 -rotate-90">
        <circle cx="90" cy="90" r={radius} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
        {segments.map((seg) => {
          const segLength = (seg.pct / 100) * circumference;
          const dasharray = `${segLength} ${circumference - segLength}`;
          const dashoffset = -offsetAcc;
          offsetAcc += segLength;
          return (
            <circle
              key={seg.label}
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={dasharray}
              strokeDashoffset={dashoffset}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>
      <div className="-mt-[116px] flex flex-col items-center">
        <div className="text-2xl font-bold text-gray-800">{centerValue}</div>
        <div className="text-[11px] font-medium tracking-wide text-gray-400">{centerLabel}</div>
      </div>
      <div className="mt-6 flex w-full flex-col gap-2">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
              <span className="text-gray-500">{seg.label}</span>
            </div>
            <span className="font-medium text-gray-700">{seg.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Main page                                                          */
/* ================================================================== */

export default function PromotionalBanners() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const {
    items, total, summary, reload, details, setDetails, openDetails,
    editing, setEditing, openEdit, remove, archive,
  } = useBanners('PROMOTIONAL', { page, limit: pageSize });
  const [distribution, setDistribution] = useState([]);
  const [top, setTop] = useState([]);

  useEffect(() => {
    bannerDistribution('PROMOTIONAL').then(setDistribution).catch(() => {});
    bannerTop('PROMOTIONAL').then(setTop).catch(() => {});
  }, [items]);

  const rows = items.map((b) => ({
    publicId: b.publicId,
    id: b.displayCode,
    name: b.title,
    thumbUrl: b.imageUrl,
    sub: `${{ users: 'Male', rjs: 'Female', all: 'Male and Female' }[b.appAudience]} · ${
      b.endAt ? `Ends ${new Date(b.endAt).toLocaleDateString()}` : 'Permanent Campaign'
    }`,
    priority: b.priorityLabel,
    platforms: [...new Set(b.platforms.map((p) => (p === 'WEB' ? 'monitor' : 'mobile')))],
    status: titleCase(b.status),
  }));

  const columns = [
    {
      key: 'thumb',
      label: 'Banner',
      width: '64px',
      render: (row) => <img src={row.thumbUrl} alt="" className="h-10 w-14 rounded-lg object-cover" />,
    },
    {
      key: 'name',
      label: 'Campaign Name',
      width: '2fr',
      render: (row) => (
        <div>
          <div className="text-sm font-semibold text-gray-800">{row.name}</div>
          <div className="text-xs text-gray-400">{row.sub}</div>
        </div>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      width: '1fr',
      render: (row) => (
        <span className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide ${PRIORITY_STYLES[row.priority]}`}>
          {row.priority}
        </span>
      ),
    },
    {
      key: 'platform',
      label: 'Platform',
      width: '1fr',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-gray-400">
          {row.platforms.map((p, i) => {
            const Icon = PLATFORM_ICON[p];
            return <Icon key={i} className="h-4 w-4" />;
          })}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      width: '1fr',
      render: (row) => (
        <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${STATUS_DOT[row.status]}`}>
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
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Promotional Banner
              <br />
              Management
            </h1>
            <p className="mt-2 max-w-md text-sm text-gray-500">
              Create, monitor, and optimize your app-wide promotional campaigns. Manage coin offers, recharges, and
              subscriptions across all regions.
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-2">
              <button data-unwired
                type="button"
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Advanced Filter
              </button>
              <button data-unwired
                type="button"
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
            <button data-manage onClick={() => setEditing({})}
              type="button"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-200 hover:from-indigo-500 hover:to-violet-500"
            >
              <Plus className="h-4 w-4" />
              Create Promotional Banner
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            icon={ImageIcon}
            iconBg="bg-blue-50"
            iconText="text-blue-500"
            label="Total Banners"
            value={summary.total ?? 0}
            sparkline={[4, 6, 5, 7, 6, 8, 9]}
          />
          <StatCard
            icon={Rocket}
            iconBg="bg-violet-50"
            iconText="text-violet-500"
            label="Active Campaigns"
            value={summary.active ?? 0}
            sparkline={[3, 5, 4, 6, 5, 6, 7]}
          />
          <StatCard
            icon={Target}
            iconBg="bg-orange-50"
            iconText="text-orange-500"
            label="Total Clicks"
            value={String(summary.totalClicks ?? 0)}
            sparkline={[5, 7, 6, 9, 8, 11, 10]}
          />
          <StatCard
            icon={ImageIcon}
            label="Avg Conversion Rate"
            value={`${Number(summary.totalClicks) ? ((Number(summary.totalConversions) / Number(summary.totalClicks)) * 100).toFixed(2) : 0}%`}
            filled
            progress={summary.total ? Math.round((summary.active / summary.total) * 100) : 0}
            filledNote={top[0] ? `Top: ${top[0].title}` : ''}
          />
        </div>

        {/* Active campaigns + phone preview */}
        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_260px]">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-800">Active Campaigns</h2>
              <div className="flex items-center gap-3 text-gray-400">
                <Search className="h-4 w-4 cursor-pointer hover:text-gray-600" />
                <Menu className="h-4 w-4 cursor-pointer hover:text-gray-600" />
              </div>
            </div>

            <DataTable columns={columns} data={rows}
              onRowClick={openDetails}
              onEditRow={openEdit}
              onDeleteRow={remove} rowKey="id" emptyMessage="No campaigns found" />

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

          {/* Phone preview */}
          <div className="flex flex-col items-center">
            <div className="w-full overflow-hidden rounded-[28px] border-[8px] border-gray-900 bg-gray-900 shadow-lg">
              <div className="rounded-[20px] bg-white">
                <div className="flex items-center justify-between bg-indigo-600 px-3 py-3 text-white">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-white/25" />
                    <span className="text-sm font-semibold">LokalFrnd</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bell className="h-3.5 w-3.5" />
                    <MessageSquare className="h-3.5 w-3.5" />
                  </div>
                </div>
                <div className="relative flex h-28 flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-700 via-fuchsia-700 to-orange-400 p-3 text-white">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-white/20 px-1.5 py-0.5 text-[9px] font-bold">50% EXTRA</span>
                    <Play className="h-4 w-4 fill-white/90 text-white/90" />
                  </div>
                  <div className="flex items-center justify-between text-[9px] font-medium">
                    <span>00:42:15 left</span>
                  </div>
                </div>
                <div className="p-3">
                  <div className="mb-3 flex justify-center gap-1">
                    <span className="h-1 w-4 rounded-full bg-indigo-500" />
                    <span className="h-1 w-1 rounded-full bg-gray-200" />
                    <span className="h-1 w-1 rounded-full bg-gray-200" />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-10 rounded-lg bg-indigo-50" />
                    ))}
                  </div>
                  <div className="mt-3 h-20 rounded-lg bg-indigo-50" />
                  <div className="mt-3 h-20 rounded-lg bg-indigo-50" />
                </div>
              </div>
            </div>
            <p className="mt-3 max-w-[220px] text-center text-[11px] text-gray-400">
              Live Preview: Real-time banner rendering on iOS device
            </p>
          </div>
        </div>

        {/* Engagement distribution + top performing */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-gray-800">Engagement Distribution</h2>
            <EngagementDonut
              centerValue={String(summary.totalClicks ?? 0)}
              centerLabel="TOTAL HITS"
              segments={distribution.map((d, i) => ({
                label: titleCase(d.category).replace('_', ' '),
                pct: d.percentage,
                color: ['#4f46e5', '#7c3aed', '#c2410c', '#0ea5e9', '#94a3b8'][i % 5],
              }))}
            />
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-gray-800">Top Performing</h2>
            <p className="mb-4 text-xs text-gray-400">By total clicks</p>
            <div className="flex flex-col gap-3">
              {top.map((b, i) => ({ rank: i + 1, name: b.title, rate: `${b.ctr}%` })).map((item) => (
                <div key={item.rank} className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
                      #{item.rank}
                    </span>
                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-indigo-600">{item.rate}</span>
                </div>
              ))}
            </div>
            <button data-unwired type="button" className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-700">
              View All Performance Metrics
            </button>
          </div>
        </div>
      </div>
      <BannerDetailsModelbox
        isOpen={Boolean(details)}
        banner={details}
        onClose={() => setDetails(null)}
        onArchive={archive}
        onEdit={openEdit}
      />
      {editing && (
        <BannerForm banner={editing} bannerType="PROMOTIONAL" onClose={() => setEditing(null)} onSaved={reload} />
      )}
    </div>
  );
}