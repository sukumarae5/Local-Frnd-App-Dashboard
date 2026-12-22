import React, { useMemo, useState } from "react";
import {
  Bell,
  Briefcase,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  EyeOff,
  Heart,
  Link2,
  Plus,
  Sparkles,
  Star,
  SlidersHorizontal,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import VoiceCallModelbox from "./VoiceCallModelbox";

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

const Card = ({ className = "", children }) => {
  return (
    <div
      className={`rounded-[12px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.03)] ${className}`}
    >
      {children}
    </div>
  );
};

const MiniBars = ({ values }) => {
  const max = Math.max(...values);

  return (
    <div className="mt-2 flex h-[26px] items-end gap-1">
      {values.map((value, index) => (
        <span
          key={index}
          className={`w-[13px] rounded-t-[2px] ${
            index === values.length - 1
              ? "bg-indigo-500"
              : "bg-indigo-200"
          }`}
          style={{
            height: `${(value / max) * 100}%`,
          }}
        />
      ))}
    </div>
  );
};

const StatCard = ({
  title,
  value,
  description,
  descriptionClass = "text-slate-400",
  bars,
  stars,
  highlight = false,
}) => {
  return (
    <Card
      className={`min-h-[104px] px-3.5 py-3 ${
        highlight ? "bg-[#F3F0FF]" : ""
      }`}
    >
      <p
        className={`text-[8px] font-bold uppercase tracking-[0.04em] ${
          highlight ? "text-indigo-500" : "text-slate-400"
        }`}
      >
        {title}
      </p>

      <p className="mt-2 text-[17px] font-bold text-slate-800">
        {value}
      </p>

      {description && (
        <p
          className={`mt-2 text-[7px] font-medium ${descriptionClass}`}
        >
          {description}
        </p>
      )}

      {bars && <MiniBars values={bars} />}

      {stars && (
        <div className="mt-2 flex gap-0.5 text-indigo-400">
          {[1, 2, 3, 4, 5].map((item) => (
            <Star
              key={item}
              size={9}
              className="fill-indigo-400"
            />
          ))}
        </div>
      )}
    </Card>
  );
};

const CategoryIcon = ({ type }) => {
  const styles = {
    relationship: {
      wrapper: "bg-indigo-50 text-indigo-500",
      icon: <Heart size={14} />,
    },

    astrology: {
      wrapper: "bg-violet-50 text-violet-500",
      icon: <Sparkles size={14} />,
    },

    secret: {
      wrapper: "bg-slate-100 text-slate-400",
      icon: <EyeOff size={14} />,
    },
  };

  const config = styles[type] || styles.relationship;

  return (
    <span
      className={`flex h-8 w-8 items-center justify-center rounded-lg ${config.wrapper}`}
    >
      {config.icon}
    </span>
  );
};

const PreviewCategory = ({
  icon,
  iconClass,
  title,
  subtitle,
}) => {
  return (
    <div className="rounded-lg bg-[#F6F7FC] px-2 py-2">
      <div
        className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconClass}`}
      >
        {icon}
      </div>

      <p className="mt-1.5 text-[6px] font-semibold leading-[8px] text-slate-700">
        {title}
      </p>

      <p className="mt-0.5 text-[5px] text-slate-400">
        {subtitle}
      </p>
    </div>
  );
};

const Donut = () => {
  return (
    <div
      className="relative h-[72px] w-[72px] rounded-full"
      style={{
        background:
          "conic-gradient(#4F46E5 0 70%, #8B5CF6 70% 92%, #CBD5E1 92% 100%)",
      }}
    >
      <div className="absolute inset-[12px] flex items-center justify-center rounded-full bg-white">
        <span className="text-[9px] font-bold text-slate-700">
          100%
        </span>
      </div>
    </div>
  );
};

/* =========================================================
   CATEGORY DATA
========================================================= */

const categoryRows = [
  {
    id: 1,
    name: "Relationship Advice",
    code: "CAT-101",
    iconType: "relationship",

    assigned: 125,
    active: 42,

    pricing: "10 Coins/min",
    rating: "4.9",

    revenue: "₹12.5L",

    minDuration: "3 mins",

    parentCategory: "Social & Personal",

    visibility: "Public (Always)",

    banner:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=400&fit=crop",

    topRjs: [
      {
        id: 1,
        name: "RJ Sameer",
        level: "Gold Tier",
        rating: "4.9",
        photo:
          "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop&crop=faces",
      },
      {
        id: 2,
        name: "RJ Priya",
        level: "Diamond Tier",
        rating: "5.0",
        photo:
          "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces",
      },
    ],
  },

  {
    id: 2,
    name: "Astrology",
    code: "CAT-102",
    iconType: "astrology",

    assigned: 84,
    active: 18,

    pricing: "15 Coins/min",
    rating: "4.7",

    revenue: "₹8.2L",

    minDuration: "5 mins",

    parentCategory: "Spiritual & Guidance",

    visibility: "Public (Always)",

    banner:
      "https://images.unsplash.com/photo-1518568740560-333139a27e72?w=800&h=400&fit=crop",

    topRjs: [
      {
        id: 1,
        name: "RJ Anjali",
        level: "Diamond Tier",
        rating: "4.9",
        photo:
          "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=100&h=100&fit=crop&crop=faces",
      },

      {
        id: 2,
        name: "RJ Amit",
        level: "Gold Tier",
        rating: "4.8",
        photo:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces",
      },
    ],
  },

  {
    id: 3,
    name: "Secret Secrets",
    code: "CAT-103",
    iconType: "secret",

    assigned: 12,
    active: 0,

    pricing: "20 Coins/min",
    rating: "4.5",

    revenue: "₹2.8L",

    minDuration: "3 mins",

    parentCategory: "Private Conversations",

    visibility: "Hidden",

    banner:
      "https://images.unsplash.com/photo-1494774157365-9e04c6720e47?w=800&h=400&fit=crop",

    topRjs: [
      {
        id: 1,
        name: "RJ Vikram",
        level: "Gold Tier",
        rating: "4.7",
        photo:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces",
      },
    ],
  },
];

/* =========================================================
   TABLE COLUMNS
========================================================= */

const categoryColumns = [
  {
    key: "category",
    label: "Icon & Name",
    width: "1.8fr",

    render: (row) => (
      <div className="flex items-center gap-2.5">
        <CategoryIcon type={row.iconType} />

        <div className="min-w-0">
          <p className="text-[9px] font-semibold leading-[12px] text-slate-700">
            {row.name}
          </p>

          <p className="mt-0.5 text-[6px] text-slate-400">
            {row.code}
          </p>
        </div>
      </div>
    ),
  },

  {
    key: "assigned",
    label: "Assigned/Active",
    width: "1.25fr",

    render: (row) => (
      <div className="text-[8px] font-semibold">
        <span className="text-slate-700">
          {row.assigned}
        </span>

        <span className="text-slate-400"> / </span>

        <span className="text-indigo-600">
          {row.active} active
        </span>
      </div>
    ),
  },

  {
    key: "pricing",
    label: "Pricing",
    width: "90px",

    render: (row) => (
      <span className="text-[8px] font-semibold text-slate-700">
        {row.pricing}
      </span>
    ),
  },

  {
    key: "rating",
    label: "Rating",
    width: "70px",

    render: (row) => (
      <span className="flex items-center gap-1 text-[8px] font-semibold text-slate-700">
        {row.rating}

        <Star
          size={9}
          className="fill-indigo-400 text-indigo-400"
        />
      </span>
    ),
  },
];

/* =========================================================
   MAIN PAGE
========================================================= */

const VoiceCallCategories = () => {
  const [selectedRows, setSelectedRows] = useState([]);

  const [filtersOpen, setFiltersOpen] = useState(true);

  const [selectedCategory, setSelectedCategory] =
    useState(null);

  const rows = useMemo(() => categoryRows, []);

  return (
    <>
      <main className="min-h-screen bg-[#F8F9FC] px-3 py-3 font-sans text-slate-800">
        <div className="mx-auto max-w-[1500px]">
          {/* =================================================
              HEADER
          ================================================= */}

          <header className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[18px] font-bold text-slate-900">
                Voice Call Categories
              </h1>

              <p className="mt-1 max-w-[470px] text-[9px] leading-[13px] text-slate-500">
                Manage all voice call categories, assign RJs,
                organize category hierarchy, configure pricing,
                and monitor category performance across the
                platform.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[8px] font-semibold text-slate-600 shadow-sm"
              >
                <SlidersHorizontal size={11} />

                Filter
              </button>

              <button
                type="button"
                className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[8px] font-semibold text-slate-600 shadow-sm"
              >
                <Download size={11} />

                Export
              </button>

              <button
                type="button"
                className="flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[8px] font-semibold text-white shadow-md shadow-indigo-200"
              >
                <Plus size={11} />

                Add New
                <br />
                Category
              </button>
            </div>
          </header>

          {/* =================================================
              FIRST CARD ROW
          ================================================= */}

          <section className="mt-3 grid grid-cols-4 gap-3">
            <StatCard
              title="Total Categories"
              value="75"
              highlight
              bars={[20, 35, 45, 65, 80]}
            />

            <StatCard
              title="Active"
              value="68"
              description="↗ +5% vs last month"
              descriptionClass="text-indigo-500"
            />

            <StatCard
              title="Hidden"
              value="4"
              description="Seasonal categories offline"
            />

            <StatCard
              title="Featured"
              value="12"
              description="● ● ● +8"
              descriptionClass="text-indigo-400"
            />
          </section>

          {/* =================================================
              SECOND CARD ROW
          ================================================= */}

          <section className="mt-3 grid grid-cols-4 gap-3">
            <StatCard
              title="Assigned RJs"
              value="1.2K"
              highlight
              description="↗ 12 New RJs this week"
              descriptionClass="text-indigo-500"
            />

            <StatCard
              title="Calls Today"
              value="4.8K"
              bars={[15, 38, 56, 78]}
            />

            <StatCard
              title="Total Revenue"
              value={
                <span className="text-indigo-600">
                  ₹42.5L
                </span>
              }
              description="Lifetime platform earnings"
            />

            <StatCard
              title="Avg Rating"
              value="4.8"
              stars
            />
          </section>

          {/* =================================================
              ADVANCED FILTERS
          ================================================= */}

          <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <button
              type="button"
              onClick={() =>
                setFiltersOpen((current) => !current)
              }
              className="flex h-9 w-full items-center justify-between px-3"
            >
              <span className="flex items-center gap-2 text-[9px] font-semibold text-slate-700">
                <SlidersHorizontal
                  size={12}
                  className="text-indigo-600"
                />

                Advanced Search &amp; Filters
              </span>

              <ChevronDown
                size={13}
                className={`text-slate-400 transition-transform ${
                  filtersOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {filtersOpen && (
              <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-3 border-t border-slate-100 px-3 py-3">
                <label>
                  <span className="mb-1 block text-[7px] text-slate-500">
                    Status
                  </span>

                  <div className="relative">
                    <select className="h-8 w-full appearance-none rounded-md border border-slate-200 bg-white px-2 text-[8px] text-slate-600 outline-none">
                      <option>All Statuses</option>
                    </select>

                    <ChevronDown
                      size={10}
                      className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </label>

                <label>
                  <span className="mb-1 block text-[7px] text-slate-500">
                    Category Type
                  </span>

                  <div className="relative">
                    <select className="h-8 w-full appearance-none rounded-md border border-slate-200 bg-white px-2 text-[8px] text-slate-600 outline-none">
                      <option>All Types</option>
                    </select>

                    <ChevronDown
                      size={10}
                      className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </label>

                <label>
                  <span className="mb-1 block text-[7px] text-slate-500">
                    Pricing Range (Coins/Min)
                  </span>

                  <div className="flex items-center gap-2">
                    <input
                      placeholder="Min"
                      className="h-8 min-w-0 flex-1 rounded-md border border-slate-200 px-2 text-[8px] outline-none"
                    />

                    <span className="text-slate-300">-</span>

                    <input
                      placeholder="Max"
                      className="h-8 min-w-0 flex-1 rounded-md border border-slate-200 px-2 text-[8px] outline-none"
                    />
                  </div>
                </label>

                <div className="flex items-end">
                  <button
                    type="button"
                    className="h-8 rounded-md bg-indigo-50 px-6 text-[8px] font-semibold text-indigo-600"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* =================================================
              TABLE + RIGHT SIDEBAR

              IMPORTANT:
              This is the exact position structure.
              Do not change this grid.
          ================================================= */}

          <section className="mt-3 grid grid-cols-[minmax(0,2.1fr)_minmax(255px,0.95fr)] items-start gap-3">
            {/* LEFT - TABLE */}

            <Card className="min-h-[320px] overflow-hidden">
              <div className="flex h-10 items-center justify-between px-3">
                <h2 className="text-[10px] font-semibold text-slate-800">
                  All Categories
                </h2>

                <div className="flex items-center gap-2">
                  <span className="text-[6px] text-slate-400">
                    Showing 10 of 75 entries
                  </span>

                  <button
                    type="button"
                    className="text-slate-400"
                  >
                    <ChevronLeft size={11} />
                  </button>

                  <button
                    type="button"
                    className="text-slate-400"
                  >
                    <ChevronRight size={11} />
                  </button>
                </div>
              </div>

              <DataTable
                columns={categoryColumns}
                data={rows}
                rowKey="id"
                selectable
                selectedRows={selectedRows}
                onSelectRows={setSelectedRows}
                onRowClick={(row) =>
                  setSelectedCategory(row)
                }
                bordered={false}
                stickyHeader={false}
                className="mt-0"
              />
            </Card>

            {/* RIGHT SIDEBAR */}

            <aside className="space-y-3">
              {/* MOBILE GRID PREVIEW */}

              <Card className="px-3 py-3">
                <h2 className="text-[8px] font-bold uppercase tracking-wide text-slate-700">
                  Mobile Grid Preview
                </h2>

                <div className="mt-3 flex justify-center">
                  <div className="w-[158px] rounded-[24px] border-[6px] border-slate-900 bg-white p-2 shadow-lg">
                    <div className="min-h-[250px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[6px] font-semibold text-indigo-600">
                          LokalFrnd
                        </span>

                        <Bell
                          size={7}
                          className="text-slate-500"
                        />
                      </div>

                      <p className="mt-3 text-[6px] font-semibold text-slate-600">
                        Top Categories
                      </p>

                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <PreviewCategory
                          icon={<Heart size={11} />}
                          iconClass="bg-indigo-600 text-white"
                          title="Relationship Advice"
                          subtitle="10 Coins/min"
                        />

                        <PreviewCategory
                          icon={<Sparkles size={11} />}
                          iconClass="bg-violet-600 text-white"
                          title="Astrology"
                          subtitle="Premium"
                        />

                        <PreviewCategory
                          icon={<Briefcase size={11} />}
                          iconClass="bg-orange-500 text-white"
                          title="Career Guide"
                          subtitle="8 Coins/min"
                        />

                        <PreviewCategory
                          icon={<Link2 size={11} />}
                          iconClass="bg-blue-500 text-white"
                          title="Entertainment"
                          subtitle="5 Coins/min"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-center text-[6px] italic text-slate-400">
                  Live preview of the Android/iOS consumer
                  <br />
                  app grid.
                </p>
              </Card>

              {/* REVENUE SHARE */}

              <Card className="px-3 py-3">
                <h2 className="text-[8px] font-bold text-slate-700">
                  Revenue Share
                </h2>

                <div className="mt-3 flex items-center gap-4">
                  <Donut />

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />

                      <span className="text-[6px] text-slate-600">
                        Relationship
                      </span>

                      <span className="text-[6px] font-semibold text-slate-700">
                        70%
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />

                      <span className="text-[6px] text-slate-600">
                        Astrology
                      </span>

                      <span className="text-[6px] font-semibold text-slate-700">
                        22%
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />

                      <span className="text-[6px] text-slate-600">
                        Others
                      </span>

                      <span className="text-[6px] font-semibold text-slate-700">
                        8%
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </aside>
          </section>
        </div>

        {/* FLOATING ADD BUTTON */}

        <button
          type="button"
          className="fixed bottom-5 right-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-700"
          aria-label="Add category"
        >
          <Plus size={17} />
        </button>
      </main>

      {/* =================================================
          MODELBOX

          Portal model does NOT change page position.
      ================================================= */}

      <VoiceCallModelbox
        isOpen={Boolean(selectedCategory)}
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
        onEditCategory={(category) => {
          console.log("Edit Category:", category);
        }}
        onAssignRjs={(category) => {
          console.log("Assign RJs:", category);
        }}
        onViewAllRjs={(category) => {
          console.log("View All RJs:", category);
        }}
      />
    </>
  );
};

export default VoiceCallCategories;