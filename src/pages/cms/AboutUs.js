
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  Eye,
  Save,
  History,
  Radio,
  Info,
  ImagePlus,
  Plus,
  Pencil,
  Trash2,
  Heading1,
  Bold,
  Italic,
  Link2,
  Image as ImageIcon,
  Table2,
  List,
  ListOrdered,
  Code2,
  ChevronRight,
  MonitorSmartphone,
  Globe,
  Search,
  Zap,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

import {
  aboutusFetchRequest,
  aboutusDeleteRequest,
  aboutusDeleteReset,
  aboutusPublishRequest,
  aboutusPublishReset,
  aboutusDraftRequest,
  aboutusDraftReset,
} from "../../features/Aboutus/AboutusAction";

import AboutusAddfrom from "./AboutusAddfrom";
import AboutusEdit from "./AboutusEdit";

// ==========================================
// REUSABLE COMPONENTS
// ==========================================

const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl border border-gray-200 bg-white ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ icon, title, action }) => (
  <div className="flex items-center justify-between px-5 pb-3 pt-4">
    <div className="flex items-center gap-2">
      <span className="text-indigo-500">{icon}</span>
      <h3 className="text-sm font-semibold text-gray-800">
        {title}
      </h3>
    </div>
    {action}
  </div>
);

const StatCard = ({ label, value, badge, icon, sub }) => (
  <Card className="px-4 py-3">
    <p className="text-[11px] font-medium text-gray-400">
      {label}
    </p>
    <div className="mt-1 flex items-center gap-1.5">
      <p className="text-base font-semibold text-gray-900">
        {value}
      </p>
      {badge}
      {icon}
      {sub}
    </div>
  </Card>
);

const ToolbarButton = ({ children }) => (
  <button data-unwired
    type="button"
    className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-200/70 hover:text-gray-700"
  >
    {children}
  </button>
);

const VisibilityRow = ({
  label,
  checked,
  onChange,
  live,
}) => (
  <label className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2.5">
    <span className="flex items-center gap-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
      />
      <span className="text-sm font-medium text-gray-700">
        {label}
      </span>
    </span>

    {live && checked && (
      <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600">
        LIVE
      </span>
    )}
  </label>
);

