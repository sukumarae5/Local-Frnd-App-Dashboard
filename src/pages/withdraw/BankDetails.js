import React, { useMemo, useState } from "react";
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
    value: "12,482",
    note: "+12.5%",
    noteClass: "text-emerald-500",
    icon: Landmark,
    iconClass: "bg-indigo-100 text-indigo-600",
    barClass: "bg-indigo-200",
  },
  {
    label: "Verified",
    value: "11,240",
    note: "84%",
    noteClass: "text-emerald-500",
    icon: ShieldCheck,
    iconClass: "bg-emerald-100 text-emerald-600",
    barClass: "bg-emerald-200",
  },
  {
    label: "Pending",
    value: "842",
    note: "New (42)",
    noteClass: "rounded-full bg-amber-100 px-1.5 py-0.5 text-amber-600",
    icon: Clock3,
    iconClass: "bg-amber-100 text-amber-600",
    barClass: "bg-amber-200",
  },
  {
    label: "Rejected",
    value: "400",
    note: "-3%",
    noteClass: "text-red-500",
    icon: Ban,
    iconClass: "bg-red-100 text-red-500",
    barClass: "bg-red-200",
  },
  {
    label: "UPI Accounts",
    value: "4,743",
    note: "38% Mix",
    noteClass: "text-purple-500",
    icon: CreditCard,
    iconClass: "bg-purple-100 text-purple-600",
    barClass: "bg-purple-200",
  },
];

const secondaryStats = [
  {
    label: "Bank Transfers",
    value: "7,739",
    note: "↗ 62% of total",
    noteClass: "text-emerald-500",
  },
  {
    label: "Updated Today",
    value: "156",
    underline: true,
  },
  {
    label: "Duplicates Detected",
    value: "23",
    note: "Action Required",
    noteClass: "text-red-500",
    cardClass: "border-l-4 border-l-red-400",
  },
  {
    label: "Verification Success",
    value: "98.2%",
    note: "Penny drop active",
    noteClass: "text-emerald-500",
  },
  {
    label: "Active Payouts",
    value: "8,920",
    note: "Ready for WD cycles",
    noteClass: "text-slate-400",
  },
];

const accountsData = [
  {
    id: "RJ-99201",
    verificationId: "WD-100491",
    name: "Priya Sharma",
    joined: "Jan 04, 2024",
    rating: "4.7",
    bank: "HDFC Bank",
    bankType: "Savings",
    masked: "**** 4291",
    upi: "priya@okaxis",
    ifsc: "HDFC0001842",
    phone: "+919900112233",
    email: "priya.sharma@example.com",
    status: "Verified",
    tag: null,
    avatar: "",
    checklist: [
      { label: "Aadhaar Verified", meta: "DIGILOCKER", state: "success" },
      { label: "PAN Card Match", meta: "100% SCORE", state: "success" },
      { label: "Penny Drop Test", meta: "PASSED", state: "success" },
    ],
  },
  {
    id: "WD-100502",
    verificationId: "WD-100502",
    name: "Rahul Verma",
    joined: "Jan 12, 2024",
    rating: "4.8",
    bank: "ICICI Bank",
    bankType: "Savings",
    masked: "**** 8820",
    upi: "rahul.v@icici",
    ifsc: "ICIC0001290",
    phone: "+919811223344",
    email: "rahul.verma@example.com",
    status: "Under Review",
    tag: null,
    avatar: "",
    checklist: [
      { label: "Aadhaar Verified", meta: "DIGILOCKER", state: "success" },
      { label: "PAN Card Match", meta: "98% SCORE", state: "success" },
      { label: "Penny Drop Test", meta: "RETRY", state: "warning" },
    ],
  },
  {
    id: "RJ-88210",
    verificationId: "WD-100468",
    name: "Anjali Reddy",
    joined: "Dec 28, 2023",
    rating: "4.6",
    bank: "SBI",
    bankType: "Current",
    masked: "**** 1120",
    upi: "anjali@upi",
    ifsc: "SBIN0007412",
    phone: "+919700445566",
    email: "anjali.reddy@example.com",
    status: "Verified",
    tag: "Primary",
    avatar: "",
    checklist: [
      { label: "Aadhaar Verified", meta: "DIGILOCKER", state: "success" },
      { label: "PAN Card Match", meta: "100% SCORE", state: "success" },
      { label: "Penny Drop Test", meta: "PASSED", state: "success" },
    ],
  },
  {
    id: "RJ-77312",
    verificationId: "WD-100421",
    name: "Karan Patel",
    joined: "Dec 20, 2023",
    rating: "4.5",
    bank: "Axis Bank",
    bankType: "Savings",
    masked: "**** 9003",
    upi: "karan@axis",
    ifsc: "UTIB0003254",
    phone: "+919655778899",
    email: "karan.patel@example.com",
    status: "Under Review",
    tag: null,
    avatar: "",
    checklist: [
      { label: "Aadhaar Verified", meta: "DIGILOCKER", state: "success" },
      { label: "PAN Card Match", meta: "92% SCORE", state: "warning" },
      { label: "Penny Drop Test", meta: "RETRY", state: "warning" },
    ],
  },
];

const verificationActivity = [
  { day: "MON", value: 45 },
  { day: "TUE", value: 65 },
  { day: "WED", value: 40 },
  { day: "THU", value: 68 },
  { day: "FRI", value: 90 },
  { day: "SAT", value: 60 },
  { day: "SUN", value: 55 },
];

const verificationLog = [
  {
    icon: CheckCircle2,
    iconClass: "text-emerald-500",
    title: "Account Approved: Priya Sharma",
    detail: "Penny drop test successful. Manual verification waived.",
    time: "12 mins ago",
  },
  {
    icon: Clock3,
    iconClass: "text-amber-500",
    title: "Under Review: Karan Patel",
    detail: "Name mismatch on PAN vs Bank. Verification agent assigned.",
    time: "2 hours ago",
  },
];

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

const BankDetails = () => {
  const [accounts, setAccounts] = useState(accountsData);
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

  const openDetails = (account) => {
    setSelectedAccount(account);
    setSelectedRows([account.id]);
  };

  const updateStatus = (status) => {
    if (!selectedAccount) return;

    setAccounts((current) =>
      current.map((account) =>
        account.id === selectedAccount.id ? { ...account, status } : account
      )
    );

    setSelectedAccount(null);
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
          {primaryStats.map((stat) => (
            <PrimaryStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {secondaryStats.map((stat) => (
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

            <div className="mb-3 rounded-lg bg-red-50 p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-red-600">
                  HIGH RISK (Account Matches)
                </span>
                <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                  3 Hits
                </span>
              </div>
              <p className="text-[11px] text-red-500">
                Account 501002319202 is associated with RJ-88210 and RJ-99201.
              </p>
            </div>

            <div className="mb-4 rounded-lg bg-amber-50 p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-600">
                  MEDIUM RISK (IP/Device Match)
                </span>
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-600">
                  12 Hits
                </span>
              </div>
              <p className="text-[11px] text-amber-600">
                Multiple UPI logins from the same device ID observed in the last
                24h.
              </p>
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