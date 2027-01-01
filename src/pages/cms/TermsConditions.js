import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  Archive,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FileText,
  Globe,
  History,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  Search,
  Smartphone,
  Apple,
  Monitor,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import TermsconditionsAddfrom from "./TermsconditionsAddfrom";

import {
  termsconditionsFetchRequest,
  termsconditionsDetailRequest,
  termsconditionsRevisionsRequest,
  termsconditionsPublicRequest,
  termsconditionsMutationRequest,
  termsconditionsMutationReset,
  termsconditionsDeleteRequest,
  termsconditionsDeleteReset,
} from "../../features/TermsConditions/TermsconditionsActions";

// =====================================================
// HELPERS
// =====================================================

const unwrap = (response) =>
  response?.data?.data ?? response?.data ?? response ?? null;

const getItems = (response) => {
  const result = unwrap(response);

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.pages)) return result.pages;

  return result?.pageKey === "terms_conditions"
    ? [result]
    : [];
};

const getPage = (response) => {
  const result = unwrap(response);

  if (Array.isArray(result)) {
    return result[0] || null;
  }

  if (result?.page) return result.page;

  if (Array.isArray(result?.items)) {
    return result.items[0] || null;
  }

  return result?.pageKey === "terms_conditions"
    ? result
    : null;
};

const getSections = (page) =>
  Array.isArray(page?.content?.sections)
    ? page.content.sections
    : [];

const languageName = (code) =>
  ({
    en: "English",
    te: "Telugu",
    hi: "Hindi",
    ta: "Tamil",
    kn: "Kannada",
    ml: "Malayalam",
  }[code] || code || "Unknown");

const getUserName = (user) => {
  if (user == null) return "—";

  if (typeof user !== "object") {
    return String(user);
  }

  return (
    user.fullName ||
    user.name ||
    user.username ||
    user.email ||
    user.publicId ||
    "—"
  );
};

const textValue = (value) => {
  if (value == null) return "—";

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "object") {
    return getUserName(value);
  }

  return String(value);
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-[13px] border border-[#DFE2F3] bg-white shadow-sm ${className}`}
  >
    {children}
  </div>
);

const StatusBadge = ({ status }) => {
  const value = String(status || "draft").toLowerCase();

  const color =
    value === "published"
      ? "bg-green-50 text-green-700"
      : value === "archived"
      ? "bg-red-50 text-red-600"
      : "bg-gray-100 text-gray-600";

  return (
    <span
      className={`rounded-lg px-3 py-1 text-xs font-semibold ${color}`}
    >
      {value}
    </span>
  );
};

const StatCard = ({ icon: Icon, label, value }) => (
  <Card className="flex h-[85px] items-center gap-3 px-3">
    <div className="flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-xl bg-[#F0EFFF] text-[#5141E9]">
      <Icon size={22} />
    </div>

    <div className="min-w-0">
      <p className="text-xs text-[#566080]">
        {label}
      </p>

      <p className="mt-1 truncate text-lg font-extrabold">
        {textValue(value)}
      </p>
    </div>
  </Card>
);

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-center gap-3">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0EFFF] text-[#5141E9]">
      <Icon size={20} />
    </div>

    <div className="min-w-0">
      <p className="text-xs text-[#566080]">
        {label}
      </p>

      <p className="mt-1 truncate text-sm font-bold">
        {textValue(value)}
      </p>
    </div>
  </div>
);

const Modal = ({
  title,
  onClose,
  children,
  width = "max-w-[650px]",
}) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
    <div
      className={`flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-2xl bg-white shadow-xl`}
    >
      <div className="flex items-center justify-between border-b p-5">
        <h2 className="text-lg font-bold">
          {title}
        </h2>

        <button type="button" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      {children}
    </div>
  </div>
);

// =====================================================
// MAIN COMPONENT
// =====================================================

