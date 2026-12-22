import React, { useMemo, useState } from "react";
import {
  SlidersHorizontal,
  CalendarClock,
  Download,
  Plus,
  Send,
  CalendarCheck,
  CheckCircle2,
  MailOpen,
  RotateCw,
  TriangleAlert,
  Clock,
  Pencil,
  Sparkles,
  Bold,
  Italic,
  List,
  Link2,
  Image as ImageIcon,
  Heading,
  MousePointerClick,
  GripVertical,
  Users,
  Monitor,
  Smartphone,
  Info,
  History,
  Search,
  ChevronDown,
  MoreVertical,
  ShieldCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
} from "recharts";

import DataTable from "../../components/table/DataTable";

// ---- mock data ---------------------------------------------------------

const statsRow1 = [
  { label: "TOTAL EMAILS SENT", value: "985,420", valueTone: "text-indigo-600", footer: "+12.5% this month", footerTone: "text-emerald-600", icon: Send, iconTone: "text-indigo-500" },
  { label: "SENT TODAY", value: "12,845", footer: "4.2k in queue", footerTone: "text-gray-400", icon: CalendarCheck, iconTone: "text-gray-400" },
  { label: "DELIVERY RATE", value: "99.1%", footer: "Optimal", footerTone: "text-emerald-600 font-semibold", icon: CheckCircle2, iconTone: "text-emerald-500" },
  { label: "OPEN RATE", value: "46.8%", footer: "Benchmark: 38.0%", footerTone: "text-gray-400", icon: MailOpen, iconTone: "text-sky-500" },
];

const statsRow2 = [
  { label: "CTR", value: "19.4%", footer: "42.1k clicks", footerTone: "text-gray-400", icon: RotateCw, iconTone: "text-orange-500" },
  { label: "BOUNCE RATE", value: "1.2%", footer: "-0.4% from avg", footerTone: "text-red-500", icon: TriangleAlert, iconTone: "text-red-500", accent: "border-l-[3px] border-red-500" },
  { label: "SCHEDULED", value: "18", footer: "Next in 2h 40m", footerTone: "text-gray-400", icon: Clock, iconTone: "text-violet-500" },
  { label: "DRAFTS", value: "7", footer: "Last saved: 14m ago", footerTone: "text-gray-400", icon: Pencil, iconTone: "text-gray-400" },
];

const gateways = [
  { name: "Amazon SES", status: "HEALTHY" },
  { name: "SendGrid", status: "HEALTHY" },
  { name: "Mailgun", status: "HEALTHY" },
];

const campaigns = [
  {
    id: "e1",
    name: "Premium Subscription Offer",
    category: "Promotional",
    recipients: "42,500",
    delivered: "99.4%",
    opened: "48.2%",
    clicked: "12.5%",
    status: "SENT",
    statusTone: "bg-emerald-100 text-emerald-600",
  },
  {
    id: "e2",
    name: "Weekly RJ Digest #42",
    category: "Newsletter",
    recipients: "1,240",
    delivered: "99.8%",
    opened: "62.1%",
    clicked: "24.8%",
    status: "SCHEDULED",
    statusTone: "bg-violet-100 text-violet-600",
  },
  {
    id: "e3",
    name: "Flash Sale: Electronics",
    category: "Promotional",
    recipients: "128,000",
    delivered: "98.9%",
    opened: "38.4%",
    clicked: "18.9%",
    status: "SENT",
    statusTone: "bg-emerald-100 text-emerald-600",
  },
  {
    id: "e4",
    name: "Referral Bonus Update",
    category: "Transactional",
    recipients: "5,420",
    delivered: "–",
    opened: "–",
    clicked: "–",
    status: "DRAFT",
    statusTone: "bg-gray-100 text-gray-500",
  },
];

const trendData = [
  { day: "Mon", v: 20 },
  { day: "Tue", v: 35 },
  { day: "Wed", v: 28 },
  { day: "Thu", v: 45 },
  { day: "Fri", v: 60 },
  { day: "Sat", v: 30 },
  { day: "Sun", v: 22 },
];

