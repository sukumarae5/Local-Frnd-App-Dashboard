import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CreditCard,
  Download,
  Landmark,
  MoreVertical,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import BankDetailsModelbox from "./BankDetailsModelbox";

const primaryStats = [
  {
    label: "Total Bank Accounts",
    value: "—",
    note: "",
    noteClass: "text-emerald-500",
    icon: Landmark,
    iconClass: "bg-indigo-100 text-indigo-600",
    barClass: "bg-indigo-200",
  },
  {
    label: "Verified",
    value: "—",
    note: "",
    noteClass: "text-emerald-500",
    icon: ShieldCheck,
    iconClass: "bg-emerald-100 text-emerald-600",
    barClass: "bg-emerald-200",
  },
  {
    label: "Pending",
    value: "—",
    note: "",
    noteClass: "rounded-full bg-amber-100 px-1.5 py-0.5 text-amber-600",
    icon: Clock3,
    iconClass: "bg-amber-100 text-amber-600",
    barClass: "bg-amber-200",
  },
  {
    label: "Rejected",
    value: "—",
    note: "",
    noteClass: "text-red-500",
    icon: Ban,
    iconClass: "bg-red-100 text-red-500",
    barClass: "bg-red-200",
  },
  {
    label: "UPI Accounts",
    value: "—",
    note: "",
    noteClass: "text-purple-500",
    icon: CreditCard,
    iconClass: "bg-purple-100 text-purple-600",
    barClass: "bg-purple-200",
  },
];

const secondaryStats = [
  {
    label: "Bank Transfers",
    value: "—",
    note: "",
    noteClass: "text-emerald-500",
  },
  {
    label: "Updated Today",
    value: "—",
    underline: true,
  },
  {
    label: "Duplicates Detected",
    value: "—",
    note: "",
    noteClass: "text-red-500",
    cardClass: "border-l-4 border-l-red-400",
  },
  {
    label: "Verification Success",
    value: "—",
    note: "",
    noteClass: "text-emerald-500",
  },
  {
    label: "Active Payouts",
    value: "—",
    note: "",
    noteClass: "text-slate-400",
  },
];


const verificationActivity = [];

const verificationLog = [];

