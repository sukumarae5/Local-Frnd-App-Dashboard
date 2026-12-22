import React, { useMemo, useState } from "react";
import {
  SlidersHorizontal,
  CalendarClock,
  Download,
  Send,
  RotateCw,
  Clock3,
  AlertCircle,
  Mail,
  MousePointerClick,
  Coins,
  PenSquare,
  Smile,
  AtSign,
  Users,
  ChevronLeft,
  ChevronDown,
  TrendingUp,
  Pencil,
  Plus,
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
  { label: "Total SMS Sent", value: "245,860", footer: "Lifetime Volume", icon: RotateCw, iconTone: "text-indigo-500", accent: "border-l-[3px] border-indigo-500" },
  { label: "SMS Sent Today", value: "8,425", footer: "vs Yesterday", delta: "+12%", deltaTone: "text-indigo-600" },
  { label: "Scheduled SMS", value: "24", footer: "Pending Delivery", icon: Clock3, iconTone: "text-amber-500" },
  { label: "Delivery Rate", value: "98.7%", footer: "System Health High", delta: "Success", deltaTone: "text-emerald-600" },
];

const statsRow2 = [
  { label: "Failed SMS", value: "1.3%", footer: "Network Issues", icon: AlertCircle, iconTone: "text-red-500" },
  { label: "Draft Campaigns", value: "9", footer: "Ready to send", icon: Mail, iconTone: "text-gray-400" },
  { label: "Click Rate (Short Links)", value: "17.8%", footer: "Avg engagement", icon: MousePointerClick, iconTone: "text-gray-400" },
  { label: "SMS Cost Today", value: "₹18,460", footer: "Credits Utilized", icon: Coins, iconTone: "text-amber-500", accent: "border-l-[3px] border-amber-500" },
];

const trendData = [
  { day: "Mon", v: 30 },
  { day: "Tue", v: 55 },
  { day: "Wed", v: 35 },
  { day: "Thu", v: 62 },
  { day: "Fri", v: 40 },
  { day: "Sat", v: 88 },
  { day: "Sun", v: 58 },
];

const gateways = [
  { name: "Twilio", initial: "T", uptime: "99.2%", uptimeTone: "text-emerald-600", bars: [1, 1, 1, 1] },
  { name: "MSG91", initial: "M", uptime: "98.8%", uptimeTone: "text-emerald-600", bars: [1, 1, 1, 1] },
  { name: "Gupshup", initial: "G", uptime: "98.5%", uptimeTone: "text-amber-500", bars: [1, 0, 1, 1] },
  { name: "AWS SNS", initial: "A", uptime: "99.0%", uptimeTone: "text-emerald-600", bars: [1, 1, 1, 1] },
];

const campaigns = [
  {
    id: "s1",
    smsId: "#SMS-92841",
    name: "Summer Flash Sale 24",
    type: "Promotional",
    recipients: "45,000",
    delivery: 98.2,
    deliveryLabel: "98.2%",
    deliveryTone: "bg-emerald-500",
    deliveryLabelTone: "text-emerald-600",
    cost: "₹6,750",
    status: "Sent",
    statusTone: "bg-emerald-100 text-emerald-600",
    actionIcon: TrendingUp,
    bucket: "completed",
  },
  {
    id: "s2",
    smsId: "#SMS-92839",
    name: "Monthly Rewards Reminder",
    type: "Engagement",
    recipients: "12,500",
    delivery: 0,
    deliveryLabel: "0% Pending",
    deliveryTone: "bg-gray-200",
    deliveryLabelTone: "text-indigo-500",
    cost: "₹1,875",
    status: "Scheduled",
    statusTone: "bg-amber-100 text-amber-600",
    actionIcon: Pencil,
    bucket: "active",
  },
  {
    id: "s3",
    smsId: "#SMS-92835",
    name: "OTP Verification Service",
    type: "System",
    recipients: "1,200",
    delivery: 85,
    deliveryLabel: "85.0%",
    deliveryTone: "bg-red-600",
    deliveryLabelTone: "text-red-500",
    cost: "₹180",
    status: "Failed",
    statusTone: "bg-red-100 text-red-500",
    actionIcon: RotateCw,
    bucket: "completed",
  },
];