const TermsConditions = () => {
  const dispatch = useDispatch();

  const {
    data,
    loading,
    error,

    detail,
    revisions = [],
    revisionsLoading,
    revisionsError,

    publicPage,
    publicLoading,
    publicError,

    mutationLoading,
    mutationSuccess,
    mutationError,
    mutationResponse,

    deleteLoading,
    deleteSuccess,
    deleteError,
    deleteResponse,
  } = useSelector(
    (state) => state.termsconditions || {}
  );

  const [selectedLanguage, setSelectedLanguage] =
    useState("");

  const [activeTab, setActiveTab] = useState(0);

  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  const [addFormOpen, setAddFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState("admin");

  const [infoOpen, setInfoOpen] = useState(false);

  const [infoForm, setInfoForm] = useState({
    title: "",
    slug: "",
  });

  const [sectionEditOpen, setSectionEditOpen] =
    useState(false);

  const [sectionForm, setSectionForm] = useState([]);

  const [changeNote, setChangeNote] = useState("");

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(3);

  // ===================================================
  // INITIAL FETCH
  // ===================================================

  useEffect(() => {
    dispatch(termsconditionsFetchRequest());
  }, [dispatch]);

  const items = useMemo(
    () => getItems(data),
    [data]
  );

  // ===================================================
  // DEFAULT LANGUAGE
  // ===================================================

  useEffect(() => {
    if (!items.length) return;

    const exists = items.some(
      (item) => item.language === selectedLanguage
    );

    if (!exists) {
      setSelectedLanguage(items[0].language);
    }
  }, [items, selectedLanguage]);

  // ===================================================
  // FETCH LANGUAGE DETAILS
  // ===================================================

  useEffect(() => {
    if (!selectedLanguage) return;

    dispatch(
      termsconditionsDetailRequest(selectedLanguage)
    );

    dispatch(
      termsconditionsRevisionsRequest(selectedLanguage)
    );

    setActiveTab(0);
    setPageNumber(1);
  }, [dispatch, selectedLanguage]);

  const listPage = items.find(
    (item) => item.language === selectedLanguage
  );

  const detailPage = getPage(detail);

  const page =
    detailPage?.language === selectedLanguage
      ? detailPage
      : listPage || null;

  const sections = useMemo(
    () => getSections(page),
    [page]
  );

   const revisionList = useMemo(
    () => (Array.isArray(revisions) ? revisions : []),
    [revisions]
  );

  const filteredSections = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return sections;

    return sections.filter((section) =>
      `${section.heading || ""} ${section.body || ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [sections, search]);

  const filteredRevisions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return revisionList;

    return revisionList.filter((revision) =>
      [
        revision.version,
        revision.status,
        getUserName(revision.createdBy),
        revision.changeNote,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [revisionList, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRevisions.length / pageSize)
  );

  const paginatedRevisions = filteredRevisions.slice(
    (pageNumber - 1) * pageSize,
    pageNumber * pageSize
  );

  // ===================================================
  // REFRESH DATA
  // ===================================================

  const refresh = useCallback(() => {
    dispatch(termsconditionsFetchRequest());

    if (selectedLanguage) {
      dispatch(
        termsconditionsDetailRequest(selectedLanguage)
      );

      dispatch(
        termsconditionsRevisionsRequest(selectedLanguage)
      );
    }
  }, [dispatch, selectedLanguage]);

  // ===================================================
  // ADD / EDIT SUCCESS
  // ===================================================

  const handleAddSuccess = useCallback(
    (language) => {
      setAddFormOpen(false);
      setEditData(null);
      setActiveTab(0);
      setPageNumber(1);

      if (language) {
        setSelectedLanguage(language);

        dispatch(
          termsconditionsDetailRequest(language)
        );

        dispatch(
          termsconditionsRevisionsRequest(language)
        );
      }

      dispatch(termsconditionsFetchRequest());
    },
    [dispatch]
  );

  // ===================================================
  // MUTATIONS
  // ===================================================

  const runMutation = (
    operation,
    payload,
    confirmation
  ) => {
    if (mutationLoading) return;

    if (
      confirmation &&
      !window.confirm(confirmation)
    ) {
      return;
    }

    dispatch(termsconditionsMutationReset());

    dispatch(
      termsconditionsMutationRequest(
        operation,
        payload
      )
    );
  };

  useEffect(() => {
    if (!mutationSuccess) return;

    window.alert(
      mutationResponse?.message ||
        "Operation completed successfully"
    );

    dispatch(termsconditionsMutationReset());

    setInfoOpen(false);
    setSectionEditOpen(false);

    refresh();
  }, [
    mutationSuccess,
    mutationResponse,
    dispatch,
    refresh,
  ]);

  // ===================================================
  // DELETE PARTICULAR SECTION
  // ===================================================

  const handleDeleteSection = (section) => {
    if (!selectedLanguage || deleteLoading) {
      return;
    }

    const sectionId = section?.id;

    if (!sectionId) {
      window.alert("Section ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${section.heading}"?`
    );

    if (!confirmed) return;

    dispatch(termsconditionsDeleteReset());

    dispatch(
      termsconditionsDeleteRequest(
        selectedLanguage,
        sectionId
      )
    );
  };

  // ===================================================
  // REFRESH AFTER DELETE SUCCESS
  // ===================================================

  useEffect(() => {
    if (!deleteSuccess) return;

    window.alert(
      deleteResponse?.message ||
        "Section deleted successfully"
    );

    setActiveTab(0);

    dispatch(termsconditionsDeleteReset());

    dispatch(termsconditionsFetchRequest());

    if (selectedLanguage) {
      dispatch(
        termsconditionsDetailRequest(selectedLanguage)
      );

      dispatch(
        termsconditionsRevisionsRequest(selectedLanguage)
      );
    }
  }, [
    deleteSuccess,
    deleteResponse,
    selectedLanguage,
    dispatch,
  ]);

  // ===================================================
  // PUBLISH
  // ===================================================

  const handlePublish = () => {
    runMutation(
      "publish",
      {
        language: selectedLanguage,
        changeNote:
          changeNote.trim() ||
          "Publishing terms and conditions",
      },
      `Publish Terms & Conditions for ${languageName(
        selectedLanguage
      )}?`
    );
  };

  // ===================================================
  // STATUS
  // ===================================================

  const handleStatus = (status) => {
    runMutation(
      "status",
      {
        language: selectedLanguage,
        status,
      },
      `Change status to ${status}?`
    );
  };

  // ===================================================
  // RESTORE
  // ===================================================

  const handleRestore = (revision) => {
    const revisionId =
      revision.id ??
      revision.revisionId ??
      revision.publicId;

    if (!revisionId) {
      window.alert("Revision ID is missing.");
      return;
    }

    runMutation(
      "restore",
      {
        revisionId,
        language: selectedLanguage,
      },
      `Restore revision ${
        revision.version ?? revisionId
      }?`
    );
  };

  // ===================================================
  // PAGE INFO
  // ===================================================

  const openInfo = () => {
    setInfoForm({
      title: page?.title || "",
      slug: page?.slug || "",
    });

    setInfoOpen(true);
  };

  const saveInfo = (event) => {
    event.preventDefault();

    runMutation("info", {
      language: selectedLanguage,
      title: infoForm.title,
      slug: infoForm.slug,
    });
  };

  // ===================================================
  // EDIT SECTIONS
  // ===================================================

  const openSections = () => {
    setSectionForm(
      sections.map(({ id, heading, body }) => ({
        id: id || "",
        heading: heading || "",
        body: body || "",
      }))
    );

    setSectionEditOpen(true);
  };

  const updateSectionField = (
    index,
    field,
    value
  ) => {
    setSectionForm((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const saveSections = (event) => {
    event.preventDefault();

    if (
      !sectionForm.length ||
      sectionForm.some(
        (section) =>
          !section.id.trim() ||
          !section.heading.trim() ||
          !section.body.trim()
      )
    ) {
      window.alert(
        "Please complete all section fields."
      );
      return;
    }

    const ids = sectionForm.map(
      (section) => section.id.trim()
    );

    if (new Set(ids).size !== ids.length) {
      window.alert(
        "Section IDs must be unique."
      );
      return;
    }

    runMutation("sections", {
      language: selectedLanguage,
      data: sectionForm.map((section) => ({
        id: section.id.trim(),
        heading: section.heading.trim(),
        body: section.body.trim(),
      })),
    });
  };

  // ===================================================
  // EXPORT
  // ===================================================

  const handleExport = () => {
    const content = [
      page?.title || "Terms & Conditions",
      page?.content?.intro || "",
      ...sections.map(
        (section, index) =>
          `${index + 1}. ${section.heading}\n\n${section.body}`
      ),
    ].join("\n\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `terms-${selectedLanguage}.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // ===================================================
  // PUBLIC PREVIEW
  // ===================================================

  const handlePublicPreview = () => {
    setPreviewMode("public");

    dispatch(
      termsconditionsPublicRequest(selectedLanguage)
    );

    setPreviewOpen(true);
  };

  const previewPage =
    previewMode === "public"
      ? getPage(publicPage)
      : page;

  const previewSections = getSections(previewPage);

  const inputClass =
    "w-full rounded-lg border border-[#DFE2F3] px-3 py-2.5 text-sm outline-none focus:border-[#5141E9]";

  // ===================================================
  // JSX
  // ===================================================

  return (
    <div className="min-h-screen bg-[#FAFAFF] px-[21px] py-[15px] text-[#10132F]">

      {/* HEADER */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#68708D]">
            Dashboard
            <ChevronRight size={14} />
            CMS
            <ChevronRight size={14} />
            Terms & Conditions
          </div>

          <div className="mt-3 flex items-center gap-4">
            <div className="rounded-lg bg-[#5141E9] p-2 text-white">
              <FileText size={23} />
            </div>

            <h1 className="text-[29px] font-extrabold">
              Terms & Conditions
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() =>
              setSearchOpen(!searchOpen)
            }
            className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold"
          >
            <Search size={18} />
            Search Content
          </button>

          <button
            disabled={!page}
            onClick={() => {
              setPreviewMode("admin");
              setPreviewOpen(true);
            }}
            className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            <Eye size={18} />
            Preview
          </button>

          <button
            disabled={!page}
            onClick={handlePublicPreview}
            className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            <Globe size={18} />
            Public Preview
          </button>

          <button data-manage
            disabled={!page || mutationLoading}
            onClick={handlePublish}
            className="flex items-center gap-2 rounded-xl bg-[#5141E9] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Rocket size={18} />
            Publish Version
          </button>
        </div>
      </div>

      {/* SEARCH */}
      {searchOpen && (
        <Card className="mb-4 flex items-center gap-3 p-3">
          <Search
            size={18}
            className="text-gray-500"
          />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPageNumber(1);
            }}
            placeholder="Search content or revisions..."
            className="w-full flex-1 bg-transparent text-sm outline-none"
          />

          <button
            onClick={() => {
              setSearch("");
              setSearchOpen(false);
            }}
          >
            <X size={18} />
          </button>
        </Card>
      )}

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {textValue(error)}
        </p>
      )}

      {mutationError && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {textValue(mutationError)}
        </p>
      )}

      {/* LANGUAGE RECORDS */}
      <Card className="mb-4 p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-extrabold">
            Terms & Conditions Records ({items.length})
          </h3>

          <button data-manage
            onClick={() => {
              setEditData(null);
              setAddFormOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-[#5141E9] px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            Add Terms
          </button>
        </div>

        {loading && !items.length ? (
          <p className="py-8 text-center text-sm">
            Loading records...
          </p>
        ) : !items.length ? (
          <p className="py-8 text-center text-sm text-gray-500">
            No Terms & Conditions available.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => (
              <button
                key={
                  item.publicId ||
                  item.id ||
                  item.language
                }
                onClick={() =>
                  setSelectedLanguage(item.language)
                }
                className={`rounded-xl border-2 p-4 text-left ${
                  selectedLanguage === item.language
                    ? "border-[#5141E9] bg-[#F4F2FF]"
                    : "border-[#DFE2F3] bg-white"
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-bold">
                    <Globe
                      size={19}
                      className="text-[#5141E9]"
                    />

                    {languageName(item.language)}
                  </span>

                  <StatusBadge
                    status={item.status}
                  />
                </div>

                <p className="truncate text-sm font-semibold">
                  {textValue(item.title)}
                </p>

                <div className="mt-3 flex justify-between text-xs text-gray-500">
                  <span>
                    Version {textValue(item.version)}
                  </span>

                  <span>
                    {formatDate(item.updatedAt)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      {page && (
        <>
          {/* SUCCESS BANNER */}
          {showBanner && (
            <div className="mb-4 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-green-700">
                <CheckCircle2 size={19} />
                Terms & Conditions loaded successfully.
              </span>

              <button
                onClick={() =>
                  setShowBanner(false)
                }
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* STATS */}
          <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatCard
              icon={Layers}
              label="Current Version"
              value={page.version}
            />

            <StatCard
              icon={CheckCircle2}
              label="Status"
              value={page.status}
            />

            <StatCard
              icon={History}
              label="Total Revisions"
              value={revisionList.length}
            />

            <StatCard
              icon={CalendarDays}
              label="Last Updated"
              value={formatDate(page.updatedAt)}
            />

            <StatCard
              icon={FileText}
              label="Total Sections"
              value={sections.length}
            />

            <StatCard
              icon={Eye}
              label="Page Visibility"
              value={
                page.status === "published"
                  ? "Enabled"
                  : "Disabled"
              }
            />
          </div>

          {/* MAIN LAYOUT */}
          <div className="grid grid-cols-1 items-start gap-[17px] xl:grid-cols-[minmax(0,1.97fr)_minmax(0,1fr)]">

            {/* LEFT COLUMN */}
            <div className="min-w-0 space-y-4">

              {/* DOCUMENT INFO */}
              <Card className="grid min-h-[95px] grid-cols-2 items-center gap-3 px-5 py-3 lg:grid-cols-4">
                <InfoItem
                  icon={FileText}
                  label="Document Title"
                  value={page.title}
                />

                <InfoItem
                  icon={Layers}
                  label="Version"
                  value={page.version}
                />

                <InfoItem
                  icon={CalendarDays}
                  label="Effective Date"
                  value={formatDate(page.effectiveAt)}
                />

                <InfoItem
                  icon={Tag}
                  label="Language"
                  value={languageName(page.language)}
                />
              </Card>

              {/* DOCUMENT CONTENT */}
              <Card className="h-[335px] overflow-hidden px-5 pt-3">
                <div className="flex h-[49px] items-center justify-between gap-2 border-b">
                  <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
                    {filteredSections.map((section) => {
                      const index =
                        sections.indexOf(section);

                      return (
                        <button
                          key={
                            section.id ||
                            index
                          }
                          onClick={() =>
                            setActiveTab(index)
                          }
                          className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold ${
                            activeTab === index
                              ? "bg-[#5141E9] text-white"
                              : "hover:bg-[#F5F4FF]"
                          }`}
                        >
                          {index + 1}.{" "}
                          {textValue(
                            section.heading
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button data-manage
                    onClick={() => {
                      setEditData(null);
                      setAddFormOpen(true);
                    }}
                    className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#5141E9]"
                  >
                    <Plus size={17} />
                    Add
                  </button>
                </div>

                {/* TOOLBAR */}
                <div className="flex h-[51px] items-center justify-between border-b">
                  <h3 className="text-sm font-bold">
                    Document Content
                  </h3>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={refresh}
                      className="rounded-lg border p-2"
                      title="Refresh"
                    >
                      <RefreshCw size={16} />
                    </button>

                    <button data-manage
                      onClick={() => {
                        setEditData(page);
                        setAddFormOpen(true);
                      }}
                      className="flex items-center gap-1 rounded-lg border px-3 py-2 text-xs"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      onClick={openSections}
                      className="flex items-center gap-1 rounded-lg border px-3 py-2 text-xs text-[#5141E9]"
                    >
                      <Layers size={15} />
                      Sections
                    </button>
                  </div>
                </div>

                {/* SELECTED SECTION + DELETE BUTTON */}
                <div className="h-[220px] overflow-y-auto px-4 pt-4">
                  {sections[activeTab] ? (
                    <>
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <h2 className="text-xl font-extrabold">
                          {activeTab + 1}.{" "}
                          {textValue(
                            sections[activeTab].heading
                          )}
                        </h2>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteSection(
                              sections[activeTab]
                            )
                          }
                          disabled={deleteLoading}
                          className="flex shrink-0 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={16} />

                          {deleteLoading
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-7">
                        {textValue(
                          sections[activeTab].body
                        )}
                      </p>

                      <p className="mt-5 flex items-center gap-2 rounded-lg bg-[#EFEEFF] p-3 text-xs">
                        <Clock3 size={15} />
                        Last Updated:{" "}
                        {formatDate(page.updatedAt)}
                      </p>

                      {deleteError && (
                        <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600">
                          {textValue(deleteError)}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="py-10 text-center text-sm text-gray-400">
                      No sections available.
                    </p>
                  )}
                </div>
              </Card>

              {/* REVISION HISTORY */}
              <Card className="min-h-[282px] px-5 py-4">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-extrabold">
                    Revision History
                  </h3>

                  <button
                    onClick={handleExport}
                    className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"
                  >
                    <Download size={16} />
                    Export Content
                  </button>
                </div>

                {revisionsError && (
                  <p className="mb-3 text-sm text-red-600">
                    {textValue(revisionsError)}
                  </p>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-sm">
                    <thead className="bg-[#F7F7FD] text-xs text-[#566080]">
                      <tr>
                        <th className="px-3 py-3">
                          Version
                        </th>
                        <th className="px-3 py-3">
                          Status
                        </th>
                        <th className="px-3 py-3">
                          Created By
                        </th>
                        <th className="px-3 py-3">
                          Date Modified
                        </th>
                        <th className="px-3 py-3">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {revisionsLoading ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-6 text-center"
                          >
                            Loading revisions...
                          </td>
                        </tr>
                      ) : !paginatedRevisions.length ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-6 text-center text-gray-500"
                          >
                            No revisions found.
                          </td>
                        </tr>
                      ) : (
                        paginatedRevisions.map(
                          (revision, index) => (
                            <tr
                              key={
                                revision.id ||
                                revision.publicId ||
                                index
                              }
                              className="border-b"
                            >
                              <td className="px-3 py-3 font-semibold">
                                {textValue(
                                  revision.version
                                )}
                              </td>

                              <td className="px-3 py-3">
                                <StatusBadge
                                  status={
                                    revision.status
                                  }
                                />
                              </td>

                              <td className="px-3 py-3">
                                {getUserName(
                                  revision.createdBy ??
                                    revision.createdById
                                )}
                              </td>

                              <td className="px-3 py-3">
                                {formatDate(
                                  revision.updatedAt ||
                                    revision.createdAt
                                )}
                              </td>

                              <td className="px-3 py-3">
                                <button data-manage
                                  disabled={
                                    mutationLoading
                                  }
                                  onClick={() =>
                                    handleRestore(
                                      revision
                                    )
                                  }
                                  className="flex items-center gap-1 text-xs font-semibold text-[#5141E9] disabled:opacity-50"
                                >
                                  <RotateCcw
                                    size={15}
                                  />
                                  Restore
                                </button>
                              </td>
                            </tr>
                          )
                        )
                      )}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-gray-500">
                    Showing{" "}
                    {filteredRevisions.length
                      ? (pageNumber - 1) *
                          pageSize +
                        1
                      : 0}
                    {" - "}
                    {Math.min(
                      pageNumber * pageSize,
                      filteredRevisions.length
                    )}{" "}
                    of {filteredRevisions.length}
                  </span>

                  <div className="flex items-center gap-2">
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(
                          Number(e.target.value)
                        );
                        setPageNumber(1);
                      }}
                      className="rounded-lg border px-2 py-1.5"
                    >
                      {[3, 10, 25, 50, 100].map(
                        (size) => (
                          <option
                            key={size}
                            value={size}
                          >
                            {size} / page
                          </option>
                        )
                      )}
                    </select>

                    <button
                      disabled={pageNumber === 1}
                      onClick={() =>
                        setPageNumber((p) => p - 1)
                      }
                      className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span>
                      {pageNumber} / {totalPages}
                    </span>

                    <button
                      disabled={
                        pageNumber >= totalPages
                      }
                      onClick={() =>
                        setPageNumber((p) => p + 1)
                      }
                      className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </Card>
            </div>

            {/* RIGHT COLUMN */}
            <div className="min-w-0 space-y-3">

              {/* PLATFORM VISIBILITY */}
              <Card className="px-5 py-3">
                <h3 className="mb-3 text-sm font-extrabold">
                  Platform Visibility
                </h3>

                {[
                  {
                    key: "android",
                    label: "Android Application",
                    icon: Smartphone,
                  },
                  {
                    key: "ios",
                    label: "iOS Application",
                    icon: Apple,
                  },
                  {
                    key: "web",
                    label: "Web Interface",
                    icon: Monitor,
                  },
                ].map(
                  ({ key, label, icon: Icon }) => (
                    <div
                      key={key}
                      className="mb-2 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-3 text-sm">
                        <Icon
                          size={18}
                          className="text-[#5141E9]"
                        />

                        {label}
                      </span>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded border ${
                          page.visibility?.[key]
                            ? "bg-[#5141E9] text-white"
                            : "border-gray-300"
                        }`}
                      >
                        {page.visibility?.[key] && (
                          <Check size={14} />
                        )}
                      </span>
                    </div>
                  )
                )}
              </Card>

              {/* PAGE STATUS */}
              <Card className="p-4">
                <h3 className="mb-3 text-sm font-extrabold">
                  Page Status
                </h3>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {textValue(page.title)}
                  </span>

                  <StatusBadge
                    status={page.status}
                  />
                </div>

                <div className="mt-4 flex gap-2">
                  <button data-manage
                    disabled={
                      mutationLoading ||
                      page.status === "draft"
                    }
                    onClick={() =>
                      handleStatus("draft")
                    }
                    className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40"
                  >
                    Set Draft
                  </button>

                  <button data-manage
                    disabled={
                      mutationLoading ||
                      page.status === "archived"
                    }
                    onClick={() =>
                      handleStatus("archived")
                    }
                    className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 disabled:opacity-40"
                  >
                    <Archive size={14} />
                    Archive
                  </button>
                </div>
              </Card>

              {/* LANGUAGES */}
              <Card className="p-4">
                <h3 className="mb-3 text-sm font-extrabold">
                  Languages
                </h3>

                {items.map((item) => (
                  <button
                    key={
                      item.publicId ||
                      item.id ||
                      item.language
                    }
                    onClick={() =>
                      setSelectedLanguage(
                        item.language
                      )
                    }
                    className="mb-2 flex w-full items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-3">
                      <Globe
                        size={18}
                        className="text-[#5141E9]"
                      />

                      {languageName(
                        item.language
                      )}
                    </span>

                    {selectedLanguage ===
                      item.language && (
                      <span className="rounded-lg bg-[#EFEEFF] px-3 py-1 text-xs text-[#5141E9]">
                        Selected
                      </span>
                    )}
                  </button>
                ))}
              </Card>

              {/* LEGAL WORKFLOW */}
              <Card className="p-4">
                <h3 className="mb-4 text-sm font-extrabold">
                  Legal Workflow
                </h3>

                {[
                  [
                    "Document Created",
                    formatDate(page.createdAt),
                    true,
                  ],
                  [
                    "Content Available",
                    `${sections.length} sections`,
                    sections.length > 0,
                  ],
                  [
                    "Publish Version",
                    page.status,
                    page.status === "published",
                  ],
                  [
                    "Page Visibility",
                    page.status === "published"
                      ? "Active"
                      : "Not published",
                    page.status === "published",
                  ],
                ].map(
                  (
                    [title, detail, done],
                    index
                  ) => (
                    <div
                      key={index}
                      className="mb-3 flex items-start gap-3"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          done
                            ? "bg-green-600 text-white"
                            : "border-2 border-[#5141E9]"
                        }`}
                      >
                        {done && (
                          <Check size={14} />
                        )}
                      </span>

                      <div>
                        <p className="text-sm font-semibold">
                          {title}
                        </p>

                        <p className="text-xs text-gray-500">
                          {textValue(detail)}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </Card>

              {/* PAGE INFO */}
              <Card className="flex items-center justify-between p-4">
                <div>
                  <h3 className="text-sm font-extrabold">
                    Page Information
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Update title and slug
                  </p>
                </div>

                <button data-manage
                  onClick={openInfo}
                  className="flex items-center gap-1 rounded-lg border px-3 py-2 text-xs"
                >
                  <Pencil size={15} />
                  Edit Info
                </button>
              </Card>

              {/* CONTACT INFORMATION */}
              <Card className="p-4">
                <h3 className="mb-3 text-sm font-extrabold">
                  Contact Information
                </h3>

                <p className="break-all text-xs text-[#65708F]">
                  {page.content?.contact?.email ||
                    "No contact email"}
                </p>

                <p className="mt-1 text-xs text-[#65708F]">
                  {page.content?.contact?.address ||
                    "No contact address"}
                </p>

                {page.content?.contact && (
                  <button data-manage
                    type="button"
                    onClick={() =>
                      handleDeleteSection({
                        id: "contact",
                        heading:
                          "Contact Information",
                      })
                    }
                    disabled={deleteLoading}
                    className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={16} />

                    {deleteLoading
                      ? "Deleting..."
                      : "Delete Contact"}
                  </button>
                )}
              </Card>

              {/* PUBLISH NOTE */}
              <Card className="p-4">
                <h3 className="mb-3 text-sm font-extrabold">
                  Publish Change Note
                </h3>

                <textarea
                  rows={3}
                  value={changeNote}
                  onChange={(e) =>
                    setChangeNote(e.target.value)
                  }
                  placeholder="Publishing terms and conditions"
                  className={inputClass}
                />
              </Card>

              {/* MOBILE PREVIEW */}
              <Card className="h-[208px] overflow-hidden px-5 pt-3">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
                  <Smartphone
                    size={18}
                    className="text-[#5141E9]"
                  />

                  Mobile Preview
                </h3>

                <div className="mx-auto w-[258px] rounded-t-[32px] border-[5px] border-b-0 border-black bg-white px-3 pt-4">
                  <p className="mb-4 text-center text-xs font-bold">
                    9:41
                  </p>

                  <p className="mb-3 truncate text-xs font-bold">
                    {textValue(page.title)}
                  </p>

                  {sections
                    .slice(0, 4)
                    .map((section, index) => (
                      <div
                        key={
                          section.id || index
                        }
                        className="mb-2 flex items-center justify-between rounded-lg bg-[#F8F8FF] px-2 py-2 text-[10px]"
                      >
                        <span className="truncate">
                          {index + 1}.{" "}
                          {textValue(
                            section.heading
                          )}
                        </span>

                        <ChevronRight
                          size={12}
                        />
                      </div>
                    ))}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}

      {/* ADD / EDIT MODAL */}
      {addFormOpen && (
        <TermsconditionsAddfrom
          editData={editData}
          onClose={() => {
            setAddFormOpen(false);
            setEditData(null);
          }}
          onSuccess={handleAddSuccess}
        />
      )}

      {/* PAGE INFO MODAL */}
      {infoOpen && (
        <Modal
          title="Update Page Information"
          onClose={() =>
            setInfoOpen(false)
          }
          width="max-w-[500px]"
        >
          <form
            onSubmit={saveInfo}
            className="space-y-4 p-5"
          >
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Title
              </label>

              <input
                required
                value={infoForm.title}
                onChange={(e) =>
                  setInfoForm({
                    ...infoForm,
                    title: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Slug
              </label>

              <input
                required
                value={infoForm.slug}
                onChange={(e) =>
                  setInfoForm({
                    ...infoForm,
                    slug: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <button
              disabled={mutationLoading}
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-[#5141E9] px-5 py-2.5 text-sm text-white disabled:opacity-50"
            >
              <Save size={16} />

              {mutationLoading
                ? "Saving..."
                : "Save Changes"}
            </button>
          </form>
        </Modal>
      )}

      {/* EDIT SECTIONS MODAL */}
      {sectionEditOpen && (
        <Modal
          title="Update Terms Sections"
          onClose={() =>
            setSectionEditOpen(false)
          }
          width="max-w-[750px]"
        >
          <form
            onSubmit={saveSections}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {sectionForm.map(
                (section, index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-xl border p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold">
                        Section {index + 1}
                      </h3>

                      <button
                        type="button"
                        onClick={() =>
                          setSectionForm(
                            (prev) =>
                              prev.filter(
                                (_, i) =>
                                  i !== index
                              )
                          )
                        }
                        className="text-red-600"
                      >
                        <Trash2
                          size={17}
                        />
                      </button>
                    </div>

                    {[
                      "id",
                      "heading",
                      "body",
                    ].map((field) => (
                      <div key={field}>
                        <label className="mb-1 block text-sm font-semibold capitalize">
                          {field}
                        </label>

                        {field === "body" ? (
                          <textarea
                            rows={4}
                            required
                            value={
                              section[field]
                            }
                            onChange={(e) =>
                              updateSectionField(
                                index,
                                field,
                                e.target.value
                              )
                            }
                            className={
                              inputClass
                            }
                          />
                        ) : (
                          <input
                            required
                            value={
                              section[field]
                            }
                            onChange={(e) =>
                              updateSectionField(
                                index,
                                field,
                                e.target.value
                              )
                            }
                            className={
                              inputClass
                            }
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )
              )}

              <button
                type="button"
                onClick={() =>
                  setSectionForm(
                    (prev) => [
                      ...prev,
                      {
                        id: "",
                        heading: "",
                        body: "",
                      },
                    ]
                  )
                }
                className="flex items-center gap-2 text-sm font-semibold text-[#5141E9]"
              >
                <Plus size={17} />
                Add Section
              </button>
            </div>

            <div className="flex justify-end gap-3 border-t p-4">
              <button data-manage
                type="button"
                onClick={() =>
                  setSectionEditOpen(false)
                }
                className="rounded-lg border px-5 py-2"
              >
                Cancel
              </button>

              <button
                disabled={
                  mutationLoading
                }
                type="submit"
                className="rounded-lg bg-[#5141E9] px-5 py-2 text-white disabled:opacity-50"
              >
                {mutationLoading
                  ? "Saving..."
                  : "Save Sections"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* PREVIEW MODAL */}
      {previewOpen && (
        <Modal
          title={
            previewMode === "public"
              ? "Public Terms & Conditions"
              : "Terms & Conditions Preview"
          }
          onClose={() =>
            setPreviewOpen(false)
          }
          width="max-w-[750px]"
        >
          <div className="overflow-y-auto p-6">
            {previewMode === "public" &&
            publicLoading ? (
              <p>
                Loading public document...
              </p>
            ) : previewMode === "public" &&
              publicError ? (
              <p className="text-red-600">
                {textValue(publicError)}
              </p>
            ) : !previewPage ? (
              <p className="text-gray-500">
                No published document available.
              </p>
            ) : (
              <>
                <h2 className="mb-3 text-2xl font-bold">
                  {textValue(
                    previewPage.title
                  )}
                </h2>

                <p className="mb-6 whitespace-pre-wrap text-sm leading-7">
                  {textValue(
                    previewPage.content?.intro
                  )}
                </p>

                {previewSections.map(
                  (section, index) => (
                    <div
                      key={
                        section.id ||
                        index
                      }
                      className="mb-6"
                    >
                      <h3 className="mb-2 text-lg font-bold">
                        {index + 1}.{" "}
                        {textValue(
                          section.heading
                        )}
                      </h3>

                      <p className="whitespace-pre-wrap text-sm leading-7">
                        {textValue(
                          section.body
                        )}
                      </p>
                    </div>
                  )
                )}

                {previewPage.content?.contact && (
                  <div className="border-t pt-4 text-sm">
                    <h3 className="mb-2 font-bold">
                      Contact Information
                    </h3>

                    <p>
                      {textValue(
                        previewPage.content.contact.email
                      )}
                    </p>

                    <p>
                      {textValue(
                        previewPage.content.contact.address
                      )}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex justify-end border-t p-4">
            <button
              onClick={() =>
                setPreviewOpen(false)
              }
              className="rounded-lg bg-[#5141E9] px-5 py-2 text-sm text-white"
            >
              Close Preview
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TermsConditions;