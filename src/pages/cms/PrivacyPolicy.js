
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  ShieldCheck,
  Eye,
  Save,
  Rocket,
  FileText,
  BarChart3,
  Smartphone,
  Clock3,
  Pencil,
  Trash2,
  Plus,
  Globe,
  Tablet,
  CheckCircle2,
  Layers3,
  Users,
  History,
  X,
  RotateCcw,
  List,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import PrivacypolicyAddfrom from "./PrivacypolicyAddfrom";
import PrivacypolicyEditFrom from "./PrivacypolicyEditFrom";

import {
  PRIVACYPOLICY_FETCH_REQUEST,
  PRIVACYPOLICY_SAVE_REQUEST,
  PRIVACYPOLICY_STATUS_REQUEST,
  PRIVACYPOLICY_PUBLISH_REQUEST,
  PRIVACYPOLICY_REVISIONS_REQUEST,
  PRIVACYPOLICY_RESTORE_REQUEST,
  PRIVACYPOLICY_DELETE_SECTION_REQUEST,
  PRIVACYPOLICY_CLEAR_FEEDBACK,
} from "../../features/PrivacyPolicy/PrivacypolicyType";

// ==========================================
// INITIAL POLICY
// ==========================================

const initialPolicy = {
  title: "Privacy Policy",
  slug: "privacy-policy",
  language: "en",
  status: "draft",
  intro: "",
  sections: [],
  contact: {
    email: "",
    address: "",
  },
  effectiveAt: "",
  content: {},
  seo: {},
  visibility: {},
  changeNote: "",
};

// ==========================================
// HELPERS
// ==========================================

const getContentText = (content) => {
  if (content == null) return "";

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map(getContentText)
      .filter(Boolean)
      .join("\n");
  }

  if (typeof content === "object") {
    if (typeof content.text === "string") {
      return content.text;
    }

    if (typeof content.content === "string") {
      return content.content;
    }

    if (typeof content.description === "string") {
      return content.description;
    }

    return JSON.stringify(content, null, 2);
  }

  return String(content);
};

const getContentPreview = (content, limit = 100) => {
  const text = getContentText(content);

  return text.length > limit
    ? `${text.slice(0, limit)}...`
    : text;
};

const unwrapResponse = (value) => {
  let result = value;

  for (let i = 0; i < 4; i++) {
    if (
      result &&
      typeof result === "object" &&
      !Array.isArray(result) &&
      result.data != null
    ) {
      result = result.data;
    } else {
      break;
    }
  }

  return result;
};

const extractPage = (value) => {
  const data = unwrapResponse(value);

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return null;
  }

  return (
    data.page ??
    data.policy ??
    data.privacyPolicy ??
    data
  );
};

const extractRevisions = (value) => {
  const data = unwrapResponse(value);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.revisions)) return data.revisions;
  if (Array.isArray(data?.items)) return data.items;

  return [];
};

const getSections = (page) => {
  if (Array.isArray(page?.content?.sections)) {
    return page.content.sections;
  }

  if (Array.isArray(page?.sections)) {
    return page.sections;
  }

  return [];
};