// ---- small building blocks ---------------------------------------------

function StatCard({ card }) {
  const Icon = card.icon;
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-4 ${card.accent ?? ""}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">{card.label}</p>
        {Icon && <Icon size={15} className={card.iconTone} />}
        {card.delta && !Icon && (
          <span className={`text-xs font-semibold ${card.deltaTone}`}>{card.delta}</span>
        )}
      </div>
      <p className="text-xl font-bold text-gray-900 mt-2">{card.value}</p>
      <p className="text-[11px] text-gray-400 mt-0.5">{card.footer}</p>
    </div>
  );
}

function Donut({ pct, size = 120, stroke = 12 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#E5E7EB" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="#4F46E5"
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
      <text
        x="50%"
        y="46%"
        transform={`rotate(90 ${size / 2} ${size / 2})`}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-gray-900 font-bold"
        style={{ fontSize: 24 }}
      >
        {pct}%
      </text>
      <text
        x="50%"
        y="60%"
        transform={`rotate(90 ${size / 2} ${size / 2})`}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-gray-400 font-medium"
        style={{ fontSize: 10 }}
      >
        AVG
      </text>
    </svg>
  );
}

function GatewayCard({ g }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3 flex-1 min-w-[130px]">
      <span className="h-9 w-9 rounded-lg bg-gray-100 text-gray-500 font-bold flex items-center justify-center text-sm shrink-0">
        {g.initial}
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-900">{g.name}</p>
        <p className={`text-[11px] font-medium ${g.uptimeTone}`}>{g.uptime} Uptime</p>
      </div>
      <div className="flex items-end gap-0.5 h-4">
        {g.bars.map((on, i) => (
          <span
            key={i}
            className={`w-1 rounded-sm ${on ? "bg-emerald-500" : "bg-amber-500"}`}
            style={{ height: `${6 + i * 3}px` }}
          />
        ))}
      </div>
    </div>
  );
}

// ---- main component ------------------------------------------------------

