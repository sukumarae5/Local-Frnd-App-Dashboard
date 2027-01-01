import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {

  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileText,
  Filter,
  Image as ImageIcon,
  List,
  Menu,
  Plus,
  Save,
  Send,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

const API = `${process.env.REACT_APP_API}/api/admin/announcements`;

const categoryStyle = {
  Promotion: "bg-orange-50 text-orange-600",
  System: "bg-slate-100 text-slate-500",
  Feature: "bg-blue-50 text-blue-600",
  General: "bg-violet-50 text-violet-600",
};

const priorityStyle = {
  High: "text-red-600",
  Medium: "text-amber-600",
  Normal: "text-slate-500",
};

const statusStyle = {
  Published: "bg-emerald-50 text-emerald-600",
  Scheduled: "bg-blue-50 text-blue-600",
  Draft: "bg-slate-100 text-slate-500",
};

const inputClass =
  "h-9 w-full rounded-lg border border-[#D9DEEA] bg-white px-3 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

const SelectField = ({ value, onChange, children }) => (
  <div className="relative">
    <select
      value={value}
      onChange={onChange}
      className={`${inputClass} appearance-none pr-8`}
    >
      {children}
    </select>
    <ChevronDown
      size={13}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
    />
  </div>
);

const SummaryCard = ({ label, value, accent = "", valueClass = "" }) => (
  <div
    className={`h-[72px] rounded-[12px] border border-slate-200 bg-white px-3 py-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)] ${
      accent ? `border-l-[3px] ${accent}` : ""
    }`}
  >
    <p className="text-[7px] font-bold uppercase tracking-[0.08em] text-slate-400">
      {label}
    </p>
    <p className={`mt-1.5 text-[13px] font-bold text-slate-800 ${valueClass}`}>
      {value}
    </p>
  </div>
);

const Announcement = () => {
  const [data, setData] = useState({ announcements: [], pagination: { total: 0 }, stats: {} });
  const [version, setVersion] = useState(0);
  const [sending, setSending] = useState(false);
  const [audience, setAudience] = useState("users");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [form, setForm] = useState({
    title: "",
    category: "General",
    priority: "Normal",
    content:
      "",
    ctaText: "",
    deepLink: "",
  });

  const [locations, setLocations] = useState({
    banner: true,
    modal: true,
    push: false,
  });

  useEffect(() => {
    let live = true;
    axios
      .get(API, { params: { page, limit: pageSize } })
      .then((res) => live && setData(res.data.data))
      .catch((err) => live && alert(err.response?.data?.message || err.message));
    return () => {
      live = false;
    };
  }, [page, pageSize, version]);

  const audienceLabel = { users: "Users", rjs: "RJs", all: "Users and RJs" };
  const rows = data.announcements.map((a) => ({
    id: `#ANN-${a.id}`,
    title: a.title,
    sub: audienceLabel[a.audience],
    category: a.category,
    priority: a.priority,
    views: a.recipients.toLocaleString("en-IN"),
    status: "Published",
  }));
  const show = (v) => (v === undefined ? "—" : v.toLocaleString("en-IN"));
  const summaryCards = [
    { label: "TOTAL ANNOUNCEMENTS", value: show(data.stats.total) },
    { label: "SENT IN LAST 30 DAYS", value: show(data.stats.last30Days) },
    { label: "NOTIFICATIONS DELIVERED", value: show(data.stats.delivered) },
  ];
  const recentActivity = data.announcements.slice(0, 4).map((a) => ({
    title: `Sent to ${audienceLabel[a.audience]}`,
    detail: a.title,
    time: new Date(a.createdAt).toLocaleString("en-IN"),
    icon: Send,
    tone: "text-indigo-600",
    bg: "bg-indigo-50",
  }));

  const columns = useMemo(
    () => [
      {
        key: "id",
        label: "ID",
        width: "78px",
        render: (row) => (
          <span className="text-[9px] font-medium text-slate-500">{row.id}</span>
        ),
      },
      {
        key: "title",
        label: "TITLE",
        width: "1.65fr",
        render: (row) => (
          <div className="min-w-0">
            <p className="text-[10px] font-semibold leading-4 text-slate-800">
              {row.title}
            </p>
            <p className="mt-0.5 text-[7px] text-slate-400">{row.sub}</p>
          </div>
        ),
      },
      {
        key: "category",
        label: "CATEGORY",
        width: "105px",
        render: (row) => (
          <span
            className={`rounded-full px-2 py-0.5 text-[7px] font-semibold ${
              categoryStyle[row.category]
            }`}
          >
            {row.category}
          </span>
        ),
      },
      {
        key: "priority",
        label: "PRIORITY",
        width: "88px",
        render: (row) => (
          <span
            className={`text-[9px] font-semibold ${
              priorityStyle[row.priority]
            }`}
          >
            {row.priority === "High" ? "↑ " : ""}
            {row.priority}
          </span>
        ),
      },
      {
        key: "views",
        label: "SENT TO",
        width: "86px",
        render: (row) => (
          <span className="text-[9px] font-medium text-slate-700">
            {row.views}
          </span>
        ),
      },
      {
        key: "status",
        label: "STATUS",
        width: "100px",
        render: (row) => (
          <span
            className={`rounded-full px-2 py-0.5 text-[7px] font-semibold ${
              statusStyle[row.status]
            }`}
          >
            {row.status}
          </span>
        ),
      },
    ],
    []
  );

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const toggleLocation = (key) => {
    setLocations((current) => ({ ...current, [key]: !current[key] }));
  };

  const handlePublish = async () => {
    const title = form.title.trim();
    const body = form.content.trim();
    if (title.length < 2 || body.length < 2) return alert("Enter a title and a message");
    if (!window.confirm(`Send "${title}" to ${audienceLabel[audience]}? This cannot be undone.`)) return;
    setSending(true);
    try {
      const res = await axios.post(API, { title, body, audience, category: form.category, priority: form.priority, push: locations.push });
      const { recipients, pushStatus } = res.data.data;
      alert(
        `Sent to ${recipients} people` +
          (pushStatus === "not_configured" ? ". Phone push is NOT set up, so it is in-app only." : "")
      );
      setForm((current) => ({ ...current, title: "", content: "" }));
      setPage(1);
      setVersion((v) => v + 1);
    } catch (err) {
      const details = err.response?.data?.details;
      alert((Array.isArray(details) && details.join(", ")) || err.response?.data?.message || err.message);
    }
    setSending(false);
  };

  return (
    <main className="min-h-screen bg-[#F7F8FC] px-2.5 py-2.5 font-sans text-slate-800 sm:px-4 lg:px-5">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1 text-[8px] text-slate-400">
              <span>Dashboard</span>
              <span>›</span>
              <span>Notifications</span>
              <span>›</span>
              <span className="font-semibold text-indigo-600">
                Announcements
              </span>
            </div>
            <h1 className="mt-1 text-[11px] font-semibold text-slate-900">
              Announcements
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button data-unwired
              type="button"
              className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[8px] font-medium text-slate-600 shadow-sm"
            >
              <Filter size={11} />
              Advanced
              <br />
              Filters
            </button>

            <button data-unwired
              type="button"
              className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[8px] font-medium text-slate-600 shadow-sm"
            >
              <CalendarDays size={11} />
              Schedule
            </button>

            <button data-unwired
              type="button"
              className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[8px] font-medium text-slate-600 shadow-sm"
            >
              <FileText size={11} />
              Export
            </button>

            <button data-unwired
              type="button"
              className="flex h-8 items-center gap-1 rounded-lg bg-indigo-600 px-3.5 text-[8px] font-semibold text-white shadow-md shadow-indigo-200"
            >
              <Plus size={11} />
              Create
              <br />
              Announcement
            </button>
          </div>
        </div>

        <div className="mt-2 overflow-x-auto pb-1">
          <div className="grid min-w-[760px] grid-cols-8 gap-2">
            {summaryCards.map((card) => (
              <SummaryCard key={card.label} {...card} />
            ))}
          </div>
        </div>

        <div className="mt-2 grid items-start gap-3 lg:grid-cols-[minmax(0,2.25fr)_minmax(275px,0.95fr)]">
          <div className="space-y-3">
            <section className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-sm">
              <div className="flex h-9 items-center justify-between bg-[#F5F6F8] px-4">
                <h2 className="text-[10px] font-semibold text-slate-800">
                  Announcement Composer
                </h2>

                <span className="inline-flex items-center gap-1 text-[7px] text-slate-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Autosaved 20s ago
                </span>
              </div>

              <div className="p-4">
                <div className="grid gap-x-4 gap-y-2.5 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[8px] font-medium text-slate-500">
                      Internal Title
                    </label>
                    <input
                      value={form.title}
                      maxLength={60}
                      onChange={(event) =>
                        updateForm("title", event.target.value)
                      }
                      className={inputClass}
                    />

                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[8px] font-medium text-slate-500">
                          Category
                        </label>
                        <SelectField
                          value={form.category}
                          onChange={(event) =>
                            updateForm("category", event.target.value)
                          }
                        >
                          <option>Promotion</option>
                          <option>System</option>
                          <option>Feature</option>
                          <option>General</option>
                        </SelectField>
                      </div>

                      <div>
                        <label className="mb-1 block text-[8px] font-medium text-slate-500">
                          Priority
                        </label>
                        <SelectField
                          value={form.priority}
                          onChange={(event) =>
                            updateForm("priority", event.target.value)
                          }
                        >
                          <option>High</option>
                          <option>Medium</option>
                          <option>Normal</option>
                        </SelectField>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[8px] font-medium text-slate-500">
                      Audience Targeting
                    </label>

                    <div className="min-h-9 rounded-lg border border-slate-200 bg-[#F7F9FD] px-2 py-1.5">
                      <div className="flex flex-wrap gap-1">

                        <select value={audience} onChange={(event) => setAudience(event.target.value)} className={inputClass}>
                          <option value="users">Male (users)</option>
                          <option value="rjs">Female (RJs)</option>
                          <option value="all">Users and RJs</option>
                        </select>
                      </div>
                    </div>

                    <p className="mt-1 text-[7px] text-slate-400">
                      Delivered to the in-app notification list
                    </p>

                    <div className="mt-2">
                      <p className="mb-1 text-[8px] font-medium text-slate-500">
                        Display Locations
                      </p>

                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {[
                          ["banner", "Home Banner"],
                          ["modal", "Popup Modal"],
                          ["push", "Push Notif"],
                        ].map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-1.5 text-[8px] text-slate-600"
                          >
                            <input
                              type="checkbox"
                              checked={locations[key]}
                              onChange={() => toggleLocation(key)}
                              disabled={key !== "push"}
                              className="h-3 w-3 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <label className="mb-1 block text-[8px] font-medium text-slate-500">
                    Full Content (Rich Text)
                  </label>

                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <div className="flex h-8 items-center gap-3 border-b border-slate-200 bg-[#FAFBFC] px-3 text-[10px] text-slate-500">
                      <strong>B</strong>
                      <em>I</em>
                      <List size={11} />
                      <span className="text-[10px]">∞</span>
                      <ImageIcon size={11} />
                    </div>

                    <textarea
                      value={form.content}
                      maxLength={190}
                      onChange={(event) =>
                        updateForm("content", event.target.value)
                      }
                      rows={5}
                      className="w-full resize-none border-0 bg-white px-3 py-3 text-[9px] leading-[16px] text-slate-700 outline-none"
                    />
                  </div>
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[8px] font-medium text-slate-500">
                      CTA Button Text
                    </label>
                    <input
                      value={form.ctaText}
                      disabled
                      placeholder="Not delivered yet"
                      onChange={(event) =>
                        updateForm("ctaText", event.target.value)
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[8px] font-medium text-slate-500">
                      Deep Link / URL
                    </label>
                    <input
                      value={form.deepLink}
                      disabled
                      placeholder="Not delivered yet"
                      onChange={(event) =>
                        updateForm("deepLink", event.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button data-unwired
                    type="button"
                    className="h-8 rounded-lg border border-slate-200 bg-white px-4 text-[8px] font-medium text-slate-600"
                  >
                    Discard
                  </button>

                  <button data-unwired
                    type="button"
                    className="flex h-8 items-center gap-1 rounded-lg border border-indigo-300 bg-white px-4 text-[8px] font-medium text-indigo-600"
                  >
                    <Save size={10} />
                    Save Draft
                  </button>

                  <button data-manage
                    type="button"
                    onClick={handlePublish}
                    disabled={sending}
                    className="flex h-8 items-center gap-1 rounded-lg bg-indigo-600 px-4 text-[8px] font-semibold text-white shadow-sm"
                  >
                    <Send size={10} />
                    Publish Now
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-[14px] border border-slate-200 bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[10px] font-semibold text-slate-800">
                  Announcement History
                </h2>
                <Menu size={13} className="text-slate-400" />
              </div>

              <DataTable
                columns={columns}
                data={rows}
                rowKey="id"
                emptyMessage="No announcements found"
              />

              <TablePagination
                page={page}
                pageSize={pageSize}
                totalItems={data.pagination.total}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
                pageSizeOptions={[10, 25, 50]}
              />
            </section>
          </div>

          <aside className="space-y-3">
            <section className="rounded-[14px] border border-slate-200 bg-[#F1F3F5] p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[10px] font-semibold text-slate-800">
                  Live Preview
                </h2>

                <div className="flex rounded-full bg-white p-0.5 shadow-sm">
                  <span className="rounded-full bg-indigo-50 px-2 py-1 text-[7px] font-semibold text-indigo-600">
                    In-App
                  </span>
                  <span className="px-2 py-1 text-[7px] text-slate-400">
                    Modal
                  </span>
                </div>
              </div>

              <div className="mx-auto w-[190px] rounded-[30px] border-[6px] border-[#111827] bg-white p-1 shadow-lg">
                <div className="overflow-hidden rounded-[23px] bg-white">
                  <div className="flex h-7 items-center justify-between bg-indigo-600 px-2.5 text-white">
                    <div className="flex items-center gap-2">
                      <Menu size={10} />
                      <span className="text-[8px] font-semibold">LokalFrnd</span>
                    </div>
                    <Bell size={9} />
                  </div>

                  <div className="min-h-[245px] p-2.5">
                    <div className="relative rounded-[10px] bg-[#EFE9FF] p-2.5">
                      <button
                        type="button"
                        className="absolute right-2 top-2 text-slate-400"
                      >
                        <X size={9} />
                      </button>

                      <div className="flex items-start gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-indigo-600">
                          <Sparkles size={11} />
                        </span>

                        <div>
                          <p className="text-[7px] font-bold text-indigo-700">
                            Raksha Bandhan Bonus!
                          </p>
                          <p className="mt-1 text-[6px] leading-[10px] text-indigo-600">
                            Celebrate the bond of love! Claim 500 bonus coins to
                            gift virtual flowers and boost your visibility.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="mt-2 w-full rounded bg-indigo-600 py-1.5 text-[6px] font-bold text-white"
                      >
                        Claim Bonus Coins
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-slate-100" />
                      <div className="flex-1 space-y-1">
                        <div className="h-2 rounded bg-slate-100" />
                        <div className="h-2 w-2/3 rounded bg-slate-50" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Smartphone size={12} className="text-indigo-600" />
                    <div>
                      <p className="text-[7px] font-semibold text-slate-700">
                        iOS Native Support
                      </p>
                      <p className="text-[6px] text-slate-400">
                        Optimized for Dynamic Island
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 size={11} className="text-emerald-500" />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Smartphone size={12} className="text-indigo-600" />
                    <div>
                      <p className="text-[7px] font-semibold text-slate-700">
                        Android Material 3
                      </p>
                      <p className="text-[6px] text-slate-400">
                        Adaptive typography enabled
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 size={11} className="text-emerald-500" />
                </div>
              </div>
            </section>

            <section className="rounded-[14px] border border-slate-200 bg-white p-3 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[10px] font-semibold text-slate-800">
                  Recent Activity
                </h2>
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              </div>

              <div className="space-y-3">
                {recentActivity.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} className="flex items-start gap-2">
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${item.bg}`}
                      >
                        <Icon size={10} className={item.tone} />
                      </span>

                      <div className="min-w-0">
                        <p className="text-[8px] font-semibold text-slate-700">
                          {item.title}
                        </p>
                        <p className="text-[8px] text-slate-600">
                          {item.detail}
                        </p>
                        <p className="mt-0.5 text-[6px] text-slate-400">
                          {item.time}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button data-unwired
                type="button"
                className="mt-3 w-full border-t border-slate-100 pt-2 text-center text-[8px] font-semibold text-indigo-600"
              >
                View All Activity
              </button>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default Announcement;