const TranslationRow = ({
  code,
  name,
  tag,
  progress = 0,
  done,
  percentLabel,
}) => (
  <div className="flex items-center gap-3 py-2">
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-bold text-indigo-500">
      {code}
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-sm font-medium text-gray-700">
        {name}
      </p>

      {tag ? (
        <p className="text-[10px] text-gray-400">
          {tag}
        </p>
      ) : (
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className={`h-full rounded-full ${
              done ? "bg-emerald-500" : "bg-indigo-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>

    {done ? (
      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
    ) : (
      <span className="text-xs text-gray-400">
        {percentLabel}
      </span>
    )}
  </div>
);

const ActivityItem = ({ tone, title, meta, isLast }) => {
  const tones = {
    blue: "bg-indigo-50 text-indigo-500",
    green: "bg-emerald-50 text-emerald-500",
    orange: "bg-orange-50 text-orange-500",
  };

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${tones[tone]}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        </div>
        {!isLast && (
          <div className="w-px flex-1 bg-gray-100" />
        )}
      </div>
      <div className="pb-4">
        <p className="text-sm font-medium text-gray-800">
          {title}
        </p>
        <p className="text-xs text-gray-400">
          {meta}
        </p>
      </div>
    </div>
  );
};

// ==========================================
// API HELPERS
// ==========================================

const asObject = (value) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};

const display = (value) =>
  typeof value === "string" || typeof value === "number"
    ? String(value)
    : "";

const first = (...values) =>
  values.find(
    (value) =>
      value !== undefined &&
      value !== null &&
      value !== ""
  );

const unwrapRecords = (response) => {
  let result = response;

  for (let i = 0; i < 6; i += 1) {
    if (Array.isArray(result)) {
      return result.filter(
        (item) => item && typeof item === "object"
      );
    }

    if (!result || typeof result !== "object") {
      return [];
    }

    if (Array.isArray(result.results)) {
      return result.results;
    }

    if (result.data != null) {
      result = result.data;
      continue;
    }

    break;
  }

  return result && typeof result === "object"
    ? [result]
    : [];
};

const getImageUrl = (value) => {
  const raw = display(asObject(value).url || value).trim();

  if (!raw) return "";

  if (/^https?:\/\//i.test(raw)) {
    return raw;
  }

  if (raw.startsWith("//")) {
    return `${window.location.protocol}${raw}`;
  }

  const base = (process.env.REACT_APP_API || "")
    .replace(/\/+$/, "");

  return raw.startsWith("/") && base
    ? `${base}${raw}`
    : "";
};

const normalizeSection = (item) => ({
  ...item,
  heading: display(item?.heading).trim(),
  body: display(item?.body).trim(),
  subheadings: Array.isArray(item?.subheadings)
    ? item.subheadings.map((sub) => ({
        ...sub,
        heading: display(sub?.heading).trim(),
        body: display(sub?.body).trim(),
      }))
    : [],
});

const serializeSection = (section) =>
  JSON.stringify({
    heading: section.heading,
    body: section.body,
    subheadings: section.subheadings.map((sub) => ({
      heading: sub.heading,
      body: sub.body,
    })),
  });

const getContentSections = (records) => {
  const result = [];

  records.forEach((record, recordIndex) => {
    const content = asObject(record?.content);

    Object.entries(content).forEach(([key, value]) => {
      if (key === "sections") return;

      if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value) ||
        typeof value.heading !== "string"
      ) {
        return;
      }

      result.push({
        ...normalizeSection(value),
        __recordIndex: recordIndex,
        __sectionIndex: null,
        __sectionKey: key,
        __source: "named",
      });
    });

    if (Array.isArray(content.sections)) {
      content.sections.forEach((section, sectionIndex) => {
        if (
          !section ||
          typeof section !== "object" ||
          Array.isArray(section)
        ) {
          return;
        }

        result.push({
          ...normalizeSection(section),
          __recordIndex: recordIndex,
          __sectionIndex: sectionIndex,
          __sectionKey: null,
          __source: "array",
        });
      });
    }
  });

  return result;
};

// ==========================================
// HEADING CARD
// ==========================================

const HeadingCard = ({
  section,
  index,
  onEdit,
  onDelete,
  deleting = false,
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400">
          SECTION {index + 1}
        </span>
        <h4 className="mt-1 break-words text-sm font-bold text-indigo-600">
          {section.heading || `Heading ${index + 1}`}
        </h4>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(index)}
          title="Edit heading"
          aria-label={`Edit ${section.heading}`}
          className="rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
        >
          <Pencil size={16} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(index)}
          disabled={deleting}
          title="Delete heading"
          aria-label={`Delete ${section.heading}`}
          className="rounded-lg p-2 text-red-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>

    {section.body && (
      <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-gray-600">
        {section.body}
      </p>
    )}

    {section.subheadings.length > 0 && (
      <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
        <p className="text-xs font-semibold text-gray-500">
          Subheadings ({section.subheadings.length})
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {section.subheadings.map((subheading, subIndex) => (
            <div
              key={subIndex}
              className="rounded-lg border border-indigo-100 bg-[#F7F7FF] p-3"
            >
              <p className="break-words text-xs font-semibold text-indigo-600">
                {subheading.heading}
              </p>
              {subheading.body && (
                <p className="mt-2 whitespace-pre-line break-words text-xs leading-relaxed text-gray-600">
                  {subheading.body}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

// ==========================================
// MAIN ABOUT US COMPONENT
// ==========================================

const AboutUs = () => {
  const dispatch = useDispatch();

  // ========================================
  // REDUX STATES
  // ========================================

  const {
    aboutus,
    loading,
    error,

    deleteLoading,
    deleteSuccess,
    deleteResponse,
    deleteError,

    publishLoading,
    publishSuccess,
    publishResponse,
    publishError,

    draftLoading,
    draftSuccess,
    draftResponse,
    draftError,
  } = useSelector((state) => state.aboutus || {});

  // ========================================
  // LOCAL STATES
  // ========================================

  const [showAddForm, setShowAddForm] = useState(false);
  const [editor, setEditor] = useState(null);
  const [recentlyAdded, setRecentlyAdded] = useState([]);

  const [visibility, setVisibility] = useState({
    android: true,
    ios: true,
    web: true,
    landing: false,
  });

  // ========================================
  // GET ABOUT US
  // ========================================

  useEffect(() => {
    dispatch(aboutusFetchRequest());
  }, [dispatch]);

  // ========================================
  // DELETE SUCCESS
  // ========================================

  useEffect(() => {
    if (!deleteSuccess) return;

    const message =
      deleteResponse?.message ||
      deleteResponse?.detail ||
      (typeof deleteResponse === "string"
        ? deleteResponse
        : null) ||
      "Section deleted successfully";

    window.alert(message);

    dispatch(aboutusDeleteReset());
    setRecentlyAdded([]);
    dispatch(aboutusFetchRequest());
  }, [deleteSuccess, deleteResponse, dispatch]);

  // ========================================
  // DELETE ERROR
  // ========================================

  useEffect(() => {
    if (!deleteError) return;

    const message =
      typeof deleteError === "string"
        ? deleteError
        : deleteError?.message || "Failed to delete section";

    window.alert(message);
    dispatch(aboutusDeleteReset());
  }, [deleteError, dispatch]);

  // ========================================
  // PUBLISH SUCCESS
  // ========================================

  useEffect(() => {
    if (!publishSuccess) return;

    const message =
      publishResponse?.message ||
      publishResponse?.detail ||
      "About Us published successfully";

    window.alert(
      typeof message === "string"
        ? message
        : "About Us published successfully"
    );

    dispatch(aboutusPublishReset());
    dispatch(aboutusFetchRequest());
  }, [publishSuccess, publishResponse, dispatch]);

  // ========================================
  // PUBLISH ERROR
  // ========================================

  useEffect(() => {
    if (!publishError) return;

    const message =
      typeof publishError === "string"
        ? publishError
        : publishError?.message || "Failed to publish About Us";

    window.alert(message);
    dispatch(aboutusPublishReset());
  }, [publishError, dispatch]);

  // ========================================
  // SAVE DRAFT SUCCESS
  // ========================================

  useEffect(() => {
    if (!draftSuccess) return;

    const message =
      draftResponse?.message ||
      draftResponse?.detail ||
      "About Us draft saved successfully";

    console.log("Save Draft Success:", draftResponse);

    window.alert(
      typeof message === "string"
        ? message
        : "About Us draft saved successfully"
    );

    dispatch(aboutusDraftReset());

    // Refresh GET API and update Status card
    dispatch(aboutusFetchRequest());
  }, [draftSuccess, draftResponse, dispatch]);

  // ========================================
  // SAVE DRAFT ERROR
  // ========================================

  useEffect(() => {
    if (!draftError) return;

    const message =
      typeof draftError === "string"
        ? draftError
        : draftError?.message ||
          "Failed to save About Us draft";

    console.error("Save Draft Error:", message);

    window.alert(message);
    dispatch(aboutusDraftReset());
  }, [draftError, dispatch]);

  // ========================================
  // READ GET API DATA
  // ========================================

  const records = useMemo(
    () => unwrapRecords(aboutus),
    [aboutus]
  );

  const page = records[0] || {};
  const content = asObject(page.content);
  const hero = asObject(first(content.hero, page.hero));

  const heroTitle = display(
    first(
      hero.heading,
      content.heroTitle,
      hero.title,
      page.hero_title
    )
  );

  const heroDescription = display(
    first(
      hero.description,
      content.intro,
      page.hero_description
    )
  );

  const heroPhoto = getImageUrl(
    first(hero.image, page.hero_image, page.image)
  );

  const missionVision = asObject(content.mission_vision);

  const currentLanguage =
    typeof page.language === "string" && page.language.trim()
      ? page.language.trim()
      : "en";

  // ========================================
  // SAVE DRAFT BUTTON FUNCTION
  // ========================================

  const handleSaveDraft = () => {
    if (draftLoading || publishLoading) return;

    const payload = {
      language: currentLanguage,
      status: "draft",
    };

    console.log("========== SAVE DRAFT ==========");
    console.log("Draft Payload:", payload);

    dispatch(aboutusDraftRequest(payload));
  };

  // ========================================
  // PUBLISH BUTTON FUNCTION
  // ========================================

  const handlePublishAboutus = () => {
    if (publishLoading || draftLoading) return;

    const payload = {
      language: currentLanguage,
      changeNote: "first publish in about",
    };

    console.log("========== PUBLISH ABOUT US ==========");
    console.log("Publish Payload:", payload);

    dispatch(aboutusPublishRequest(payload));
  };

  // ========================================
  // CONTENT SECTIONS
  // ========================================

  const apiSections = useMemo(
    () => getContentSections(records),
    [records]
  );

  const headingSections = useMemo(() => {
    const counts = new Map();

    apiSections.forEach((section) => {
      const key = serializeSection(section);
      counts.set(key, (counts.get(key) || 0) + 1);
    });

    const missing = recentlyAdded.filter((section) => {
      const key = serializeSection(section);
      const count = counts.get(key) || 0;

      if (count > 0) {
        counts.set(key, count - 1);
        return false;
      }

      return true;
    });

    return [...apiSections, ...missing];
  }, [apiSections, recentlyAdded]);

  // ========================================
  // CONTENT STATISTICS
  // ========================================

  const stats = first(
    content.stats,
    content.statistics,
    page.stats,
    page.statistics
  );

  const statEntries = Array.isArray(stats)
    ? stats.map((entry) => ({
        label: display(first(entry.label, entry.title)),
        value: display(first(entry.value, entry.count)),
      }))
    : Object.entries(asObject(stats)).map(([label, value]) => ({
        label: label.replace(/_/g, " "),
        value: display(value),
      }));

  // ========================================
  // EXISTING ADD FUNCTIONALITY
  // ========================================

  const handleAboutusSaved = useCallback(
    (payload) => {
      const sections = Array.isArray(payload?.content?.sections)
        ? payload.content.sections.map(normalizeSection)
        : [];

      setRecentlyAdded((previous) => [
        ...previous,
        ...sections,
      ]);

      setShowAddForm(false);
      dispatch(aboutusFetchRequest());
    },
    [dispatch]
  );

  // ========================================
  // EXISTING EDIT FUNCTIONALITY
  // ========================================

  const openEditHeading = (index) => {
    const section = headingSections[index];
    if (!section) return;

    if (section.__recordIndex === undefined) {
      window.alert(
        "Please refresh About Us before editing this newly added section."
      );
      return;
    }

    const record = records[section.__recordIndex];
    const selectedHeading = section.heading?.trim();

    if (!selectedHeading) {
      window.alert("Section heading is missing.");
      return;
    }

    const sectionName =
      section.__source === "named" && section.__sectionKey
        ? section.__sectionKey
        : selectedHeading;

    setEditor({
      section,
      selectedHeading,
      sectionName,
      sectionKey: section.__sectionKey,
      sectionSource: section.__source,
      sectionIndex: section.__sectionIndex,
      pageContent: asObject(record?.content),
    });
  };

  const handleEditSaved = () => {
    setEditor(null);
    setRecentlyAdded([]);
    dispatch(aboutusFetchRequest());
  };

  // ========================================
  // EXISTING DELETE FUNCTIONALITY
  // ========================================

  const handleDeleteHeading = (index) => {
    if (deleteLoading) return;

    const section = headingSections[index];
    if (!section) return;

    if (section.__recordIndex === undefined) {
      window.alert(
        "Please refresh About Us before deleting this newly added section."
      );
      return;
    }

    const selectedHeading = section.heading?.trim();

    const sectionName =
      section.__source === "named" && section.__sectionKey
        ? section.__sectionKey
        : selectedHeading;

    if (!sectionName) {
      window.alert("Selected section name is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${selectedHeading}"?`
    );

    if (!confirmed) return;

    dispatch(aboutusDeleteRequest(sectionName));
  };

  // ========================================
  // EXISTING VISIBILITY FUNCTIONALITY
  // ========================================

  const toggleVisibility = (key) => {
    setVisibility((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  // ========================================
  // STATUS FROM GET API
  // ========================================

  const currentStatus = display(page.status);
  const isPublished =
    currentStatus.trim().toLowerCase() === "published";

  // ========================================
  // PAGE JSX
  // ========================================

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">

      {/* =====================================
          ADD MODAL
      ===================================== */}

      {showAddForm && (
        <AboutusAddfrom
          onClose={() => setShowAddForm(false)}
          onSaved={handleAboutusSaved}
        />
      )}

      {/* =====================================
          EDIT MODAL
      ===================================== */}

      {editor && (
        <AboutusEdit
          section={editor.section}
          selectedHeading={editor.selectedHeading}
          sectionName={editor.sectionName}
          sectionKey={editor.sectionKey}
          sectionSource={editor.sectionSource}
          sectionIndex={editor.sectionIndex}
          pageContent={editor.pageContent}
          onClose={() => setEditor(null)}
          onSaved={handleEditSaved}
        />
      )}

      {/* =====================================
          TOP HEADER
      ===================================== */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <span>Dashboard</span>
            <ChevronRight size={13} />
            <span>CMS</span>
            <ChevronRight size={13} />
            <span className="text-indigo-500">
              About Us
            </span>
          </div>

          <h1 className="mt-1 text-2xl font-semibold">
            About Us
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          {/* PREVIEW BUTTON */}
          <button data-unwired
            type="button"
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <Eye size={16} />
            Preview
          </button>

          {/* SAVE DRAFT BUTTON */}
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={draftLoading || publishLoading}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {draftLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-indigo-600" />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save Draft
              </>
            )}
          </button>

          {/* HISTORY BUTTON */}
          <button data-unwired
            type="button"
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <History size={16} />
            History
          </button>

          {/* PUBLISH BUTTON */}
          <button
            type="button"
            onClick={handlePublishAboutus}
            disabled={publishLoading || draftLoading}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {publishLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Publishing...
              </>
            ) : (
              <>
                <Radio size={16} />
                Publish
              </>
            )}
          </button>
        </div>
      </div>

      {/* =====================================
          TOP STATISTICS
      ===================================== */}

      <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">

        <StatCard
          label="Current Version"
          value={page.version ? `v${page.version}` : "v2.4.1"}
          badge={
            <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500">
              STABLE
            </span>
          }
        />

        {/* DYNAMIC STATUS CARD */}
        <StatCard
          label="Status"
          value={currentStatus || "—"}
          icon={
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isPublished ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
          }
        />

        <StatCard
          label="Total Revisions"
          value="28"
          icon={<History size={14} className="text-gray-300" />}
        />

        <StatCard
          label="Last Updated"
          value="05 Jul 26"
        />

        <StatCard
          label="Total Languages"
          value="6"
        />

        <StatCard
          label="Page Views"
          value="142k"
          sub={
            <span className="flex items-center text-xs text-emerald-600">
              <TrendingUp size={13} />
              12%
            </span>
          }
        />
      </div>

      {/* =====================================
          MAIN GRID
      ===================================== */}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        {/* LEFT COLUMN */}
        <div className="space-y-5 lg:col-span-2">

          {/* PAGE INFORMATION */}
          <Card>
            <SectionTitle
              icon={<Info size={17} />}
              title="Page Information"
            />

            <div className="grid grid-cols-1 gap-4 px-5 pb-5 sm:grid-cols-2">

              <div>
                <p className="mb-1 text-xs text-gray-400">
                  Internal Page Title
                </p>

                <input
                  readOnly
                  value={display(page.title)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700"
                />
              </div>

              <div>
                <p className="mb-1 text-xs text-gray-400">
                  URL Slug
                </p>

                <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm">
                  <span className="text-gray-400">
                    lokalfrnd.com/
                  </span>

                  <span className="text-gray-700">
                    {display(page.slug)}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* =====================================
              CONTENT EDITOR
          ===================================== */}

          <Card className="overflow-hidden">

            {/* EDITOR TOOLBAR */}
            <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-100 bg-gray-50 px-4 py-2">
              {[
                Heading1,
                Bold,
                Italic,
                Link2,
                ImageIcon,
                Table2,
                List,
                ListOrdered,
                Code2,
              ].map((Icon, index) => (
                <ToolbarButton key={index}>
                  <Icon size={16} />
                </ToolbarButton>
              ))}
            </div>

            <div className="px-6 py-5">

              {/* EDITOR HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-500">
                  SECTION: HERO
                </span>

                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  <Plus size={16} />
                  Add Heading
                </button>
              </div>

              {/* FETCH ERROR */}
              {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  Could not load About Us.

                  <button
                    type="button"
                    onClick={() => dispatch(aboutusFetchRequest())}
                    className="ml-3 font-semibold text-indigo-600"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* LOADING */}
              {loading && (
                <p className="mt-4 text-sm text-gray-400">
                  Loading About Us...
                </p>
              )}

              {!loading && !error && (
                <>
                  {/* HERO SECTION */}
                  {(heroTitle || heroPhoto) && (
                    <div className="mt-4 flex items-start justify-between gap-4">
                      <h2 className="text-2xl font-bold leading-snug text-gray-900">
                        {heroTitle}
                      </h2>

                      {heroPhoto && (
                        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg">
                          <img
                            src={heroPhoto}
                            alt={heroTitle || "About Us"}
                            className="h-full w-full object-cover"
                          />

                          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <ImagePlus
                              size={20}
                              className="text-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {heroDescription && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-500">
                      {heroDescription}
                    </p>
                  )}

                  {/* MISSION AND VISION */}
                  {(missionVision.mission || missionVision.vision) && (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                      {missionVision.mission && (
                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                          <p className="mb-2 text-xs font-semibold text-indigo-600">
                            OUR MISSION
                          </p>

                          <p className="text-sm text-gray-800">
                            {missionVision.mission}
                          </p>
                        </div>
                      )}

                      {missionVision.vision && (
                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                          <p className="mb-2 text-xs font-semibold text-indigo-600">
                            OUR VISION
                          </p>

                          <p className="text-sm text-gray-800">
                            {missionVision.vision}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* CONTENT HEADINGS */}
                  <div className="mt-5 border-t border-gray-100 pt-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-gray-800">
                        Content Headings ({headingSections.length})
                      </h3>
                    </div>

                    {headingSections.length > 0 ? (
                      <div className="mt-4 grid grid-cols-1 gap-4">
                        {headingSections.map((section, index) => (
                          <HeadingCard
                            key={`${section.__recordIndex ?? "new"}-${section.__source || "new"}-${section.__sectionKey ?? section.__sectionIndex ?? index}`}
                            section={section}
                            index={index}
                            onEdit={openEditHeading}
                            onDelete={handleDeleteHeading}
                            deleting={deleteLoading}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center">
                        <p className="text-xs text-gray-400">
                          No content headings available.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* CONTENT STATISTICS */}
                  {statEntries.length > 0 && (
                    <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-gray-50 px-4 py-4 text-center sm:grid-cols-4">
                      {statEntries.map((stat, index) => (
                        <div key={index}>
                          <p className="text-lg font-bold text-indigo-600">
                            {stat.value || "—"}
                          </p>

                          <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </Card>
        </div>

        {/* =====================================
            RIGHT COLUMN
        ===================================== */}

        <div className="space-y-5">

          {/* VISIBILITY */}
          <Card>
            <SectionTitle
              icon={<MonitorSmartphone size={17} />}
              title="Visibility"
            />

            <div className="space-y-2 px-5 pb-5">
              <VisibilityRow
                label="Android App"
                checked={visibility.android}
                onChange={() => toggleVisibility("android")}
                live
              />

              <VisibilityRow
                label="iOS App"
                checked={visibility.ios}
                onChange={() => toggleVisibility("ios")}
                live
              />

              <VisibilityRow
                label="Website"
                checked={visibility.web}
                onChange={() => toggleVisibility("web")}
                live
              />

              <VisibilityRow
                label="Landing Page (Microsite)"
                checked={visibility.landing}
                onChange={() => toggleVisibility("landing")}
                live
              />
            </div>
          </Card>

          {/* TRANSLATIONS */}
          <Card>
            <SectionTitle
              icon={<Globe size={17} />}
              title="Translations"
              action={
                <span className="text-[11px] text-gray-400">
                  Auto-Sync
                </span>
              }
            />

            <div className="divide-y divide-gray-50 px-5">
              <TranslationRow
                code="EN"
                name="English (US)"
                tag="SOURCE LANGUAGE"
                done
              />

              <TranslationRow
                code="HI"
                name="Hindi"
                progress={100}
                done
              />

              <TranslationRow
                code="TA"
                name="Tamil"
                progress={75}
                percentLabel="75%"
              />
            </div>

            <div className="px-5 pb-5 pt-3">
              <button data-unwired
                type="button"
                className="w-full rounded-lg border border-indigo-200 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
              >
                Manage Languages
              </button>
            </div>
          </Card>

          {/* =====================================
              SEO CONFIGURATION
          ===================================== */}

          <Card className="px-5 py-4">
            <div className="mb-3 flex items-center gap-2">
              <Search size={17} className="text-indigo-500" />

              <h3 className="text-sm font-semibold text-gray-800">
                SEO Configuration
              </h3>
            </div>

            <div className="rounded-lg border border-gray-100 px-3 py-2.5">
              <p className="text-[11px] text-emerald-700">
                https://lokalfrnd.com &gt;{" "}
                {display(page.slug)}
              </p>

              <p className="mt-1 truncate text-sm font-medium text-indigo-600">
                {display(
                  first(
                    page.seo?.metaTitle,
                    page.meta_title,
                    content.metaTitle,
                    page.title
                  )
                )}
              </p>

              <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                {display(
                  first(
                    page.seo?.metaDescription,
                    page.meta_description,
                    heroDescription
                  )
                )}
              </p>
            </div>

            <p className="mb-1 mt-3 text-xs text-gray-400">
              Meta Title
            </p>

            <input
              readOnly
              value={display(
                first(
                  page.seo?.metaTitle,
                  page.meta_title
                )
              )}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs"
            />

            <p className="mb-1 mt-3 text-xs text-gray-400">
              Meta Description
            </p>

            <textarea
              readOnly
              rows={3}
              value={display(
                first(
                  page.seo?.metaDescription,
                  page.meta_description
                )
              )}
              className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600"
            />
          </Card>

          {/* =====================================
              RECENT ACTIVITY
          ===================================== */}

          <Card className="px-5 py-4">
            <div className="mb-3 flex items-center gap-2">
              <Zap size={17} className="text-indigo-500" />

              <h3 className="text-sm font-semibold text-gray-800">
                Recent Activity
              </h3>
            </div>

            <ActivityItem
              tone="blue"
              title="Content updated"
              meta="You · 2 hours ago"
            />

            <ActivityItem
              tone="green"
              title="Version v2.4.1 published"
              meta="Aaryan Sharma · Yesterday"
            />

            <ActivityItem
              tone="orange"
              title="Hindi translation complete"
              meta="Auto-sync · 2 days ago"
              isLast
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
