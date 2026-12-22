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

const PLATFORM_ICON = { mobile: Smartphone, tablet: Tablet };

const BANNERS = [
  {
    id: 'BN-89241',
    name: 'Welcome Bonus',
    sub: 'New User Offer',
    thumb: 'from-orange-400 to-pink-500',
    position: 'TOP',
    positionSub: 'SLIDER',
    posTone: 'blue',
    priority: 1,
    starred: true,
    platforms: ['mobile', 'tablet'],
    status: 'Active',
    campaignName: 'Welcome New Users 2023',
    category: 'Promotional',
    redirectAction: 'lokalfrnd://app/wallet/bonus',
    audience: 'New Users (Registered < 7 days)',
    views: '1.2M',
    clicks: '153K',
    ctr: '12.8%',
    creativeImage: '',
  },
  {
    id: 'BN-89242',
    name: 'Buy 500 Coins',
    sub: 'Coin Sale',
    thumb: 'from-fuchsia-500 to-purple-600',
    position: 'MIDDLE',
    positionSub: 'BANNER',
    posTone: 'purple',
    priority: 4,
    starred: false,
    platforms: ['mobile'],
    status: 'Active',
  },
  {
    id: 'BN-89243',
    name: 'Premium Membership',
    sub: 'Subscription Offer',
    thumb: 'from-slate-700 to-slate-900',
    position: 'BOTTOM',
    positionSub: 'BANNER',
    posTone: 'orange',
    priority: 2,
    starred: false,
    platforms: ['mobile', 'tablet'],
    status: 'Scheduled',
  },
  {
    id: 'BN-89244',
    name: 'Weekend Flash Sale',
    sub: 'Seasonal Promo',
    thumb: 'from-amber-400 to-orange-500',
    position: 'TOP',
    positionSub: 'SLIDER',
    posTone: 'blue',
    priority: 3,
    starred: false,
    platforms: ['mobile'],
    status: 'Active',
  },
  {
    id: 'BN-89245',
    name: 'Refer a Friend',
    sub: 'Growth Campaign',
    thumb: 'from-emerald-400 to-teal-500',
    position: 'MIDDLE',
    positionSub: 'BANNER',
    posTone: 'purple',
    priority: 5,
    starred: false,
    platforms: ['mobile', 'tablet'],
    status: 'Draft',
  },
  {
    id: 'BN-89246',
    name: 'Holiday Countdown',
    sub: 'Seasonal Promo',
    thumb: 'from-red-500 to-rose-600',
    position: 'BOTTOM',
    positionSub: 'BANNER',
    posTone: 'orange',
    priority: 6,
    starred: false,
    platforms: ['mobile'],
    status: 'Expired',
  },
  {
    id: 'BN-89247',
    name: 'VIP Early Access',
    sub: 'Loyalty Offer',
    thumb: 'from-indigo-500 to-blue-600',
    position: 'TOP',
    positionSub: 'SLIDER',
    posTone: 'blue',
    priority: 2,
    starred: false,
    platforms: ['mobile', 'tablet'],
    status: 'Active',
  },
  {
    id: 'BN-89248',
    name: 'Double XP Weekend',
    sub: 'Engagement Boost',
    thumb: 'from-cyan-400 to-sky-500',
    position: 'MIDDLE',
    positionSub: 'BANNER',
    posTone: 'purple',
    priority: 4,
    starred: false,
    platforms: ['mobile'],
    status: 'Scheduled',
  },
  {
    id: 'BN-89249',
    name: 'New Player Bundle',
    sub: 'New User Offer',
    thumb: 'from-violet-500 to-purple-600',
    position: 'BOTTOM',
    positionSub: 'BANNER',
    posTone: 'orange',
    priority: 3,
    starred: false,
    platforms: ['mobile', 'tablet'],
    status: 'Active',
  },
  {
    id: 'BN-89250',
    name: 'Spring Cashback',
    sub: 'Seasonal Promo',
    thumb: 'from-lime-400 to-green-500',
    position: 'TOP',
    positionSub: 'SLIDER',
    posTone: 'blue',
    priority: 5,
    starred: false,
    platforms: ['mobile'],
    status: 'Draft',
  },
];

const STATUS_STYLES = {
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
  const [selectedBanner, setSelectedBanner] = useState(null);

  const columns = [
    {
      key: 'name',
      label: 'Banner ID / Name',
      width: '2fr',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedBanner(row)}
          className="flex w-full items-center gap-3 rounded-lg text-left transition hover:bg-indigo-50/70 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <div className={`h-10 w-14 shrink-0 rounded-lg bg-gradient-to-br ${row.thumb}`} />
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

  const filtered = useMemo(() => {
    return BANNERS.filter((b) => {
      const matchesSearch = search
        ? (b.name + b.id).toLowerCase().includes(search.toLowerCase())
        : true;
      const matchesStatus = status === 'All Status' ? true : b.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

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
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <Upload className="h-4 w-4" />
              Export
            </button>
            <button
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
          <StatCard icon={Sparkles} label="Total Banners" value="850" tone="violet" trend="+2.4%" progress={68} />
          <StatCard icon={CheckCircle2} label="Active" value="124" tone="green" sparkline={[4, 7, 5, 9, 8, 12, 10]} />
          <StatCard icon={Clock} label="Scheduled" value="45" tone="amber" sparkline={[6, 5, 8, 6, 9, 7, 8]} />
          <StatCard icon={XCircle} label="Expired" value="612" tone="red" sparkline={[10, 12, 9, 14, 11, 15, 13]} />
          <StatCard icon={FileText} label="Draft" value="69" tone="slate" sparkline={[3, 4, 3, 5, 4, 5, 4]} />
          <StatCard icon={MousePointerClick} label="Total Clicks" value="1.2M" tone="blue" trend="+14%" sparkline={[5, 8, 7, 11, 10, 13, 15]} />
          <StatCard icon={Sparkles} label="Banner CTR" value="12.4%" filled sparkline={[4, 6, 5, 8, 7, 10, 9]} />
          <StatCard icon={Eye} label="Impressions" value="9.8M" tone="slate" sparkline={[8, 10, 9, 12, 11, 13, 12]} />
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
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-left text-sm text-gray-700 hover:border-gray-300"
                >
                  Oct 01 - Oct 31, 2023
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </button>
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
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-500">Platform</label>
                <div className="relative">
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none hover:border-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option>All Platforms</option>
                    <option>Mobile</option>
                    <option>Tablet</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>
            </div>
            <button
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
            <button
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
          data={filtered}
          rowKey="id"
          selectable
          selectedRows={selectedRows}
          onSelectRows={setSelectedRows}
          onEditRow={() => {}}
          onDeleteRow={() => {}}
          onDeleteSelected={() => setSelectedRows([])}
          emptyMessage="No banners found"
        />

        {/* Pagination — imported from ./components/TablePagination, not redefined here */}
        <TablePagination
          page={page}
          pageSize={pageSize}
          totalItems={850}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>
        <BannerDetailsModelbox
          isOpen={Boolean(selectedBanner)}
          banner={selectedBanner}
          onClose={() => setSelectedBanner(null)}
          onArchive={(banner) => {
            console.log('Archive banner:', banner);
            setSelectedBanner(null);
          }}
          onEdit={(banner) => {
            console.log('Edit banner:', banner);
          }}
        />
    </div>
  );
}