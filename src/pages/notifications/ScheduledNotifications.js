import React, { useMemo, useState } from "react";
import {
  BellRing,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Mail,
  MessageSquareText,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

const statCards = [
  {
    label: "Total Scheduled",
    value: "684",
    note: "+12% from last month",
    icon: CalendarDays,
    iconBg: "bg-indigo-50",
    iconClass: "text-indigo-600",
    noteClass: "text-indigo-500",
    spark: [18, 20, 22, 21, 25, 27, 29],
    sparkClass: "bg-indigo-200",
  },
  {
    label: "Today",
    value: "42",
    note: "Next delivery in 15 min",
    icon: Clock3,
    iconBg: "bg-violet-50",
    iconClass: "text-violet-600",
    noteClass: "text-slate-400",
    spark: [8, 10, 9, 12, 11, 14, 13],
    sparkClass: "bg-violet-200",
  },
  {
    label: "Est. Recipients",
    value: "2.8M",
    note: "All audience groups",
    icon: Users,
    iconBg: "bg-amber-50",
    iconClass: "text-amber-600",
    noteClass: "text-amber-500",
    spark: [10, 14, 12, 17, 15, 21, 18],
    sparkClass: "bg-amber-200",
  },
  {
    label: "Pending Approval",
    value: "12",
    note: "Requires immediate action",
    icon: BellRing,
    iconBg: "bg-red-50",
    iconClass: "text-red-500",
    noteClass: "text-red-500",
    spark: [7, 9, 8, 10, 12, 9, 13],
    sparkClass: "bg-red-200",
  },
];

const scheduledRows = [
  { id: "#CP-8291", name: "Premium Subscription Reminder", sub: "Target: Premium Users", channel: "Push", recipients: "142,500", schedule: "Nov 15, 2023", status: "Scheduled" },
  { id: "#CP-8290", name: "Weekend Brunch Offer", sub: "Audience: City Users", channel: "SMS", recipients: "58,800", schedule: "Nov 18, 2023", status: "Scheduled" },
  { id: "#CP-8289", name: "Onboarding Day 7", sub: "Automated Trigger", channel: "Email", recipients: "24,100", schedule: "Nov 20, 2023", status: "Scheduled" },
  { id: "#CP-8288", name: "Wallet Bonus Alert", sub: "High value users", channel: "Push", recipients: "89,450", schedule: "Nov 22, 2023", status: "Scheduled" },
  { id: "#CP-8287", name: "Refer & Earn Reminder", sub: "Referral segment", channel: "SMS", recipients: "72,300", schedule: "Nov 24, 2023", status: "Scheduled" },
  { id: "#CP-8286", name: "Monthly Product Digest", sub: "All active users", channel: "Email", recipients: "310,800", schedule: "Nov 26, 2023", status: "Scheduled" },
  { id: "#CP-8285", name: "Flash Sale Push", sub: "Engaged buyers", channel: "Push", recipients: "124,100", schedule: "Nov 28, 2023", status: "Scheduled" },
  { id: "#CP-8284", name: "Payment Reminder", sub: "Pending invoices", channel: "SMS", recipients: "45,600", schedule: "Nov 29, 2023", status: "Scheduled" },
  { id: "#CP-8283", name: "Welcome Journey Day 3", sub: "New users", channel: "Email", recipients: "35,940", schedule: "Dec 01, 2023", status: "Scheduled" },
  { id: "#CP-8282", name: "Premium Upgrade Prompt", sub: "Free tier users", channel: "Push", recipients: "102,220", schedule: "Dec 03, 2023", status: "Scheduled" },
  { id: "#CP-8281", name: "Weekend Promo Reminder", sub: "Metro audience", channel: "SMS", recipients: "66,210", schedule: "Dec 05, 2023", status: "Scheduled" },
  { id: "#CP-8280", name: "Year End Update", sub: "All users", channel: "Email", recipients: "521,400", schedule: "Dec 07, 2023", status: "Scheduled" },
];

const channelDistribution = [
  { name: "Push", value: 38, color: "#5B5BEF" },
  { name: "Email", value: 32, color: "#64748B" },
  { name: "SMS", value: 20, color: "#FDBA74" },
  { name: "In-App", value: 10, color: "#FCA5A5" },
];

const trendData = [
  { date: "Nov 10", volume: 18 },
  { date: "Nov 15", volume: 26 },
  { date: "Nov 20", volume: 24 },
  { date: "Nov 25", volume: 42 },
  { date: "Nov 30", volume: 46 },
  { date: "Dec 01", volume: 19 },
  { date: "Dec 05", volume: 49 },
  { date: "Dec 10", volume: 62 },
  { date: "Dec 12", volume: 51 },
];

const calendarWeeks = [
  [
    { day: "", muted: true }, { day: "", muted: true }, { day: "1" }, { day: "2" },
    { day: "3", events: [{ text: "Push Sale", tone: "amber" }, { text: "SMS Flow", tone: "orange" }] },
    { day: "4" }, { day: "5" },
  ],
  [
    { day: "6" }, { day: "7", events: [{ text: "Email Seq.", tone: "blue" }] }, { day: "8" }, { day: "9" }, { day: "10" }, { day: "11" }, { day: "12" },
  ],
  [
    { day: "13" }, { day: "14" }, { day: "15", selected: true, events: [{ text: "Meeting...", tone: "indigo" }] }, { day: "16" }, { day: "17" }, { day: "18" }, { day: "19" },
  ],
  [
    { day: "20" }, { day: "21" }, { day: "22" }, { day: "23" }, { day: "24" }, { day: "25" }, { day: "26" },
  ],
  [
    { day: "27" }, { day: "28" }, { day: "29" }, { day: "30" }, { day: "", muted: true }, { day: "", muted: true }, { day: "", muted: true },
  ],
];

const inputClass = "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[10px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

const SelectField = ({ value, onChange, children, className = "" }) => (
  <div className={`relative ${className}`}>
    <select value={value} onChange={onChange} className={`${inputClass} appearance-none pr-8`}>
      {children}
    </select>
    <ChevronDown size={12} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
  </div>
);

const StatCard = ({ label, value, note, icon: Icon, iconBg, iconClass, noteClass, spark, sparkClass }) => (
  <article className="h-[102px] rounded-xl border border-slate-200 bg-white p-3 shadow-[0_3px_14px_rgba(15,23,42,0.05)]">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[8px] font-semibold text-slate-500">{label}</p>
        <p className="mt-2 text-[13px] font-bold text-slate-800">{value}</p>
      </div>
      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBg}`}>
        <Icon size={14} className={iconClass} />
      </span>
    </div>
    <div className="mt-2 flex items-end justify-between gap-2">
      <p className={`text-[7px] font-medium ${noteClass}`}>{note}</p>
      <div className="flex h-5 items-end gap-0.5">
        {spark.map((height, index) => (
          <span key={index} className={`w-1 rounded-full ${sparkClass}`} style={{ height: `${Math.max(4, height / 2)}px` }} />
        ))}
      </div>
    </div>
  </article>
);

const ChannelBadge = ({ channel }) => {
  const config = {
    Push: { icon: Smartphone, className: "text-indigo-600" },
    SMS: { icon: MessageSquareText, className: "text-amber-600" },
    Email: { icon: Mail, className: "text-blue-600" },
  };
  const item = config[channel] || config.Push;
  const Icon = item.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-medium ${item.className}`}>
      <Icon size={11} />{channel}
    </span>
  );
};

