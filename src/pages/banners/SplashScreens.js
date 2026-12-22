import { useMemo, useState } from 'react';
import {
  ChevronRight,
  SlidersHorizontal,
  RefreshCw,
  Share2,
  Download,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Zap,
  Clock,
  XCircle,
  FileText,
  Eye,
  CheckCircle2,
  Timer,
  Compass,
  Smartphone,
  Sun,
  Moon,
} from 'lucide-react';

/* Reused from the shared table kit — not redefined here */
import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';
import TableSearch from '../../components/table/TableSearch';
import SplashScreenDetailsModelbox from './SplashScreenDetailsModelbox';

/* ================================================================== */
/*  Sample data                                                        */
/* ================================================================== */

const SPLASH_SCREENS = [
  {
    id: 'SPL-001',
    thumb: 'from-indigo-700 via-violet-600 to-fuchsia-500',
    name: 'Welcome Splash',
    campaign: 'Main Welcome',
    config: 'iOS/Android',
    configSub: 'v3.2.x | P1',
    status: 'Active',
    resolution: '1080 × 1920 px',
    duration: '3.0 Seconds',
    size: '1.2 MB',
    format: 'SVG / WebGL',
    previewImage: '/assets/splash/welcome-splash-preview.png',
    timeline: [
      { title: 'Published Live', date: 'Aug 12, 2024 • 10:24 AM', tone: 'primary' },
      { title: 'Assets Uploaded', date: 'Aug 11, 2024 • 04:15 PM', tone: 'muted' },
      { title: 'Draft Created', date: 'Aug 11, 2024 • 09:00 AM', tone: 'muted' },
    ],
  },
  {
    id: 'SPL-042',
    thumb: 'from-orange-100 via-amber-100 to-orange-200',
    name: 'Diwali 2024',
    campaign: 'Festive Offer',
    config: 'All Platforms',
    configSub: 'v3.2.0 | P2',
    status: 'Scheduled',
    resolution: '1080 × 1920 px',
    duration: '4.0 Seconds',
    size: '1.6 MB',
    format: 'PNG / WebP',
    timeline: [
      { title: 'Scheduled', date: 'Oct 28, 2024 • 06:30 PM', tone: 'primary' },
      { title: 'Assets Uploaded', date: 'Oct 27, 2024 • 02:10 PM', tone: 'muted' },
      { title: 'Draft Created', date: 'Oct 26, 2024 • 11:05 AM', tone: 'muted' },
    ],
  },
  {
    id: 'SPL-028',
    thumb: 'from-sky-50 to-slate-100',
    name: 'Summer Kickoff',
    campaign: 'General Promo',
    config: 'Android Only',
    configSub: 'v3.1.5 | P3',
    status: 'Expired',
    resolution: '1080 × 1920 px',
    duration: '2.5 Seconds',
    size: '980 KB',
    format: 'PNG / WebP',
    timeline: [
      { title: 'Expired', date: 'Jun 30, 2024 • 11:59 PM', tone: 'primary' },
      { title: 'Published Live', date: 'Jun 01, 2024 • 08:00 AM', tone: 'muted' },
      { title: 'Draft Created', date: 'May 28, 2024 • 03:15 PM', tone: 'muted' },
    ],
  },
];

const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-600',
  Scheduled: 'bg-amber-50 text-amber-600',
  Expired: 'bg-rose-50 text-rose-500',
};

const DAILY_VIEWS = [40, 55, 48, 62, 58, 70, 100];
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/* ================================================================== */
/*  Stat card                                                          */
/* ================================================================== */