const normalizePolicy = (value) => {
  const page = extractPage(value);

  if (!page) {
    return {
      ...initialPolicy,
      sections: [],
      contact: { ...initialPolicy.contact },
    };
  }

  const content =
    page.content &&
    typeof page.content === "object" &&
    !Array.isArray(page.content)
      ? page.content
      : {};

  return {
    ...initialPolicy,
    ...page,
    title: page.title || "Privacy Policy",
    slug: page.slug || "privacy-policy",
    language: page.language || "en",
    status: page.status || "draft",
    intro: content.intro ?? page.intro ?? "",
    sections: getSections(page),
    contact: {
      email:
        content.contact?.email ??
        page.contact?.email ??
        "",
      address:
        content.contact?.address ??
        page.contact?.address ??
        "",
    },
    effectiveAt: page.effectiveAt
      ? String(page.effectiveAt).slice(0, 10)
      : "",
    content,
    seo: page.seo || {},
    visibility: page.visibility || {},
    changeNote: "",
  };
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const getRevisionId = (revision) =>
  revision?.revisionId ??
  revision?.revision_id ??
  revision?.id ??
  revision?._id;

const getSectionKey = (section) =>
  section?.key ??
  section?.sectionId ??
  section?.id ??
  section?._id;

// ==========================================
// COMMON COMPONENTS
// ==========================================

const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-[#E8E9F2] bg-white shadow-sm ${className}`}
  >
    {children}
  </div>
);

const StatCard = ({
  icon: Icon,
  title,
  value,
  detail,
  badge,
}) => (
  <Card className="flex min-h-[94px] items-center gap-3 p-4">
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
      <Icon size={22} />
    </div>

    <div className="min-w-0">
      <p className="text-xs text-slate-500">{title}</p>

      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-xl font-bold">{value}</h3>

        {badge && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              badge === "Published"
                ? "bg-green-100 text-green-700"
                : badge === "Archived"
                ? "bg-slate-200 text-slate-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      <p className="text-xs text-slate-400">{detail}</p>
    </div>
  </Card>
);

// ==========================================
// MAIN COMPONENT
// ==========================================

const PrivacyPolicy = () => {
  const dispatch = useDispatch();

  const {
    page: rawPage = null,
    statusInfo = {},
    revisions: rawRevisions = [],
    loading = false,
    saving = false,
    statusUpdating = false,
    publishing = false,
    restoring = false,
    deleting = false,
    error = null,
    message = "",
    isNewPolicy = false,
    saveSuccessCount = 0,
  } = useSelector(
    (state) => state.privacypolicy || {}
  );

  const [form, setForm] = useState(initialPolicy);
  const [dirty, setDirty] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [device, setDevice] = useState("Mobile");
  const [showAdd, setShowAdd] = useState(false);
  const [editSection, setEditSection] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showAllVersions, setShowAllVersions] = useState(false);
  const [deleteSection, setDeleteSection] = useState(null);

  const [platforms, setPlatforms] = useState({
    android: true,
    ios: true,
    web: true,
  });

  const [waitingForSave, setWaitingForSave] =
    useState(false);
  const [waitingForDraftStatus, setWaitingForDraftStatus] = useState(false);

  const pendingSave = useRef(null);
  const latestSaveCount = useRef(saveSuccessCount);

  // ==========================================
  // FETCH POLICY
  // ==========================================

  useEffect(() => {
    dispatch({
      type: PRIVACYPOLICY_FETCH_REQUEST,
    });

    dispatch({
      type: PRIVACYPOLICY_REVISIONS_REQUEST,
    });
  }, [dispatch]);

  const page = useMemo(
    () => extractPage(rawPage),
    [rawPage]
  );

  const revisions = useMemo(
    () => extractRevisions(rawRevisions),
    [rawRevisions]
  );

  // ==========================================
  // LOAD BACKEND DATA
  // ==========================================

  useEffect(() => {
    if (loading || dirty || waitingForSave) return;

    if (page) {
      setForm(normalizePolicy(page));
    } else if (isNewPolicy) {
      setForm(normalizePolicy(null));
    }
  }, [
    page,
    loading,
    dirty,
    waitingForSave,
    isNewPolicy,
  ]);

  useEffect(() => {
    if (dirty || waitingForSave) return;

    const visibility = page?.visibility;

    if (
      !visibility ||
      typeof visibility !== "object"
    ) {
      return;
    }

    setPlatforms({
      android: visibility.android ?? true,
      ios: visibility.ios ?? true,
      web: visibility.web ?? true,
    });
  }, [page, dirty, waitingForSave]);

  // ==========================================
  // SAVE SUCCESS HANDLING
  // ==========================================

  useEffect(() => {
    const previousCount = latestSaveCount.current;
    latestSaveCount.current = saveSuccessCount;

    if (!pendingSave.current) return;
    if (saveSuccessCount <= previousCount) return;

    if (
      saveSuccessCount <= pendingSave.current.count
    ) {
      return;
    }

    const source = pendingSave.current.source;

    pendingSave.current = null;

    setWaitingForSave(false);
    setDirty(false);
    setIsEditing(false);

    if (source === "draft") {
      setWaitingForDraftStatus(true);
      dispatch({
        type: PRIVACYPOLICY_STATUS_REQUEST,
        payload: { status: "draft" },
        onSuccess: () => setWaitingForDraftStatus(false),
        onFailure: () => setWaitingForDraftStatus(false),
      });
    }

    if (source === "add") {
      setShowAdd(false);
    }

    if (source === "edit") {
      setEditSection(null);
    }

    dispatch({
      type: PRIVACYPOLICY_FETCH_REQUEST,
    });

    dispatch({
      type: PRIVACYPOLICY_REVISIONS_REQUEST,
    });
  }, [saveSuccessCount, dispatch]);

  useEffect(() => {
    if (!waitingForSave || !error || saving) {
      return;
    }

    pendingSave.current = null;
    setWaitingForSave(false);
  }, [waitingForSave, error, saving]);

  // ==========================================
  // UPDATE FORM
  // ==========================================

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setDirty(true);
  };

  const updateContact = (field, value) => {
    setForm((previous) => ({
      ...previous,
      contact: {
        ...previous.contact,
        [field]: value,
      },
    }));

    setDirty(true);
  };

  // ==========================================
  // BUILD POLICY PAYLOAD
  // ==========================================

  const buildPayload = (
    values,
    statusOverride = null
  ) => {
    const sections = (
      Array.isArray(values.sections)
        ? values.sections
        : []
    ).map((section) => ({
      key: section.key,
      title: section.title,
      content: section.content,
    }));

    const contact = {
      email: values.contact?.email || "",
      address: values.contact?.address || "",
    };

    const content = {
      ...(values.content || {}),
      intro: getContentText(values.intro),
      sections,
      contact,
    };

    return {
      title: String(values.title || "").trim(),
      slug: String(values.slug || "").trim(),
      language: values.language || "en",

      // Explicit draft for Save as Draft
      // Preserve existing status for section edits
      status:
        statusOverride ??
        page?.status ??
        values.status ??
        "draft",

      intro: getContentText(values.intro),
      sections,
      contact,
      effectiveAt: values.effectiveAt || null,
      content,
      seo: values.seo || {},
      visibility: {
        ...(values.visibility || {}),
        ...platforms,
      },
      changeNote:
        values.changeNote ||
        "Updated Privacy Policy",
    };
  };

  // ==========================================
  // SAVE AS DRAFT
  // ==========================================

  const savePolicy = (
    values,
    source = "draft"
  ) => {
    if (
      saving ||
      waitingForSave ||
      waitingForDraftStatus ||
      statusUpdating ||
      loading ||
      publishing ||
      deleting
    ) {
      return;
    }

    const statusOverride =
      source === "draft" ? "draft" : null;

    const payload = buildPayload(
      values,
      statusOverride
    );

    if (!payload.title || !payload.slug) {
      alert("Title and slug are required.");
      return;
    }

    if (source === "draft") {
      payload.changeNote =
        "Saved Privacy Policy as draft";
    }

    pendingSave.current = {
      count: saveSuccessCount,
      source,
    };

    setWaitingForSave(true);

    dispatch({
      type: PRIVACYPOLICY_SAVE_REQUEST,
      payload,
    });
  };

  const handleSave = () => {
    savePolicy(form, "draft");
  };

  // ==========================================
  // ADD SECTION
  // ==========================================

  const handleAddSection = (data) => {
    if (
      !data ||
      !Array.isArray(data.sections) ||
      !data.sections.length
    ) {
      alert("Please add at least one section.");
      return;
    }

    const existingSections =
      Array.isArray(form.sections)
        ? form.sections
        : [];

    const newSections = data.sections.map(
      (section) => ({
        key: section.key,
        title: section.title,
        content: section.content,
      })
    );

    const existingKeys = new Set(
      existingSections.map(
        (section) => section.key
      )
    );

    for (const section of newSections) {
      if (existingKeys.has(section.key)) {
        alert(
          `Section already exists: ${section.key}`
        );
        return;
      }

      existingKeys.add(section.key);
    }

    const updatedPolicy = {
      ...form,
      title: form.title || data.title,
      slug: form.slug || data.slug,
      language:
        form.language || data.language,
      intro: form.intro || data.intro,
      sections: [
        ...existingSections,
        ...newSections,
      ],
      contact: {
        ...form.contact,
        ...data.contact,
      },
      effectiveAt:
        form.effectiveAt || data.effectiveAt,
      changeNote:
        data.changeNote ||
        "Added Privacy Policy sections",
    };

    savePolicy(updatedPolicy, "add");
  };

  // ==========================================
  // EDIT SECTION
  // ==========================================

  const handleUpdateSection = (
    updatedSection
  ) => {
    if (!editSection) return;

    const updatedSections = form.sections.map(
      (section) =>
        getSectionKey(section) ===
        getSectionKey(editSection)
          ? {
              ...section,
              ...updatedSection,
            }
          : section
    );

    savePolicy(
      {
        ...form,
        sections: updatedSections,
        changeNote:
          "Updated Privacy Policy section",
      },
      "edit"
    );
  };

  // ==========================================
  // DELETE SECTION
  // ==========================================

  const handleDeleteSection = () => {
    if (!deleteSection || deleting) return;

    if (
      dirty ||
      saving ||
      waitingForSave ||
      loading ||
      publishing
    ) {
      alert(
        "Please save your changes before deleting."
      );
      return;
    }

    const sectionId =
      getSectionKey(deleteSection);

    if (
      sectionId == null ||
      sectionId === ""
    ) {
      alert("Section ID not found.");
      return;
    }

    dispatch({
      type:
        PRIVACYPOLICY_DELETE_SECTION_REQUEST,
      payload: {
        sectionId,
      },
      onSuccess: () => {
        setDeleteSection(null);
      },
    });
  };

  // ==========================================
  // PUBLISH
  // ==========================================

  const handlePublish = () => {
    if (
      dirty ||
      waitingForSave ||
      waitingForDraftStatus ||
      statusUpdating ||
      saving ||
      publishing ||
      deleting ||
      loading ||
      !page
    ) {
      if (dirty) {
        alert(
          "Please save your changes before publishing."
        );
      }
      return;
    }

    dispatch({
      type: PRIVACYPOLICY_PUBLISH_REQUEST,
      payload: {
        changeNote:
          "Publish initial privacy policy",
      },
    });
  };

  // ==========================================
  // RESTORE REVISION
  // ==========================================

  const handleRestore = (revision) => {
    const revisionId =
      getRevisionId(revision);

    if (revisionId == null) {
      alert("Revision ID not found.");
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to restore this version?"
      )
    ) {
      return;
    }

    setDirty(false);

    dispatch({
      type: PRIVACYPOLICY_RESTORE_REQUEST,
      payload: {
        revisionId,
      },
    });
  };

  // ==========================================
  // CALCULATED VALUES
  // ==========================================

  const wordCount = useMemo(() => {
    const text = [
      getContentText(form.intro),
      ...form.sections.map(
        (section) =>
          `${section.title || ""} ${getContentText(
            section.content
          )}`
      ),
    ].join(" ");

    return text.trim()
      ? text.trim().split(/\s+/).length
      : 0;
  }, [form.intro, form.sections]);

  const pageStatus =
    statusInfo?.status ||
    page?.status ||
    form.status ||
    "draft";

  const statusBadge =
    String(pageStatus)
      .charAt(0)
      .toUpperCase() +
    String(pageStatus)
      .slice(1)
      .toLowerCase();


  const version =
    page?.version ??
    page?.versionNumber ??
    "—";

  const lastUpdated =
    page?.updatedAt ??
    page?.updated_at ??
    null;

  const pageViews =
    page?.pageViews30d ??
    page?.pageViews ??
    "—";

  const chartData = Array.isArray(
    page?.viewsTrend
  )
    ? page.viewsTrend
    : [];

  const recentActivity = Array.isArray(
    page?.activity
  )
    ? page.activity
    : [];

  const buttonStyle =
    "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50";

  const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50";

  // ==========================================
  // PAGE DESIGN
  // ==========================================

  return (
    <div className="min-h-screen bg-[#F8F8FD] p-4 text-slate-900 md:p-5">
      {/* HEADER */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <ShieldCheck size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              Privacy Policy
            </h1>
            <p className="text-sm text-slate-500">
              Create, manage and publish your app's Privacy Policy.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonStyle}
            onClick={() => setShowPreview(true)}
          >
            <Eye size={17} />
            Preview
          </button>

          <button data-manage
            type="button"
            className={buttonStyle}
            disabled={
              saving ||
              waitingForSave ||
              waitingForDraftStatus ||
              statusUpdating ||
              loading ||
              deleting ||
              publishing
            }
            onClick={handleSave}
          >
            <Save size={17} />
            {saving || waitingForSave || waitingForDraftStatus || statusUpdating
              ? "Saving..."
              : "Save as Draft"}
          </button>

          <button data-manage
            type="button"
            className={primaryButton}
            disabled={
              publishing ||
              saving ||
              waitingForSave ||
              waitingForDraftStatus ||
              statusUpdating ||
              dirty ||
              !page ||
              deleting ||
              loading
            }
            onClick={handlePublish}
          >
            <Rocket size={17} />
            {publishing
              ? "Publishing..."
              : "Publish"}
          </button>
        </div>
      </div>

      {/* API FEEDBACK */}
      {loading && (
        <div className="mb-4 rounded-lg bg-violet-50 p-3 text-sm text-violet-700">
          Loading Privacy Policy...
        </div>
      )}

      {isNewPolicy && (
        <div className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          No Privacy Policy saved yet. Create your first draft.
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-red-50 p-3 text-sm text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle size={17} />
            {typeof error === "string"
              ? error
              : error?.message ||
                "Request failed"}
          </span>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type:
                  PRIVACYPOLICY_CLEAR_FEEDBACK,
              })
            }
          >
            <X size={17} />
          </button>
        </div>
      )}

      {message && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-green-50 p-3 text-sm text-green-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={17} />
            {String(message)}
          </span>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type:
                  PRIVACYPOLICY_CLEAR_FEEDBACK,
              })
            }
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* STATISTICS CARDS */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          icon={FileText}
          title="Current Version"
          value={version}
          detail={`Live since ${formatDate(
            page?.publishedAt
          )}`}
          badge={statusBadge}
        />

        <StatCard
          icon={BarChart3}
          title="Total Revisions"
          value={revisions.length}
          detail="Saved revisions"
        />

        <StatCard
          icon={Eye}
          title="Page Views (30d)"
          value={pageViews}
          detail="Last 30 days"
        />

        <StatCard
          icon={Smartphone}
          title="Active Platforms"
          value={
            Object.values(platforms).filter(
              Boolean
            ).length
          }
          detail="Android • iOS • Web"
        />

        <StatCard
          icon={Clock3}
          title="Last Updated"
          value={formatDate(lastUpdated)}
          detail={page?.updatedById || "—"}
        />
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2.25fr)_minmax(310px,1fr)]">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-4">
          {/* POLICY EDITOR */}
          <Card className="p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <FileText
                  size={20}
                  className="text-violet-600"
                />
                Edit Privacy Policy
              </h2>

              <div className="flex gap-2">
                <button data-manage
                  type="button"
                  className={buttonStyle}
                  onClick={() =>
                    setIsEditing(
                      (previous) => !previous
                    )
                  }
                >
                  <Pencil size={16} />
                  {isEditing ? "Done" : "Edit"}
                </button>

                <select
                  value={form.language}
                  onChange={(event) =>
                    updateForm(
                      "language",
                      event.target.value
                    )
                  }
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="en">
                    English
                  </option>
                  <option value="hi">
                    Hindi
                  </option>
                  <option value="te">
                    Telugu
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_230px]">
              {/* EDITOR CONTENT */}
              <div className="min-w-0">
                <div className="flex items-center gap-3 rounded-t-lg border bg-slate-50 px-4 py-3 text-sm">
                  <span>Paragraph</span>
                  <span className="font-bold">
                    B
                  </span>
                  <span className="italic">
                    I
                  </span>
                  <span className="underline">
                    U
                  </span>
                  <List size={16} />
                </div>

                <div className="h-[330px] overflow-y-auto rounded-b-lg border border-t-0 p-4">
                  {isEditing ? (
                    <div className="space-y-3">
                      <label className="block text-sm">
                        Title
                        <input
                          value={form.title}
                          onChange={(event) =>
                            updateForm(
                              "title",
                              event.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border p-2"
                        />
                      </label>

                      <label className="block text-sm">
                        Slug
                        <input
                          value={form.slug}
                          onChange={(event) =>
                            updateForm(
                              "slug",
                              event.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border p-2"
                        />
                      </label>

                      <label className="block text-sm">
                        Introduction
                        <textarea
                          rows={5}
                          value={getContentText(
                            form.intro
                          )}
                          onChange={(event) =>
                            updateForm(
                              "intro",
                              event.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border p-2"
                        />
                      </label>

                      <label className="block text-sm">
                        Effective Date
                        <input
                          type="date"
                          value={form.effectiveAt}
                          onChange={(event) =>
                            updateForm(
                              "effectiveAt",
                              event.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border p-2"
                        />
                      </label>

                      <label className="block text-sm">
                        Contact Email
                        <input
                          value={
                            form.contact.email
                          }
                          onChange={(event) =>
                            updateContact(
                              "email",
                              event.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border p-2"
                        />
                      </label>

                      <label className="block text-sm">
                        Contact Address
                        <textarea
                          rows={2}
                          value={
                            form.contact.address
                          }
                          onChange={(event) =>
                            updateContact(
                              "address",
                              event.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border p-2"
                        />
                      </label>
                    </div>
                  ) : (
                    <div>
                      <h3 className="mb-2 text-xl font-bold">
                        {form.title}
                      </h3>

                      <p className="mb-4 text-xs text-slate-500">
                        Last updated:{" "}
                        {formatDate(
                          form.effectiveAt ||
                            lastUpdated
                        )}
                      </p>

                      <p className="mb-4 whitespace-pre-wrap text-sm leading-6">
                        {getContentText(
                          form.intro
                        )}
                      </p>

                      {form.sections.map(
                        (section, index) => (
                          <div
                            key={
                              getSectionKey(
                                section
                              ) ?? index
                            }
                            className="mb-4"
                          >
                            <h4 className="mb-2 font-bold">
                              {index + 1}.{" "}
                              {section.title}
                            </h4>

                            <p className="whitespace-pre-wrap text-sm leading-6">
                              {getContentText(
                                section.content
                              )}
                            </p>
                          </div>
                        )
                      )}

                      {form.contact.email && (
                        <div className="mt-4">
                          <h4 className="font-bold">
                            Contact Us
                          </h4>
                          <p className="text-sm">
                            {
                              form.contact
                                .email
                            }
                          </p>
                          <p className="text-sm">
                            {
                              form.contact
                                .address
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-slate-500">
                  <span>
                    Word count: {wordCount}
                  </span>

                  <span
                    className={`flex items-center gap-1 ${
                      dirty
                        ? "text-amber-600"
                        : "text-green-600"
                    }`}
                  >
                    <CheckCircle2 size={15} />
                    {dirty
                      ? "Unsaved changes"
                      : "Saved"}
                  </span>
                </div>
              </div>

              {/* MOBILE PREVIEW */}
              <div>
                <div className="mb-3 flex rounded-lg bg-slate-100 p-1">
                  {[
                    "Mobile",
                    "Tablet",
                    "Web",
                  ].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setDevice(item)
                      }
                      className={`flex-1 rounded-md px-2 py-1 text-xs ${
                        device === item
                          ? "bg-violet-600 text-white"
                          : ""
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="mx-auto h-[355px] overflow-hidden rounded-[30px] border-4 border-slate-800 bg-white p-4 shadow-md">
                  <div className="mb-5 flex justify-between text-xs font-bold">
                    <span>9:41</span>
                    <span>● ▰</span>
                  </div>

                  <h3 className="mb-2 text-lg font-bold">
                    {form.title}
                  </h3>

                  <p className="mb-3 text-[10px] text-slate-500">
                    Last updated:{" "}
                    {formatDate(
                      form.effectiveAt
                    )}
                  </p>

                  <div className="h-[235px] overflow-y-auto text-xs">
                    <p className="mb-3 whitespace-pre-wrap">
                      {getContentText(
                        form.intro
                      )}
                    </p>

                    {form.sections.map(
                      (section, index) => (
                        <div
                          key={
                            getSectionKey(
                              section
                            ) ?? index
                          }
                          className="mb-3"
                        >
                          <strong>
                            {index + 1}.{" "}
                            {section.title}
                          </strong>

                          <p className="mt-1 whitespace-pre-wrap">
                            {getContentText(
                              section.content
                            )}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* POLICY SECTIONS TABLE */}
          <Card className="p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold">
                <List
                  size={19}
                  className="text-violet-600"
                />
                Policy Sections
              </h2>

              <button data-manage
                type="button"
                className={primaryButton}
                onClick={() =>
                  setShowAdd(true)
                }
              >
                <Plus size={17} />
                Add Section
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600">
                    <th className="p-3">
                      #
                    </th>
                    <th className="p-3">
                      Section Title
                    </th>
                    <th className="p-3">
                      Description
                    </th>
                    <th className="p-3">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {form.sections.map(
                    (section, index) => (
                      <tr
                        key={
                          getSectionKey(
                            section
                          ) ?? index
                        }
                        className="border-b"
                      >
                        <td className="p-3">
                          {index + 1}
                        </td>

                        <td className="p-3 font-semibold">
                          {section.title}
                        </td>

                        <td className="max-w-xs p-3 text-slate-500">
                          {getContentPreview(
                            section.content,
                            100
                          )}
                        </td>

                        <td className="p-3">
                          <div className="flex gap-3">
                            <button data-manage
                              type="button"
                              onClick={() =>
                                setEditSection(
                                  section
                                )
                              }
                              className="text-violet-600"
                              title="Edit Section"
                            >
                              <Pencil
                                size={17}
                              />
                            </button>

                            <button data-manage
                              type="button"
                              onClick={() =>
                                setDeleteSection(
                                  section
                                )
                              }
                              disabled={
                                deleting
                              }
                              className="text-red-500 disabled:opacity-50"
                              title="Delete Section"
                            >
                              <Trash2
                                size={17}
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}

                  {form.sections.length ===
                    0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="p-8 text-center text-slate-400"
                      >
                        No sections found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* ANALYTICS AND ACTIVITY */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card className="p-4">
              <h2 className="mb-4 flex items-center gap-2 font-bold">
                <BarChart3
                  size={19}
                  className="text-violet-600"
                />
                Page Views Trend
              </h2>

              {chartData.length > 0 ? (
                <div className="h-44">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <BarChart
                      data={chartData}
                    >
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />

                      <Bar
                        dataKey="value"
                        fill="#8b5cf6"
                        radius={[
                          4,
                          4,
                          0,
                          0,
                        ]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-slate-400">
                  No analytics data available
                </p>
              )}
            </Card>

            <Card className="p-4">
              <h2 className="mb-4 flex items-center gap-2 font-bold">
                <History
                  size={19}
                  className="text-violet-600"
                />
                Recent Activity
              </h2>

              {recentActivity.length >
              0 ? (
                recentActivity
                  .slice(0, 3)
                  .map((item, index) => (
                    <div
                      key={index}
                      className="border-b py-2 text-sm"
                    >
                      <strong>
                        {getContentText(
                          item.title ||
                            item.action
                        )}
                      </strong>

                      <p className="text-xs text-slate-500">
                        {getContentText(
                          item.description ||
                            item.detail
                        )}
                      </p>
                    </div>
                  ))
              ) : (
                <p className="py-12 text-center text-sm text-slate-400">
                  No recent activity available
                </p>
              )}
            </Card>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="min-w-0 space-y-4">
          {/* DOCUMENT INFORMATION */}
          <Card className="p-4">
            <h2 className="mb-3 flex items-center gap-2 font-bold">
              <FileText
                size={19}
                className="text-violet-600"
              />
              Document Information
            </h2>

            {[
              [
                "Page Key",
                page?.pageKey ||
                  "privacy_policy",
              ],
              ["Title", form.title],
              ["Slug", form.slug],
              ["Status", pageStatus],
              [
                "Current Version",
                version,
              ],
              [
                "Published On",
                formatDate(
                  page?.publishedAt
                ),
              ],
              [
                "Updated By",
                page?.updatedById ||
                  "—",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-3 border-b py-2 text-xs"
              >
                <span className="text-slate-500">
                  {label}
                </span>

                <strong className="break-all text-right">
                  {String(
                    value ?? "—"
                  )}
                </strong>
              </div>
            ))}
          </Card>

          {/* APPROVAL WORKFLOW */}
          <Card className="p-4">
            <h2 className="mb-3 flex items-center gap-2 font-bold">
              <Users
                size={19}
                className="text-violet-600"
              />
              Approval Workflow
            </h2>

            {[
              [
                "Content Review",
                page?.contentReviewer,
              ],
              [
                "Legal Review",
                page?.legalReviewer,
              ],
              [
                "Final Approval",
                page?.approvedBy,
              ],
            ].map(([label, person]) => (
              <div
                key={label}
                className="flex items-center justify-between border-b py-3 text-sm"
              >
                <div>
                  <strong>
                    {label}
                  </strong>

                  <p className="text-xs text-slate-500">
                    {person
                      ? getContentText(
                          person
                        )
                      : "Not provided"}
                  </p>
                </div>

                {person && (
                  <CheckCircle2
                    size={18}
                    className="text-green-500"
                  />
                )}
              </div>
            ))}
          </Card>

          {/* PLATFORM VISIBILITY */}
          <Card className="p-4">
            <h2 className="mb-3 flex items-center gap-2 font-bold">
              <Layers3
                size={19}
                className="text-violet-600"
              />
              Platform Visibility
            </h2>

            {[
              [
                "android",
                "Android App",
                Smartphone,
              ],
              [
                "ios",
                "iOS App",
                Tablet,
              ],
              [
                "web",
                "Web Portal",
                Globe,
              ],
            ].map(
              ([key, label, Icon]) => (
                <div
                  key={key}
                  className="flex items-center justify-between border-b py-3"
                >
                  <span className="flex items-center gap-2 text-sm">
                    <Icon size={17} />
                    {label}
                  </span>

                  <input
                    type="checkbox"
                    checked={Boolean(
                      platforms[key]
                    )}
                    onChange={(event) => {
                      setPlatforms(
                        (previous) => ({
                          ...previous,
                          [key]:
                            event.target
                              .checked,
                        })
                      );

                      setDirty(true);
                    }}
                    className="accent-violet-600"
                  />
                </div>
              )
            )}
          </Card>

          {/* VERSION HISTORY */}
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold">
                <History
                  size={19}
                  className="text-violet-600"
                />
                Version History
              </h2>

              <button
                type="button"
                className="text-sm font-semibold text-violet-600"
                onClick={() =>
                  setShowAllVersions(
                    (previous) =>
                      !previous
                  )
                }
              >
                {showAllVersions
                  ? "Show Less"
                  : "View All"}
              </button>
            </div>

            {(
              showAllVersions
                ? revisions
                : revisions.slice(0, 3)
            ).map(
              (revision, index) => (
                <div
                  key={
                    getRevisionId(
                      revision
                    ) ?? index
                  }
                  className="flex items-center justify-between gap-3 border-b py-3"
                >
                  <div>
                    <strong className="text-sm">
                      {revision.version ||
                        revision.versionNumber ||
                        `Revision ${
                          index + 1
                        }`}
                    </strong>

                    <p className="text-xs text-slate-500">
                      {revision.changeNote ||
                        revision.note ||
                        formatDate(
                          revision.createdAt
                        )}
                    </p>
                  </div>

                  <button data-manage
                    type="button"
                    disabled={
                      restoring ||
                      getRevisionId(
                        revision
                      ) == null
                    }
                    onClick={() =>
                      handleRestore(
                        revision
                      )
                    }
                    className="text-violet-600 disabled:opacity-40"
                  >
                    <RotateCcw
                      size={17}
                    />
                  </button>
                </div>
              )
            )}

            {revisions.length ===
              0 && (
              <p className="py-6 text-center text-sm text-slate-400">
                No revisions available
              </p>
            )}
          </Card>
        </aside>
      </div>

      {/* ADD SECTION MODAL */}
      {showAdd && (
        <PrivacypolicyAddfrom
          onClose={() => {
            if (
              !saving &&
              !waitingForSave
            ) {
              setShowAdd(false);
            }
          }}
          onSave={
            handleAddSection
          }
          saving={
            saving ||
            waitingForSave
          }
          existingKeys={form.sections.map(
            (section) =>
              section.key
          )}
        />
      )}

      {/* EDIT SECTION MODAL */}
      {editSection && (
        <PrivacypolicyEditFrom
          section={{
            ...editSection,
            content: getContentText(
              editSection.content
            ),
          }}
          onClose={() => {
            if (
              !saving &&
              !waitingForSave
            ) {
              setEditSection(null);
            }
          }}
          onSave={
            handleUpdateSection
          }
          saving={
            saving ||
            waitingForSave
          }
        />
      )}

      {/* PREVIEW MODAL */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-bold">
                Privacy Policy Preview
              </h2>

              <button
                type="button"
                onClick={() =>
                  setShowPreview(false)
                }
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-6">
              <h2 className="mb-3 text-2xl font-bold">
                {form.title}
              </h2>

              <p className="mb-4 text-xs text-slate-500">
                Effective Date:{" "}
                {formatDate(
                  form.effectiveAt
                )}
              </p>

              <p className="mb-5 whitespace-pre-wrap text-sm leading-6">
                {getContentText(
                  form.intro
                )}
              </p>

              {form.sections.map(
                (section, index) => (
                  <div
                    key={
                      getSectionKey(
                        section
                      ) ?? index
                    }
                    className="mb-5"
                  >
                    <h3 className="mb-2 font-bold">
                      {index + 1}.{" "}
                      {section.title}
                    </h3>

                    <p className="whitespace-pre-wrap text-sm leading-6">
                      {getContentText(
                        section.content
                      )}
                    </p>
                  </div>
                )
              )}

              <h3 className="font-bold">
                Contact Us
              </h3>

              <p className="text-sm">
                {form.contact.email}
              </p>

              <p className="text-sm">
                {form.contact.address}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-3 text-lg font-bold">
              Delete Section
            </h2>

            <p className="mb-5 text-sm text-slate-600">
              Are you sure you want
              to remove{" "}
              <strong>
                {deleteSection.title}
              </strong>
              ?
            </p>

            <div className="flex justify-end gap-3">
              <button data-manage
                type="button"
                className={buttonStyle}
                disabled={deleting}
                onClick={() =>
                  setDeleteSection(null)
                }
              >
                Cancel
              </button>

              <button data-manage
                type="button"
                onClick={
                  handleDeleteSection
                }
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deleting
                  ? "Deleting..."
                  : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrivacyPolicy;