// ---- small building blocks ---------------------------------------------

function StatCard({ card }) {
  const Icon = card.icon;
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-4 ${card.accent ?? ""}`}>
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold tracking-wide text-gray-500">{card.label}</p>
        <Icon size={15} className={card.iconTone} />
      </div>
      <p className={`text-xl font-bold mt-2 ${card.valueTone ?? "text-gray-900"}`}>{card.value}</p>
      <p className={`text-[11px] mt-0.5 ${card.footerTone}`}>{card.footer}</p>
    </div>
  );
}

function Donut({ pct, size = 140, stroke = 14 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const successOffset = c - (pct / 100) * c;
  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#EF4444" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="#22C55E"
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={successOffset}
        strokeLinecap="butt"
      />
      <text
        x="50%"
        y="46%"
        transform={`rotate(90 ${size / 2} ${size / 2})`}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-gray-900 font-bold"
        style={{ fontSize: 22 }}
      >
        {pct}%
      </text>
      <text
        x="50%"
        y="58%"
        transform={`rotate(90 ${size / 2} ${size / 2})`}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-gray-400 font-semibold"
        style={{ fontSize: 10, letterSpacing: 1 }}
      >
        SUCCESS
      </text>
    </svg>
  );
}

// ---- main component ------------------------------------------------------

export default function Email() {
  const [previewMode, setPreviewMode] = useState("desktop");
  const [audience, setAudience] = useState("active");
  const [customAudience, setCustomAudience] = useState(false);
  const [sendMode, setSendMode] = useState("now");
  const [search, setSearch] = useState("");

  const filteredCampaigns = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return campaigns;
    return campaigns.filter(
      (c) => c.name.toLowerCase().includes(term) || c.category.toLowerCase().includes(term)
    );
  }, [search]);

  const campaignColumns = [
    {
      key: "name",
      label: "Campaign Name",
      render: (row) => <span className="text-sm font-semibold text-gray-900">{row.name}</span>,
    },
    { key: "category", label: "Category", render: (row) => <span className="text-sm text-gray-600">{row.category}</span> },
    { key: "recipients", label: "Recipients", render: (row) => <span className="text-sm text-gray-700">{row.recipients}</span> },
    {
      key: "delivered",
      label: "Delivered",
      render: (row) => (
        <span className={`text-sm font-semibold ${row.delivered !== "–" ? "text-emerald-600" : "text-gray-400"}`}>
          {row.delivered}
        </span>
      ),
    },
    { key: "opened", label: "Opened", render: (row) => <span className="text-sm text-gray-700">{row.opened}</span> },
    { key: "clicked", label: "Clicked", render: (row) => <span className="text-sm text-gray-700">{row.clicked}</span> },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span className={`text-[10px] font-semibold tracking-wide px-2.5 py-1 rounded-full ${row.statusTone}`}>
          {row.status}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      width: "48px",
      align: "center",
      render: () => (
        <button className="text-gray-400 hover:text-gray-600">
          <MoreVertical size={15} />
        </button>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f5fa] text-gray-900 p-6 font-sans">
      {/* header */}
      <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
        <div>
          <p className="text-xs text-gray-400">
            Dashboard &gt; Notifications &gt; <span className="text-indigo-600 font-medium">Email</span>
          </p>
          <h1 className="text-xl font-bold text-gray-900 mt-1">Email Campaigns</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50">
            <SlidersHorizontal size={14} /> Advanced Filters
          </button>
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50">
            <CalendarClock size={14} /> Schedule
          </button>
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50">
            <Download size={14} /> Export
          </button>
          <button className="flex items-center gap-1.5 text-sm text-white bg-indigo-600 px-3.5 py-2 rounded-lg hover:bg-indigo-500">
            <Plus size={14} /> Create Campaign
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        {statsRow1.map((c) => <StatCard key={c.label} card={c} />)}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {statsRow2.map((c) => <StatCard key={c.label} card={c} />)}
      </div>

      {/* composer / schedule / preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5 items-start">
        {/* left: campaign architect + audience */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={16} className="text-indigo-500" />
              <h3 className="text-sm font-semibold text-gray-900">Campaign Architect</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600">Campaign Name</label>
                <input
                  placeholder="Summer Loyalty Drive 2024"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Category</label>
                <select className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                  <option>Promotional</option>
                  <option>Newsletter</option>
                  <option>Transactional</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="text-xs font-medium text-gray-600">Subject Line</label>
              <input
                placeholder="Special Offer Just for You, {{first_name}}! 🎁"
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="mt-4">
              <label className="text-xs font-medium text-gray-600">Preview Text</label>
              <textarea
                rows={2}
                placeholder="Open to see your exclusive VIP discount and limited edition products..."
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none"
              />
            </div>

            <div className="mt-4">
              <label className="text-xs font-medium text-gray-600">Email Content</label>
              <div className="mt-1 border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-400">
                  <Bold size={13} />
                  <Italic size={13} />
                  <List size={13} />
                  <Link2 size={13} />
                  <ImageIcon size={13} />
                  <span className="w-px h-4 bg-gray-200 mx-1" />
                  <button className="flex items-center gap-1 text-[11px] font-medium text-gray-600 bg-white border border-gray-200 px-2 py-1 rounded-md">
                    <Heading size={12} /> Header
                  </button>
                  <button className="flex items-center gap-1 text-[11px] font-medium text-gray-600 bg-white border border-gray-200 px-2 py-1 rounded-md">
                    <MousePointerClick size={12} /> CTA
                  </button>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 py-14 text-gray-300">
                  <GripVertical size={20} />
                  <p className="text-sm text-gray-400">Drag & Drop Blocks or start typing...</p>
                </div>
              </div>
            </div>
          </div>

          {/* audience selection */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <Users size={16} className="text-indigo-500" />
              <h3 className="text-sm font-semibold text-gray-900">Audience Selection</h3>
            </div>
            <div className="flex flex-col gap-2">
              {[
                { key: "active", label: "All Active Users", meta: "Total 42,800 recipients" },
                { key: "rj", label: "Verified RJs Only", meta: "Total 1,240 recipients" },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className={`flex items-center gap-3 border rounded-xl px-3 py-2.5 cursor-pointer ${
                    audience === opt.key ? "border-indigo-300 bg-indigo-50/50" : "border-gray-100"
                  }`}
                >
                  <span
                    onClick={() => setAudience(opt.key)}
                    className={`h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      audience === opt.key ? "border-indigo-600" : "border-gray-300"
                    }`}
                  >
                    {audience === opt.key && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{opt.label}</p>
                    <p className="text-[11px] text-gray-400">{opt.meta}</p>
                  </div>
                </label>
              ))}
              <div className="flex items-center justify-between px-1 pt-1">
                <p className="text-sm text-gray-700">Custom Audience Segment</p>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customAudience}
                    onChange={() => setCustomAudience((v) => !v)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-indigo-600 transition-colors" />
                  <div className="absolute left-0.5 top-0.5 h-4 w-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* right: delivery schedule / preview / gateway */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <RotateCw size={16} className="text-indigo-500" />
              <h3 className="text-sm font-semibold text-gray-900">Delivery Schedule</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "now", label: "Send Now", icon: Send },
                { key: "schedule", label: "Schedule", icon: Clock },
                { key: "recurring", label: "Recurring", icon: RotateCw },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = sendMode === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => setSendMode(opt.key)}
                    className={`flex flex-col items-center gap-1 rounded-xl py-3 text-xs font-medium border ${
                      active
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "bg-gray-50 border-gray-100 text-gray-500"
                    }`}
                  >
                    <Icon size={16} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-3">
              <p className="text-xs text-gray-500">Scheduled Time</p>
              <p className="text-sm font-semibold text-indigo-600">ASAP (Immediate)</p>
            </div>
            <button className="w-full bg-indigo-600 text-white text-sm font-semibold rounded-xl py-2.5 mt-4 hover:bg-indigo-500">
              Finalize &amp; Blast
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">Email Preview</h3>
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setPreviewMode("desktop")}
                  className={`h-6 w-6 flex items-center justify-center rounded-md ${
                    previewMode === "desktop" ? "bg-indigo-600 text-white" : "text-gray-400"
                  }`}
                >
                  <Monitor size={13} />
                </button>
                <button
                  onClick={() => setPreviewMode("mobile")}
                  className={`h-6 w-6 flex items-center justify-center rounded-md ${
                    previewMode === "mobile" ? "bg-indigo-600 text-white" : "text-gray-400"
                  }`}
                >
                  <Smartphone size={13} />
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 overflow-hidden">
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 border-b border-gray-100">
                <span className="h-2 w-2 rounded-full bg-red-400" />
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="h-2 flex-1 bg-gray-200 rounded-full ml-2" />
              </div>
              <div className="p-3">
                <div className="h-3 w-2/3 bg-indigo-100 rounded-full mb-3" />
                <img
                  src="https://images.unsplash.com/photo-1517502884422-41eaead166d4?w=400&q=60"
                  alt="Email preview"
                  className="w-full h-28 object-cover rounded-lg"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 bg-indigo-50 rounded-lg p-3 mt-3">
              <Info size={14} className="text-indigo-500 mt-0.5 shrink-0" />
              <p className="text-[11px] text-indigo-700 leading-snug">
                Previews are rendered using the <span className="font-semibold">Titan v2 Engine</span>. Actual
                display may vary across email clients.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-[10px] font-semibold tracking-wide text-gray-400 mb-3">GATEWAY RELIABILITY</p>
            <div className="flex flex-col gap-2.5">
              {gateways.map((g) => (
                <div key={g.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-gray-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {g.name}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {g.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* recent campaigns */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <History size={16} className="text-indigo-500" />
            <h3 className="text-sm font-semibold text-gray-900">Recent Campaigns</h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search archives..."
                className="pl-8 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 w-48"
              />
            </div>
            <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">
              <SlidersHorizontal size={13} /> Filter
            </button>
          </div>
        </div>
        <DataTable columns={campaignColumns} data={filteredCampaigns} rowKey="id" emptyMessage="No campaigns match your search" />
      </div>

      {/* trend + delivery status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-900">Emails Sent Trend</h3>
            <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
              Last 30 Days <ChevronDown size={12} />
            </span>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="emailTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  tick={({ x, y, payload }) => (
                    <text
                      x={x}
                      y={y + 12}
                      textAnchor="middle"
                      className={payload.value === "Fri" ? "fill-gray-800 font-semibold" : "fill-gray-400"}
                      fontSize={11}
                    >
                      {payload.value}
                    </text>
                  )}
                  axisLine={false}
                  tickLine={false}
                />
                <Area type="monotone" dataKey="v" stroke="#4F46E5" strokeWidth={2} fill="url(#emailTrendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Delivery Status</h3>
          <div className="flex justify-center">
            <Donut pct={99.1} />
          </div>
          <div className="flex items-center justify-center gap-6 mt-3">
            <span className="flex items-center gap-1.5 text-xs text-gray-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Delivered <span className="font-medium text-gray-800">976k</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-600">
              <span className="h-2 w-2 rounded-full bg-red-500" /> Bounced <span className="font-medium text-gray-800">9.4k</span>
            </span>
          </div>
        </div>
      </div>

      {/* footer */}
      <div className="flex items-center justify-between text-[11px] text-gray-400 pt-3">
        <p className="flex items-center gap-1.5">
          <ShieldCheck size={12} /> © 2024 LokalFrnd Enterprise Admin Portal. All systems operational.
        </p>
        <div className="flex items-center gap-4">
          <span className="hover:text-gray-600 cursor-pointer">Privacy Policy</span>
          <span className="hover:text-gray-600 cursor-pointer">GDPR Compliance</span>
          <span className="hover:text-gray-600 cursor-pointer">API Docs</span>
        </div>
      </div>
    </div>
  );
}