const statusClasses = {
  Verified: "bg-emerald-50 text-emerald-600",
  "Under Review": "bg-blue-50 text-blue-600",
  Rejected: "bg-red-50 text-red-600",
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const PrimaryStatCard = ({
  label,
  value,
  note,
  noteClass,
  icon: Icon,
  iconClass,
  barClass,
}) => (
  <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
    <div className="mb-2 flex items-start justify-between gap-2">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconClass}`}>
        <Icon size={17} />
      </div>
      <span className={`text-xs font-semibold ${noteClass}`}>{note}</span>
    </div>

    <p className="text-xs font-medium text-slate-400">{label}</p>
    <p className="text-xl font-semibold text-slate-800">{value}</p>
    <div className={`mt-3 h-1.5 rounded-full ${barClass}`} />
  </div>
);

const SecondaryStatCard = ({
  label,
  value,
  note,
  noteClass,
  underline,
  cardClass = "",
}) => (
  <div className={`rounded-xl border border-slate-100 bg-white p-4 shadow-sm ${cardClass}`}>
    <p className="text-xs font-medium text-slate-400">{label}</p>
    <p className="mt-1 text-xl font-semibold text-slate-800">{value}</p>

    {note && <p className={`mt-0.5 text-xs font-medium ${noteClass}`}>{note}</p>}
    {underline && <div className="mt-3 h-1 w-10 rounded-full bg-indigo-500" />}
  </div>
);

const API = `${process.env.REACT_APP_API}/api/rj/bank-accounts`;
const errorText = (e) => e.response?.data?.message || e.message;
const title = (v) => (v ? v.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "—");

const toAccount = (a) => ({
  id: a.id,
  name: a.rj.fullName,
  verificationId: a.rj.displayCode,
  avatar: a.rj.avatarUrl || "",
  bank: a.bankName || "UPI",
  bankType: title(a.accountType),
  masked: a.maskedAccountNumber || "—",
  upi: a.upiId || "—",
  ifsc: "—",
  status: title(a.status),
  tag: a.isDuplicateFlagged ? "Duplicate" : null,
});

const BankDetails = () => {
  const [accounts, setAccounts] = useState([]);
  const [stats, setStats] = useState({});
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const load = async () => {
      const list = [];
      for (let next = 1; ; next += 1) {
        const { data } = await axios.get(API, { params: { page: next, limit: 100 } });
        list.push(...data.data.bankAccounts);
        setStats(data.data.stats || {});
        if (next >= data.data.pagination.totalPages) break;
      }
      setAccounts(list.map(toAccount));
    };
    load().catch((e) => toast.error(errorText(e)));
  }, [reload]);

  const statValues = {
    "Total Bank Accounts": stats.totalBankAccounts,
    Verified: stats.verifiedCount,
    Pending: stats.pendingCount,
    "Bank Transfers": stats.bankTransfersCount,
    "Updated Today": stats.updatedTodayCount,
    "Duplicates Detected": stats.duplicatesDetectedCount,
    "Verification Success": stats.verifiedPct === undefined ? undefined : `${stats.verifiedPct}%`,
  };
  const withValue = (stat) => ({ ...stat, value: statValues[stat.label] ?? "—" });
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [selectedRows, setSelectedRows] = useState([]);

  const [filtersOpen, setFiltersOpen] = useState(true);
  const [nameSearch, setNameSearch] = useState("");
  const [accountSearch, setAccountSearch] = useState("");
  const [bankFilter, setBankFilter] = useState("All Banks");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const bankOptions = useMemo(
    () => ["All Banks", ...new Set(accounts.map((account) => account.bank))],
    [accounts]
  );

  const filteredAccounts = useMemo(() => {
    const nameQuery = nameSearch.trim().toLowerCase();
    const accountQuery = accountSearch.trim().toLowerCase();

    return accounts.filter((account) => {
      const matchesName =
        !nameQuery ||
        account.name.toLowerCase().includes(nameQuery) ||
        account.id.toLowerCase().includes(nameQuery);

      const matchesAccount =
        !accountQuery ||
        account.masked.toLowerCase().includes(accountQuery) ||
        account.upi.toLowerCase().includes(accountQuery) ||
        account.ifsc.toLowerCase().includes(accountQuery);

      const matchesBank =
        bankFilter === "All Banks" || account.bank === bankFilter;

      const matchesStatus =
        statusFilter === "All Status" || account.status === statusFilter;

      return matchesName && matchesAccount && matchesBank && matchesStatus;
    });
  }, [accounts, nameSearch, accountSearch, bankFilter, statusFilter]);

  const openDetails = async (account) => {
  try {
    const response = await axios.get(`${API}/${account.id}`);
    const d = response.data?.data || {};

    const submittedDetails = d.submittedDetails || d.account || d;
    const checklist = d.verificationChecklist || {};

    const check = (label, ok, meta) => ({
      label,
      meta,
      state: ok ? "success" : "warning",
    });

    setSelectedAccount({
      ...account,

      ifsc: submittedDetails.ifscCode || "—",
      bank: submittedDetails.bankName || account.bank || "—",
      upi: submittedDetails.upiId || account.upi || "—",
      joined: "—",
      rating: "—",
      phone: "",
      email: "—",

      checklist: [
        check(
          "Aadhaar Verified",
          Boolean(checklist.aadhaarVerified),
          checklist.aadhaarVerified ? "YES" : "NO"
        ),
        check(
          "PAN Card Match",
          (checklist.panMatchScore ?? 0) >= 80,
          checklist.panMatchScore ?? "—"
        ),
        check(
          "Penny Drop Test",
          checklist.pennyDropStatus === "passed",
          title(checklist.pennyDropStatus)
        ),
      ],
    });

    setSelectedRows([account.id]);
  } catch (e) {
    console.error("Bank account details error:", e.response?.data || e);
    toast.error(errorText(e));
  }
};
  const updateStatus = async (status) => {
    if (!selectedAccount || busy) return;
    const approve = status === "Verified";
    let body = {};
    if (approve) {
      if (!window.confirm(`Approve the bank account of ${selectedAccount.name}?`)) return;
    } else {
      const reason = window.prompt(`Reason to reject ${selectedAccount.name}'s bank account:`)?.trim();
      if (!reason) return;
      body = { reason };
    }
    setBusy(true);
    try {
      await axios.patch(`${API}/${selectedAccount.id}/${approve ? "approve" : "reject"}`, body);
      toast.success(approve ? "Bank account approved" : "Bank account rejected");
      setSelectedAccount(null);
      setReload((n) => n + 1);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const resetFilters = () => {
    setNameSearch("");
    setAccountSearch("");
    setBankFilter("All Banks");
    setStatusFilter("All Status");
    setPage(1);
  };

  const columns = [
    {
      key: "name",
      label: "RJ Profile",
      sortable: true,
      width: "1.4fr",
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetails(row)}
          className="flex w-full items-center gap-2 rounded-lg py-1 text-left transition hover:bg-indigo-50/70 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white shadow-sm">
            {row.avatar ? (
              <img
                src={row.avatar}
                alt={row.name}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(row.name)
            )}
          </div>

          <span className="min-w-0">
            <span className="block truncate font-medium text-slate-800">
              {row.name}
            </span>
            <span className="block text-xs text-slate-400">{row.id}</span>
          </span>
        </button>
      ),
    },
    {
      key: "bank",
      label: "Bank Name",
      width: "170px",
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetails(row)}
          className="flex w-full items-center gap-1.5 text-left text-slate-600 transition hover:text-indigo-600"
        >
          <Landmark size={14} className="shrink-0 text-indigo-400" />
          <span>
            {row.bank} ({row.bankType})
          </span>
        </button>
      ),
    },
    {
      key: "masked",
      label: "Masked Account",
      width: "130px",
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetails(row)}
          className="w-full text-left font-mono text-xs text-slate-600 transition hover:text-indigo-600"
        >
          {row.masked}
        </button>
      ),
    },
    {
      key: "upi",
      label: "UPI ID",
      width: "145px",
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetails(row)}
          className="w-full text-left text-xs text-slate-500 transition hover:text-indigo-600"
        >
          {row.upi}
        </button>
      ),
    },
    {
      key: "status",
      label: "Status",
      width: "130px",
      render: (row) => (
        <button type="button" onClick={() => openDetails(row)} className="text-left">
          <span
            className={`flex w-fit items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold ${
              statusClasses[row.status] || "bg-slate-100 text-slate-600"
            }`}
          >
            {row.status === "Verified" && <CheckCircle2 size={11} />}
            {row.status}
          </span>

          {row.tag && (
            <span className="mt-0.5 block text-[10px] font-medium text-indigo-400">
              ★ {row.tag}
            </span>
          )}
        </button>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "70px",
      align: "center",
      render: (row) => (
        <button
          type="button"
          onClick={() => openDetails(row)}
          aria-label={`Open ${row.name} verification details`}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
        >
          <MoreVertical size={16} />
        </button>
      ),
    },
  ];

  const hasFilters =
    nameSearch ||
    accountSearch ||
    bankFilter !== "All Banks" ||
    statusFilter !== "All Status";

  return (
    <>
      <main className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-3 text-slate-800 sm:p-6">
        <p className="mb-1 text-xs text-slate-400">
          Dashboard <span className="mx-1">›</span>
          Withdrawal Requests <span className="mx-1">›</span>
          <span className="font-medium text-indigo-500">Bank Details</span>
        </p>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Bank Details Management
            </h1>
            <p className="mt-1 max-w-lg text-sm text-slate-400">
              Manage, verify, and approve Relationship Jockey bank accounts and
              UPI details used for withdrawal payouts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Download size={15} />
              Export
            </button>

            <button
              type="button"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <ShieldCheck size={15} />
              Generate Verification Report
            </button>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {primaryStats.map(withValue).map((stat) => (
            <PrimaryStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {secondaryStats.map(withValue).map((stat) => (
            <SecondaryStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <section className="mb-5 rounded-xl border border-slate-100 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-slate-700"
          >
            <span className="flex items-center gap-2">
              <Search size={14} />
              Advanced Search &amp; Filters
            </span>

            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform ${
                filtersOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {filtersOpen && (
            <div className="grid grid-cols-1 items-end gap-3 px-4 pb-4 sm:grid-cols-2 xl:grid-cols-[minmax(180px,1fr)_minmax(180px,1fr)_170px_170px_40px]">
              <label className="flex flex-col gap-1 text-xs text-slate-400">
                RJ Name / ID
                <input
                  value={nameSearch}
                  onChange={(event) => {
                    setNameSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. Rahul Verma"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs text-slate-400">
                Account / UPI ID
                <input
                  value={accountSearch}
                  onChange={(event) => {
                    setAccountSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. 501004..."
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs text-slate-400">
                Bank Name
                <select
                  value={bankFilter}
                  onChange={(event) => {
                    setBankFilter(event.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  {bankOptions.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-slate-400">
                Verification Status
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="All Status">All Status</option>
                  <option value="Verified">Verified</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </label>

              <button
                type="button"
                onClick={resetFilters}
                aria-label="Reset filters"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          )}
        </section>

        <DataTable
          columns={columns}
          data={filteredAccounts}
          rowKey="id"
          selectable
          selectedRows={selectedRows}
          onSelectRows={setSelectedRows}
          emptyMessage="No bank accounts found"
          className="mb-3"
        />

        <TablePagination
          page={page}
          pageSize={pageSize}
          totalItems={hasFilters ? filteredAccounts.length : 12482}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          className="mb-5"
        />

        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-800">
                Verification Activity
              </p>
              <span className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-500">
                Last 30 Days
                <ChevronDown size={12} />
              </span>
            </div>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={verificationActivity}>
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "#94A3B8" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    fill="#818CF8"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-xl border-y border-r border-slate-100 border-l-4 border-l-red-400 bg-white p-4 shadow-sm">
            <p className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-red-500">
              <AlertTriangle size={15} />
              Duplicate Risk Radar
            </p>

            <div className="mb-4 rounded-lg bg-red-50 p-3">
              <p className="text-xs font-semibold text-red-600">Flagged duplicate accounts</p>
              <p className="text-[11px] text-red-500">{stats.duplicatesDetectedCount ?? "—"}</p>
            </div>

            <button
              type="button"
              className="w-full rounded-lg border border-red-300 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
            >
              View Detailed Fraud Report
            </button>
          </section>
        </div>

        <section className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="mb-3 text-sm font-semibold text-slate-800">
            Recent Verification Log
          </p>

          <div className="space-y-4">
            {verificationLog.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <Icon
                      size={16}
                      className={`${item.iconClass} mt-0.5 shrink-0`}
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-400">{item.detail}</p>
                    </div>
                  </div>

                  <span className="whitespace-nowrap text-xs text-slate-400">
                    {item.time}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <BankDetailsModelbox
        isOpen={Boolean(selectedAccount)}
        account={selectedAccount}
        onClose={() => setSelectedAccount(null)}
        onApprove={() => updateStatus("Verified")}
        onReject={() => updateStatus("Rejected")}
      />
    </>
  );
};

export default BankDetails;