function StatCard({ icon: Icon, iconBg, iconText, label, value, trend }) {
  return (
    <div className="flex min-w-[120px] flex-1 flex-col gap-1 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-400">{label}</span>
        <span className={`rounded-lg p-1.5 ${iconBg} ${iconText}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-xl font-semibold text-gray-800">{value}</span>
        {trend && <span className="text-[11px] font-medium text-emerald-600">{trend}</span>}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Bar chart                                                          */
/* ================================================================== */

function DailyViewsChart({ values, labels }) {
  const max = Math.max(...values);
  return (
    <div className="flex h-24 items-end gap-2">
      {values.map((v, i) => {
        const isLast = i === values.length - 1;
        return (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className={`w-full rounded-md ${isLast ? 'bg-indigo-600' : 'bg-indigo-100'}`}
              style={{ height: `${(v / max) * 72}px` }}
            />
            <span className="text-[10px] text-gray-400">{labels[i]}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  Donut chart                                                        */
/* ================================================================== */

function SplashTypeDonut({ segments }) {
  const radius = 46;
  const stroke = 16;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 120 120" className="h-28 w-28 -rotate-90 shrink-0">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
        {segments.map((seg) => {
          const segLength = (seg.pct / 100) * circumference;
          const dasharray = `${segLength} ${circumference - segLength}`;
          const dashoffset = -offsetAcc;
          offsetAcc += segLength;
          return (
            <circle
              key={seg.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={dasharray}
              strokeDashoffset={dashoffset}
            />
          );
        })}
      </svg>
      <div className="flex flex-col gap-2.5">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
            <span className="text-gray-600">
              {seg.label} <span className="text-gray-400">({seg.pct}%)</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Main page                                                          */
/* ================================================================== */

export default function SplashScreens() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [devicePlatform, setDevicePlatform] = useState('iOS');
  const [previewTheme, setPreviewTheme] = useState('Light');
  const [selectedScreen, setSelectedScreen] = useState(null);

  const columns = [
    {
      key: 'thumb',
      label: 'Thumbnail',
      width: '72px',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedScreen(row)}
          className="rounded-lg transition hover:ring-2 hover:ring-indigo-100"
        >
          <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${row.thumb}`} />
        </button>
      ),
    },
    {
      key: 'name',
      label: 'ID & Name',
      width: '1.4fr',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedScreen(row)}
          className="w-full rounded-lg py-1 text-left transition hover:bg-indigo-50/70 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <div className="text-sm font-semibold text-gray-800">{row.name}</div>
          <div className="text-xs text-gray-400">{row.id}</div>
        </button>
      ),
    },
    {
      key: 'campaign',
      label: 'Campaign',
      width: '1fr',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedScreen(row)}
          className="w-full text-left text-sm text-gray-600 transition hover:text-indigo-600"
        >
          {row.campaign}
        </button>
      ),
    },
    {
      key: 'config',
      label: 'Config',
      width: '1.1fr',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedScreen(row)}
          className="w-full text-left"
        >
          <div className="text-sm text-gray-600">{row.config}</div>
          <div className="text-xs text-gray-400">{row.configSub}</div>
        </button>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      width: '1fr',
      render: (row) => (
        <button type="button" onClick={() => setSelectedScreen(row)}>
          <span
            className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide ${STATUS_STYLES[row.status]}`}
          >
            {row.status.toUpperCase()}
          </span>
        </button>
      ),
    },
  ];

  const filtered = useMemo(() => {
    if (!search) return SPLASH_SCREENS;
    return SPLASH_SCREENS.filter((s) => (s.name + s.id).toLowerCase().includes(search.toLowerCase()));
  }, [search]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-[1400px]">
        {/* Breadcrumb + header */}
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-sm text-gray-400">
              <span className="hover:text-gray-600">Dashboard</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="hover:text-gray-600">Banners</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-indigo-600">Splash Screens</span>
            </div>
            <h1 className="mt-1 text-xl font-semibold text-gray-900">Splash Screen Management</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Advanced Filters
            </button>
            <div className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
              <button type="button" className="rounded-lg p-2 text-gray-500 hover:bg-gray-50" aria-label="Refresh">
                <RefreshCw className="h-4 w-4" />
              </button>
              <button type="button" className="rounded-lg p-2 text-gray-500 hover:bg-gray-50" aria-label="Share">
                <Share2 className="h-4 w-4" />
              </button>
              <button type="button" className="rounded-lg p-2 text-gray-500 hover:bg-gray-50" aria-label="Download">
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          <StatCard icon={ImageIcon} iconBg="bg-indigo-50" iconText="text-indigo-600" label="Total Splash" value="180" trend="+4%" />
          <StatCard icon={Zap} iconBg="bg-emerald-50" iconText="text-emerald-600" label="Active" value="12" trend="2 Live" />
          <StatCard icon={Clock} iconBg="bg-amber-50" iconText="text-amber-500" label="Scheduled" value="8" />
          <StatCard icon={XCircle} iconBg="bg-rose-50" iconText="text-rose-500" label="Expired" value="154" />
          <StatCard icon={FileText} iconBg="bg-gray-100" iconText="text-gray-500" label="Draft" value="6" />
          <StatCard icon={Eye} iconBg="bg-sky-50" iconText="text-sky-600" label="Total Views" value="4.8M" trend="+12%" />
          <StatCard icon={CheckCircle2} iconBg="bg-violet-50" iconText="text-violet-600" label="Success Rate" value="99.8%" />
          <StatCard icon={Timer} iconBg="bg-orange-50" iconText="text-orange-500" label="Avg. Display" value="3.2s" />
        </div>

        {/* Filters + device preview */}
        <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_260px]">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="flex w-full items-center justify-between text-sm font-semibold text-gray-800"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
                Advanced Search &amp; Filters
              </span>
              {filtersOpen ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
            </button>

            {filtersOpen && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Screen Type', value: 'All Types' },
                  { label: 'Status', value: 'All Status' },
                  { label: 'Platform', value: 'iOS & And...' },
                  { label: 'App Version', value: 'v3.2.0+' },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="mb-1.5 block text-xs font-medium text-gray-400">{f.label}</label>
                    <div className="relative">
                      <select className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none hover:border-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                        <option>{f.value}</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live device preview */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-800">Live Device Preview</span>
              <div className="flex items-center rounded-lg bg-gray-100 p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setDevicePlatform('iOS')}
                  className={`flex items-center gap-1 rounded-md px-2 py-1 ${
                    devicePlatform === 'iOS' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400'
                  }`}
                >
                  <Smartphone className="h-3 w-3" />
                  iOS
                </button>
                <button
                  type="button"
                  onClick={() => setDevicePlatform('Android')}
                  className={`flex items-center gap-1 rounded-md px-2 py-1 ${
                    devicePlatform === 'Android' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400'
                  }`}
                >
                  <Smartphone className="h-3 w-3" />
                  Android
                </button>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[220px] overflow-hidden rounded-[32px] border-[8px] border-gray-900 bg-gray-900 shadow-lg">
              <div className="flex h-[300px] flex-col items-center justify-center gap-3 rounded-[22px] bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
                  <Compass className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <div className="text-base font-bold text-white">LokalFrnd</div>
                  <div className="mt-1 text-xs text-white/80">Discover your city like a local</div>
                </div>
                <div className="mt-4 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 text-xs font-medium text-gray-400">
              <button
                type="button"
                onClick={() => setPreviewTheme('Light')}
                className={`flex items-center gap-1 ${previewTheme === 'Light' ? 'text-indigo-600' : 'hover:text-gray-600'}`}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setPreviewTheme('Dark')}
                className={`flex items-center gap-1 ${previewTheme === 'Dark' ? 'text-indigo-600' : 'hover:text-gray-600'}`}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
            </div>
          </div>
        </div>

        {/* Table + charts */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_260px]">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-gray-800">Recent Splash Screens</h2>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
                Showing 1-12 of 180
              </span>
            </div>

            <div className="mb-4">
              <TableSearch
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search splash screens by name or ID..."
                className="max-w-xs"
              />
            </div>

            <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage="No splash screens found" />

            <TablePagination
              page={page}
              pageSize={pageSize}
              totalItems={180}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </div>

          {/* Side charts */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">Daily Splash Views</h3>
                <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-600">
                  Last 7 days
                  <ChevronDown className="h-3 w-3" />
                </span>
              </div>
              <DailyViewsChart values={DAILY_VIEWS} labels={DAY_LABELS} />
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-semibold text-gray-800">Splash Type Distribution</h3>
              <SplashTypeDonut
                segments={[
                  { label: 'Welcome', pct: 64, color: '#4f46e5' },
                  { label: 'Promo', pct: 28, color: '#7c3aed' },
                  { label: 'Other', pct: 8, color: '#c7d2fe' },
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      <SplashScreenDetailsModelbox
        isOpen={Boolean(selectedScreen)}
        screen={selectedScreen}
        onClose={() => setSelectedScreen(null)}
        onEdit={(screen) => {
          console.log('Edit screen:', screen);
        }}
        onMore={(screen) => {
          console.log('More screen actions:', screen);
        }}
      />
    </div>
  );
}