export default function SMS() {
  const [sendMode, setSendMode] = useState("now");
  const [historyTab, setHistoryTab] = useState("all");

  const filteredCampaigns = useMemo(() => {
    if (historyTab === "all") return campaigns;
    return campaigns.filter((c) => c.bucket === historyTab);
  }, [historyTab]);

  const historyColumns = [
    {
      key: "smsId",
      label: "Campaign ID",
      width: "100px",
      render: (row) => <span className="text-sm font-medium text-indigo-600">{row.smsId}</span>,
    },
    {
      key: "name",
      label: "Campaign Name",
      render: (row) => <span className="text-sm font-semibold text-gray-900">{row.name}</span>,
    },
    { key: "type", label: "Type", render: (row) => <span className="text-sm text-gray-600">{row.type}</span> },
    { key: "recipients", label: "Recipients", render: (row) => <span className="text-sm text-gray-700">{row.recipients}</span> },
    {
      key: "delivery",
      label: "Delivery",
      render: (row) => (
        <div className="w-28">
          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${row.deliveryTone}`} style={{ width: `${row.delivery}%` }} />
          </div>
          <p className={`text-[10px] font-medium mt-1 ${row.deliveryLabelTone}`}>{row.deliveryLabel}</p>
        </div>
      ),
    },
    { key: "cost", label: "Cost", render: (row) => <span className="text-sm text-gray-700">{row.cost}</span> },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${row.statusTone}`}>{row.status}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "70px",
      align: "center",
      render: (row) => {
        const Icon = row.actionIcon;
        return (
          <div className="flex items-center justify-center gap-2 text-gray-400">
            <Icon size={14} />
          </div>
        );
      },
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f5fa] text-gray-900 p-6 font-sans">
      {/* header */}
      <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
        <div>
          <p className="text-xs text-gray-400">
            Dashboard &gt; Notifications &gt; <span className="text-indigo-600 font-medium">SMS</span>
          </p>
          <h1 className="text-xl font-bold text-gray-900 mt-1">SMS Notifications</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50">
            <SlidersHorizontal size={14} /> Advanced Filters
          </button>
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50">
            <CalendarClock size={14} /> Schedule SMS
          </button>
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50">
            <Download size={14} /> Export Reports
          </button>
          <button className="flex items-center gap-1.5 text-sm text-white bg-indigo-600 px-3.5 py-2 rounded-lg hover:bg-indigo-500">
            <Send size={14} /> Create SMS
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

      {/* composer + phone preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5 items-start">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <PenSquare size={16} className="text-indigo-500" />
              <h3 className="text-sm font-semibold text-gray-900">SMS Composer</h3>
            </div>
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Gateway Connected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600">Campaign Name</label>
                <input
                  placeholder="e.g. Festival Offer 2024"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">SMS Type</label>
                <select className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                  <option>Transactional (OTPs, Updates)</option>
                  <option>Promotional</option>
                  <option>Engagement</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600">Sender ID</label>
                  <input
                    defaultValue="LOKALF"
                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Gateway Route</label>
                  <select className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                    <option>Route A (High Priority)</option>
                    <option>Route B (Standard)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-gray-600">SMS Message</label>
                  <span className="text-[11px] font-medium text-indigo-600">124 / 160 Characters</span>
                </div>
                <div className="mt-1 border border-gray-200 rounded-lg">
                  <textarea
                    rows={4}
                    placeholder="Type your message here... Use {name} for personalization."
                    className="w-full px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 outline-none resize-none"
                  />
                  <div className="flex items-center gap-2 px-3 pb-2 text-gray-400">
                    <Smile size={14} />
                    <AtSign size={14} />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">Audience Selection</label>
                <div className="mt-1 flex items-center gap-3 border border-gray-200 rounded-lg bg-gray-50 p-2.5">
                  <Users size={16} className="text-indigo-500 shrink-0" />
                  <span className="text-sm font-medium text-gray-800 flex-1">Custom Selection</span>
                  <span className="text-xs font-semibold bg-indigo-600 text-white px-3 py-1.5 rounded-md whitespace-nowrap">
                    125,000 Recipients
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* send mode + actions */}
          <div className="bg-gray-50 rounded-xl p-4 mt-5">
            <div className="flex items-center gap-6">
              {[
                { key: "now", label: "Send Now" },
                { key: "later", label: "Schedule Later" },
                { key: "recurring", label: "Recurring" },
              ].map((opt) => (
                <label key={opt.key} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <span
                    onClick={() => setSendMode(opt.key)}
                    className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      sendMode === opt.key ? "border-indigo-600" : "border-gray-300"
                    }`}
                  >
                    {sendMode === opt.key && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
                  </span>
                  {opt.label}
                </label>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-4">
              <button className="text-sm font-medium text-gray-700 bg-white border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50">
                Save Draft
              </button>
              <button className="text-sm font-medium text-white bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-500">
                Launch Campaign
              </button>
            </div>
          </div>
        </div>

        {/* phone preview */}
        <div className="flex justify-center">
          <div className="w-56 rounded-[32px] bg-gray-900 p-2 shadow-lg">
            <div className="rounded-[24px] overflow-hidden bg-white relative">
              <div className="absolute left-1/2 -translate-x-1/2 top-0 w-20 h-5 bg-gray-900 rounded-b-2xl z-10" />
              <div className="flex items-center justify-between px-4 pt-2 pb-1 text-[10px] font-medium text-gray-900">
                <span>9:41</span>
                <span className="flex items-center gap-0.5">▲ ᴡɪғɪ 🔋</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100">
                <ChevronLeft size={16} className="text-indigo-600" />
                <span className="h-7 w-7 rounded-full bg-gray-100" />
                <div>
                  <p className="text-xs font-semibold text-gray-900">LokalFrnd</p>
                  <p className="text-[9px] text-gray-400">Online</p>
                </div>
              </div>
              <div className="p-3 bg-gray-50 min-h-[220px]">
                <p className="text-center text-[9px] text-gray-400 mb-2">Today 10:45 AM</p>
                <div className="bg-white rounded-xl rounded-tl-sm shadow-sm p-2.5">
                  <p className="text-[10px] text-gray-700 leading-snug">
                    Hey there! Exclusive offer just for you. Get 20% OFF on your next order with LokalFrnd. Use code:
                    SAVE20 at checkout. Click to shop: lklf.in/deals
                  </p>
                  <p className="text-[8px] text-gray-400 text-right mt-1">10:45 AM</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 border-t border-gray-100">
                <Plus size={14} className="text-gray-400" />
                <div className="flex-1 bg-gray-100 rounded-full px-3 py-1.5 text-[10px] text-gray-400">Text Message</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* campaign history */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
          <h3 className="text-sm font-semibold text-gray-900">Campaign History</h3>
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {[
              { key: "all", label: "All" },
              { key: "active", label: "Active" },
              { key: "completed", label: "Completed" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setHistoryTab(t.key)}
                className={`text-xs font-medium px-3 py-1.5 rounded-md ${
                  historyTab === t.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-400"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <DataTable columns={historyColumns} data={filteredCampaigns} rowKey="id" emptyMessage="No campaigns in this view" />
      </div>

      {/* trend + delivery status + credits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">SMS Sent Trend</h3>
              <p className="text-[11px] text-gray-400">Weekly delivery metrics</p>
            </div>
            <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
              Last 7 Days <ChevronDown size={12} />
            </span>
          </div>
          <div className="h-44 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366F1" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <Area type="monotone" dataKey="v" stroke="#4F46E5" strokeWidth={2.5} fill="url(#trendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Delivery Status</h3>
            <div className="flex justify-center">
              <Donut pct={98} />
            </div>
            <div className="flex flex-col gap-1.5 mt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-gray-600">
                  <span className="h-2 w-2 rounded-full bg-indigo-600" /> Successful
                </span>
                <span className="font-medium text-gray-800">238k</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-gray-600">
                  <span className="h-2 w-2 rounded-full bg-red-500" /> Failed
                </span>
                <span className="font-medium text-gray-800">4.2k</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-gray-600">
                  <span className="h-2 w-2 rounded-full bg-gray-300" /> Pending
                </span>
                <span className="font-medium text-gray-800">3.6k</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-5 text-white">
            <p className="text-[10px] uppercase tracking-wide text-white/70">Remaining Credits</p>
            <p className="text-2xl font-bold mt-1">1,250,000</p>
            <p className="text-[11px] text-white/70 mt-3">Cost This Month</p>
            <p className="text-sm font-semibold">₹2,45,000</p>
            <button className="w-full bg-white text-indigo-600 text-xs font-semibold rounded-lg py-2 mt-3 hover:bg-white/90">
              Recharge Now
            </button>
          </div>
        </div>
      </div>

      {/* gateway performance */}
      <h3 className="text-sm font-semibold text-gray-900 mb-2">Gateway Performance</h3>
      <div className="flex flex-wrap gap-3">
        {gateways.map((g) => (
          <GatewayCard key={g.name} g={g} />
        ))}
      </div>

      {/* floating action button */}
      <button className="fixed bottom-6 right-6 h-12 w-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg hover:bg-indigo-500">
        <Plus size={20} />
      </button>
    </div>
  );
}