const CalendarPanel = () => (
  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
      <div className="flex items-center gap-2">
        <h2 className="text-[10px] font-semibold text-slate-800">November 2023</h2>
        <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
          {["Month", "Week", "Day"].map((item, index) => (
            <button key={item} type="button" className={`rounded-md px-2.5 py-1 text-[7px] font-medium ${index === 0 ? "bg-slate-100 text-slate-700" : "text-slate-400 hover:text-slate-600"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className="rounded-md p-1 text-slate-400 hover:bg-slate-50"><ChevronLeft size={13} /></button>
        <button type="button" className="rounded-md px-2 py-1 text-[8px] font-medium text-indigo-600">Today</button>
        <button type="button" className="rounded-md p-1 text-slate-400 hover:bg-slate-50"><ChevronRight size={13} /></button>
      </div>
    </div>

    <div className="grid grid-cols-7 border-b border-slate-100 bg-[#FBFCFE]">
      {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => (
        <div key={day} className="border-r border-slate-100 py-2 text-center text-[7px] font-semibold text-slate-400 last:border-r-0">{day}</div>
      ))}
    </div>

    <div className="grid grid-cols-7">
      {calendarWeeks.flat().map((cell, index) => (
        <div key={index} className={`relative min-h-[68px] border-b border-r border-slate-100 p-1.5 last:border-r-0 ${cell.selected ? "ring-1 ring-inset ring-indigo-500" : ""} ${cell.muted ? "bg-slate-50/50" : "bg-white"}`}>
          {cell.day && <span className="text-[7px] font-medium text-slate-500">{cell.day}</span>}
          <div className="mt-1 space-y-1">
            {cell.events?.map((event) => (
              <div key={event.text} className={`truncate rounded px-1 py-0.5 text-[6px] font-medium ${event.tone === "indigo" ? "bg-indigo-600 text-white" : event.tone === "blue" ? "bg-blue-50 text-blue-600" : event.tone === "orange" ? "bg-orange-50 text-orange-600" : "bg-amber-50 text-amber-600"}`}>
                {event.text}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

const CampaignDetails = ({ onClose }) => (
  <section className="overflow-hidden rounded-xl border border-indigo-100 bg-white shadow-[0_5px_22px_rgba(79,70,229,0.12)]">
    <div className="flex items-start justify-between bg-[#5B5BEF] px-4 py-3 text-white">
      <div>
        <p className="text-[10px] font-semibold">Campaign Details</p>
        <p className="mt-0.5 text-[7px] text-indigo-100">#CP-8291 • Scheduled</p>
      </div>
      <button type="button" onClick={onClose} className="rounded-md p-1 text-indigo-100 hover:bg-white/10 hover:text-white"><X size={14} /></button>
    </div>

    <div className="p-3">
      <div className="flex items-center gap-3 rounded-xl bg-[#F0F1FF] p-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white"><Users size={15} /></span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold text-slate-700">Premium Subscription</p>
          <p className="mt-0.5 text-[7px] text-slate-400">Reminder</p>
          <span className="mt-1 inline-flex rounded-full bg-orange-50 px-2 py-0.5 text-[6px] font-semibold text-orange-500">PROMOTION</span>
        </div>
      </div>

      <div className="mt-3">
        <p className="text-[8px] font-semibold text-slate-600">Push Notification Preview (iOS)</p>
        <div className="mt-2 rounded-xl border border-slate-200 bg-[#F7F8FB] p-3">
          <div className="flex gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white"><BellRing size={12} /></span>
            <div>
              <p className="text-[8px] font-semibold text-slate-700">Your Premium is expiring soon!</p>
              <p className="mt-1 text-[7px] leading-3 text-slate-500">Renew now to keep access to 100+ premium features and member rewards.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-slate-50 px-3 py-2"><p className="text-[6px] uppercase text-slate-400">Audience</p><p className="mt-1 text-[10px] font-semibold text-slate-700">142,500 users</p></div>
        <div className="rounded-lg bg-slate-50 px-3 py-2"><p className="text-[6px] uppercase text-slate-400">Type</p><p className="mt-1 text-[10px] font-semibold text-slate-700">One-time Push</p></div>
      </div>

      <div className="mt-3">
        <p className="text-[8px] font-semibold text-slate-600">Delivery Timeline</p>
        <div className="mt-2 space-y-2">
          {[
            ["Scheduled", "Nov 15, 2023 09:30 AM", "bg-indigo-600"],
            ["Delivery Starts", "Nov 15, 2023 09:30 AM", "bg-slate-200"],
            ["Estimated Completion", "Nov 15, 2023 09:42 AM", "bg-slate-200"],
          ].map(([title, time, dot], index) => (
            <div key={title} className="relative flex gap-2">
              {index !== 2 && <span className="absolute left-[4px] top-3 h-[calc(100%+5px)] w-px bg-slate-200" />}
              <span className={`relative z-10 mt-1 h-2.5 w-2.5 rounded-full ${dot}`} />
              <div><p className="text-[7px] font-medium text-slate-600">{title}</p><p className="text-[6px] text-slate-400">{time}</p></div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
        <button type="button" className="h-9 rounded-lg bg-indigo-600 text-[8px] font-semibold text-white">Edit Schedule</button>
        <button type="button" className="flex h-9 items-center gap-1 rounded-lg border border-red-200 px-3 text-[8px] font-semibold text-red-500"><Pause size={10} />Pause</button>
      </div>
    </div>
  </section>
);

const ChannelDistributionCard = () => (
  <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
    <h2 className="text-[9px] font-semibold text-slate-700">Channel Distribution</h2>
    <div className="relative mx-auto mt-2 h-32 w-32">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={channelDistribution} dataKey="value" innerRadius={39} outerRadius={56} startAngle={90} endAngle={-270} stroke="none">
            {channelDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><p className="text-[10px] font-bold text-slate-700">2.8M</p><p className="text-[6px] uppercase text-slate-400">Total Reach</p></div>
    </div>
    <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
      {channelDistribution.map((item) => (
        <div key={item.name} className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-[6px] text-slate-500">{item.name} ({item.value}%)</span></div>
      ))}
    </div>
  </section>
);

const RecurringTasksCard = () => (
  <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
    <div className="flex items-center justify-between"><h2 className="text-[9px] font-semibold text-slate-700">Recurring Tasks</h2><button type="button" className="text-[7px] font-semibold text-indigo-600">View All</button></div>
    <div className="mt-2 space-y-2">
      {[["Daily Digest", "Every day at 10:00 AM"], ["Weekly Wrap-up", "Friday at 06:00 PM"]].map(([title, detail]) => (
        <div key={title} className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#FBFCFE] px-2.5 py-2">
          <div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100"><RefreshCw size={10} className="text-slate-500" /></span><div><p className="text-[7px] font-semibold text-slate-700">{title}</p><p className="text-[6px] text-slate-400">{detail}</p></div></div>
          <span className="relative h-4 w-7 rounded-full bg-indigo-600"><span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full bg-white shadow" /></span>
        </div>
      ))}
    </div>
  </section>
);

const ScheduledNotifications = () => {
  const [campaigns] = useState(scheduledRows);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState({ query: "", channel: "All", audience: "All Users", status: "Scheduled" });

  const filteredCampaigns = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return campaigns.filter((campaign) => {
      const matchesQuery = !query || campaign.id.toLowerCase().includes(query) || campaign.name.toLowerCase().includes(query);
      const matchesChannel = filters.channel === "All" || campaign.channel === filters.channel;
      const matchesStatus = filters.status === "All Status" || campaign.status === filters.status;
      return matchesQuery && matchesChannel && matchesStatus;
    });
  }, [campaigns, filters]);

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredCampaigns.slice(start, start + pageSize);
  }, [filteredCampaigns, page, pageSize]);

  const columns = useMemo(() => [
    { key: "id", label: "Campaign ID", width: "100px", render: (row) => <span className="text-[8px] font-semibold text-slate-500">{row.id}</span> },
    { key: "name", label: "Campaign Name", width: "1.7fr", render: (row) => <div><p className="text-[9px] font-semibold leading-4 text-slate-700">{row.name}</p><p className="text-[6px] text-slate-400">{row.sub}</p></div> },
    { key: "channel", label: "Channel", width: "95px", render: (row) => <ChannelBadge channel={row.channel} /> },
    { key: "recipients", label: "Recipients", width: "90px", render: (row) => <span className="text-[8px] font-medium text-slate-700">{row.recipients}</span> },
    { key: "schedule", label: "Schedule", width: "105px", render: (row) => <span className="text-[8px] text-slate-500">{row.schedule}</span> },
  ], []);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#F7F8FC] p-3 font-sans text-slate-800 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1 text-[8px] text-slate-400"><span>LokalFrnd</span><span>/</span><span>Communications</span><span>/</span><span className="font-semibold text-indigo-600">Scheduled Notifications</span></div>
            <h1 className="mt-1 text-[11px] font-semibold text-slate-900">Scheduled Campaigns</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[8px] font-medium text-slate-600 shadow-sm"><Download size={11} />Export Report</button>
            <button type="button" className="flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[8px] font-semibold text-white shadow-md shadow-indigo-200"><Plus size={11} />Schedule New</button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {statCards.map((card) => <StatCard key={card.label} {...card} />)}
        </div>

        <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,2.15fr)_minmax(270px,0.85fr)]">
          <div className="min-w-0 space-y-3">
            <CalendarPanel />

            <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="grid gap-2 md:grid-cols-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[7px] font-medium text-slate-500">Search Campaigns</span>
                  <div className="relative"><Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={filters.query} onChange={(event) => updateFilter("query", event.target.value)} placeholder="Enter Campaign ID or Name..." className={`${inputClass} pl-7`} /></div>
                </label>
                <label className="flex flex-col gap-1"><span className="text-[7px] font-medium text-slate-500">Channel</span><SelectField value={filters.channel} onChange={(event) => updateFilter("channel", event.target.value)}><option>All</option><option>Push</option><option>SMS</option><option>Email</option></SelectField></label>
                <label className="flex flex-col gap-1"><span className="text-[7px] font-medium text-slate-500">Audience</span><SelectField value={filters.audience} onChange={(event) => updateFilter("audience", event.target.value)}><option>All Users</option><option>Premium Users</option><option>New Users</option></SelectField></label>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <SelectField className="w-[130px]" value={filters.status} onChange={(event) => updateFilter("status", event.target.value)}><option>Scheduled</option><option>All Status</option></SelectField>
                <button type="button" className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-[8px] font-medium text-slate-600"><MoreHorizontal size={11} />More Filters</button>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <DataTable columns={columns} data={pageRows} rowKey="id" emptyMessage="No scheduled campaigns found" />
              <TablePagination page={page} pageSize={pageSize} totalItems={filteredCampaigns.length} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} pageSizeOptions={[10, 25, 50]} />
            </section>
          </div>

          <aside className="space-y-3">
            {detailsOpen && <CampaignDetails onClose={() => setDetailsOpen(false)} />}
            {!detailsOpen && <button type="button" onClick={() => setDetailsOpen(true)} className="flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-indigo-600 text-[8px] font-semibold text-white"><Play size={10} />Open Campaign Details</button>}
            <ChannelDistributionCard />
            <RecurringTasksCard />
          </aside>
        </div>

        <section className="mt-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex items-start justify-between">
            <div><h2 className="text-[9px] font-semibold text-slate-700">Scheduled Campaign Trend</h2><p className="mt-0.5 text-[7px] text-slate-400">Projected delivery volume for the next 30 days</p></div>
            <div className="flex rounded-lg bg-slate-100 p-0.5"><button type="button" className="rounded-md bg-white px-2.5 py-1 text-[7px] font-medium text-slate-600 shadow-sm">Volume</button><button type="button" className="px-2.5 py-1 text-[7px] text-slate-400">Clicks</button></div>
          </div>

          <div className="mt-3 h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 8, bottom: 0, left: -25 }}>
                <defs><linearGradient id="scheduledTrend" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5B5BEF" stopOpacity={0.2} /><stop offset="100%" stopColor="#5B5BEF" stopOpacity={0.02} /></linearGradient></defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 7, fill: "#94A3B8" }} />
                <YAxis hide />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 9 }} />
                <Area type="monotone" dataKey="volume" stroke="#5B5BEF" strokeWidth={2} fill="url(#scheduledTrend)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ScheduledNotifications; 