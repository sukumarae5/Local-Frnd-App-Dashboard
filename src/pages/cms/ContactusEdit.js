
import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  X,
  FileText,
  AlignLeft,
  Mail,
  Phone,
  MapPin,
  Share2,
  ListChecks,
  Settings,
  Search,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Save,
} from "lucide-react";

import {
  contactusEditRequest,
  contactusEditReset,
} from "../../Features/Contactus/ContactusAction";

// ========================================
// STYLES
// ========================================

const inputClass =
  "mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100";

const labelClass =
  "block text-xs font-semibold text-gray-600";

// ========================================
// REUSABLE INPUT
// ========================================

const Field = ({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  disabled = false,
  placeholder = "",
}) => (
  <label className={labelClass}>
    {label}

    <input
      type={type}
      required={required}
      disabled={disabled}
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputClass} ${
        disabled
          ? "cursor-not-allowed bg-gray-50"
          : ""
      }`}
    />
  </label>
);

// ========================================
// SECTION ACCORDION
// ========================================

const FormSection = ({
  title,
  description,
  icon: Icon,
  isOpen,
  onToggle,
  children,
}) => (
  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left hover:bg-gray-50"
    >
      <div className="flex items-center gap-3">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Icon size={18} />
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-800">
            {title}
          </h4>

          <p className="mt-0.5 text-xs text-gray-400">
            {description}
          </p>
        </div>

      </div>

      {isOpen ? (
        <ChevronUp
          size={18}
          className="shrink-0 text-gray-500"
        />
      ) : (
        <ChevronDown
          size={18}
          className="shrink-0 text-gray-500"
        />
      )}
    </button>

    {isOpen && (
      <div className="border-t border-gray-100 px-4 py-5">
        {children}
      </div>
    )}

  </div>
);

// ========================================
// EMPTY EDITABLE FORM
// ========================================

const emptyForm = {
  title: "",
  slug: "",
  language: "en",
  pageKey: "",
  status: "draft",
  changeNote: "",

  content: {
    heading: "",
    description: "",

    email: {
      support: "",
      business: "",
    },

    phone: {
      number: "",
      hours: "",
    },

    address: {
      line1: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
    },

    social: [],

    supportTopics: [],
  },

  seo: {},
  visibility: {},
};

// ========================================
// INITIALIZE WITH BACKEND DATA
// ========================================

const createEditForm = (record) => {
  const content = record?.content || {};

  return {
    title: record?.title ?? "",
    slug: record?.slug ?? "",
    language: record?.language ?? "en",
    pageKey: record?.pageKey ?? "contact_us",
    status: record?.status ?? "draft",
    changeNote: record?.changeNote ?? "",

    content: {
      ...content,

      heading: content.heading ?? "",
      description: content.description ?? "",

      email: {
        ...content.email,
        support: content.email?.support ?? "",
        business: content.email?.business ?? "",
      },

      phone: {
        ...content.phone,
        number: content.phone?.number ?? "",
        hours: content.phone?.hours ?? "",
      },

      address: {
        ...content.address,
        line1: content.address?.line1 ?? "",
        city: content.address?.city ?? "",
        state: content.address?.state ?? "",
        country: content.address?.country ?? "",
        pincode: content.address?.pincode ?? "",
      },

      social: Array.isArray(content.social)
        ? content.social.map((item) => ({ ...item }))
        : [],

      supportTopics: Array.isArray(
        content.supportTopics
      )
        ? [...content.supportTopics]
        : [],
    },

    seo: { ...(record?.seo || {}) },
    visibility: { ...(record?.visibility || {}) },
  };
};

// ========================================
// MAIN EDIT COMPONENT
// ========================================

const ContactusEdit = ({
  isOpen,
  record,
  onClose,
  onSaved,
}) => {
  const dispatch = useDispatch();

  const {
    editLoading,
    editSuccess,
    editResponse,
    editError,
  } = useSelector((state) => state.contactus);

  const [form, setForm] = useState(emptyForm);

  const [openSections, setOpenSections] = useState({
    general: true,
    content: true,
    email: false,
    phone: false,
    address: false,
    social: false,
    topics: false,
    publishing: false,
    seo: false,
  });

  const handledSuccess = useRef(false);

  // ======================================
  // LOAD SELECTED BACKEND RECORD
  // ======================================

  useEffect(() => {
    if (!isOpen || !record) return;

    dispatch(contactusEditReset());

    handledSuccess.current = false;

    setForm(createEditForm(record));

    setOpenSections({
      general: true,
      content: true,
      email: false,
      phone: false,
      address: false,
      social: false,
      topics: false,
      publishing: false,
      seo: false,
    });

  }, [isOpen, record, dispatch]);

  // ======================================
  // SUCCESS ALERT - BACKEND MESSAGE
  // ======================================

  useEffect(() => {
    if (!isOpen || !editSuccess) return;

    if (handledSuccess.current) return;

    handledSuccess.current = true;

    const message =
      editResponse?.message ??
      editResponse?.data?.message ??
      "Contact Us updated successfully";

    window.alert(
      typeof message === "string"
        ? message
        : JSON.stringify(message)
    );

    dispatch(contactusEditReset());

    // Called after user clicks OK.
    // Parent refreshes GET API.
    onSaved?.();

  }, [
    isOpen,
    editSuccess,
    editResponse,
    dispatch,
    onSaved,
  ]);

  // ======================================
  // ACCORDION TOGGLE
  // ======================================

  const toggleSection = (section) => {
    setOpenSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  };

  // ======================================
  // UPDATE ROOT FIELD
  // ======================================

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // ======================================
  // UPDATE CONTENT FIELD
  // ======================================

  const updateContent = (key, value) => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,
        [key]: value,
      },
    }));
  };

  // ======================================
  // UPDATE NESTED FIELD
  // ======================================

  const updateNested = (group, key, value) => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,

        [group]: {
          ...previous.content[group],
          [key]: value,
        },
      },
    }));
  };

  // ======================================
  // SOCIAL MEDIA HANDLERS
  // ======================================

  const addSocial = () => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,

        social: [
          ...previous.content.social,
          {
            platform: "",
            url: "",
          },
        ],
      },
    }));
  };

  const updateSocial = (index, key, value) => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,

        social: previous.content.social.map(
          (item, i) =>
            i === index
              ? {
                  ...item,
                  [key]: value,
                }
              : item
        ),
      },
    }));
  };

  const removeSocial = (index) => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,

        social: previous.content.social.filter(
          (_, i) => i !== index
        ),
      },
    }));
  };

  // ======================================
  // SUPPORT TOPICS HANDLERS
  // ======================================

  const addTopic = () => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,

        supportTopics: [
          ...previous.content.supportTopics,
          "",
        ],
      },
    }));
  };

  const updateTopic = (index, value) => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,

        supportTopics:
          previous.content.supportTopics.map(
            (topic, i) =>
              i === index ? value : topic
          ),
      },
    }));
  };

  const removeTopic = (index) => {
    setForm((previous) => ({
      ...previous,

      content: {
        ...previous.content,

        supportTopics:
          previous.content.supportTopics.filter(
            (_, i) => i !== index
          ),
      },
    }));
  };

  // ======================================
  // SAVE PATCH API
  // ======================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!record || editLoading) return;

    const sectionName =
      record.sectionName ??
      record.section_name ??
      record.pageKey;

    if (!sectionName) {
      window.alert(
        "Section name is missing in the backend record."
      );
      return;
    }

    // Do not send frontend-only or read-only fields:
    // id, backendId, publicId, createdAt,
    // updatedAt, version, createdById, etc.

    const payload = {
      sectionName,

      pageKey: form.pageKey,
      title: form.title.trim(),
      slug: form.slug.trim(),
      language: form.language,
      status: form.status,

      content: {
        ...form.content,

        social: form.content.social
          .filter(
            (item) =>
              item.platform.trim() &&
              item.url.trim()
          )
          .map((item) => ({
            ...item,
            platform: item.platform.trim(),
            url: item.url.trim(),
          })),

        supportTopics: form.content.supportTopics
          .map((topic) => topic.trim())
          .filter(Boolean),
      },

      seo: form.seo,
      visibility: form.visibility,

      changeNote: form.changeNote,
    };

    console.log(
      "Selected backend record:",
      record
    );

    console.log(
      "Selected sectionName:",
      sectionName
    );

    console.log(
      "Contact Us PATCH payload:",
      payload
    );

    dispatch(
      contactusEditRequest(payload)
    );
  };

  // ======================================
  // CLOSE
  // ======================================

  const handleClose = () => {
    if (editLoading) return;

    dispatch(contactusEditReset());

    onClose?.();
  };

  if (!isOpen || !record) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Edit Contact Us"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#F8F9FC] shadow-2xl"
      >
        {/* ==================================
            MODAL HEADER
        ================================== */}

        <div className="shrink-0 border-b border-gray-200 bg-white px-5 py-4 sm:px-6">

          <div className="flex items-start justify-between gap-4">

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Edit Contact Us
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Update your contact page section-wise
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={editLoading}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              aria-label="Close edit"
            >
              <X size={20} />
            </button>

          </div>

          {/* BACKEND PAGE DETAILS */}

          <div className="mt-4 flex flex-wrap items-center gap-2">

            <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600">
              {record.pageKey || "contact_us"}
            </span>

            <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
              Language: {record.language || "—"}
            </span>

            <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium capitalize text-amber-700">
              {record.status || "draft"}
            </span>

            <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-500">
              Version: {record.version ?? "—"}
            </span>

          </div>
        </div>

        {/* ==================================
            SCROLLABLE SECTIONS
        ================================== */}

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">

          {/* ================================
              SECTION 1 - GENERAL INFO
          ================================ */}

          <FormSection
            title="General Information"
            description="Title, slug, language and page identity"
            icon={FileText}
            isOpen={openSections.general}
            onToggle={() => toggleSection("general")}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <Field
                label="Page Title"
                required
                value={form.title}
                onChange={(value) =>
                  updateField("title", value)
                }
              />

              <Field
                label="Slug"
                required
                value={form.slug}
                onChange={(value) =>
                  updateField("slug", value)
                }
              />

              <Field
                label="Language"
                required
                value={form.language}
                onChange={(value) =>
                  updateField("language", value)
                }
              />

              <Field
                label="Page Key"
                value={form.pageKey}
                disabled
                onChange={() => {}}
              />

            </div>
          </FormSection>

          {/* ================================
              SECTION 2 - PAGE CONTENT
          ================================ */}

          <FormSection
            title="Page Content"
            description="Heading and description"
            icon={AlignLeft}
            isOpen={openSections.content}
            onToggle={() => toggleSection("content")}
          >
            <div className="space-y-4">

              <Field
                label="Heading"
                value={form.content.heading}
                onChange={(value) =>
                  updateContent("heading", value)
                }
              />

              <label className={labelClass}>
                Description

                <textarea
                  rows={4}
                  value={form.content.description}
                  onChange={(event) =>
                    updateContent(
                      "description",
                      event.target.value
                    )
                  }
                  className={`${inputClass} resize-none`}
                />
              </label>

            </div>
          </FormSection>

          {/* ================================
              SECTION 3 - EMAIL
          ================================ */}

          <FormSection
            title="Email Information"
            description="Customer support and business email"
            icon={Mail}
            isOpen={openSections.email}
            onToggle={() => toggleSection("email")}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <Field
                label="Support Email"
                type="email"
                value={form.content.email.support}
                onChange={(value) =>
                  updateNested(
                    "email",
                    "support",
                    value
                  )
                }
              />

              <Field
                label="Business Email"
                type="email"
                value={form.content.email.business}
                onChange={(value) =>
                  updateNested(
                    "email",
                    "business",
                    value
                  )
                }
              />

            </div>
          </FormSection>

          {/* ================================
              SECTION 4 - PHONE
          ================================ */}

          <FormSection
            title="Phone Information"
            description="Contact number and working hours"
            icon={Phone}
            isOpen={openSections.phone}
            onToggle={() => toggleSection("phone")}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <Field
                label="Phone Number"
                type="tel"
                value={form.content.phone.number}
                onChange={(value) =>
                  updateNested(
                    "phone",
                    "number",
                    value
                  )
                }
              />

              <Field
                label="Working Hours"
                value={form.content.phone.hours}
                onChange={(value) =>
                  updateNested(
                    "phone",
                    "hours",
                    value
                  )
                }
              />

            </div>
          </FormSection>

          {/* ================================
              SECTION 5 - ADDRESS
          ================================ */}

          <FormSection
            title="Office Address"
            description="Office location and address information"
            icon={MapPin}
            isOpen={openSections.address}
            onToggle={() => toggleSection("address")}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <Field
                  label="Address Line"
                  value={form.content.address.line1}
                  onChange={(value) =>
                    updateNested(
                      "address",
                      "line1",
                      value
                    )
                  }
                />
              </div>

              <Field
                label="City"
                value={form.content.address.city}
                onChange={(value) =>
                  updateNested(
                    "address",
                    "city",
                    value
                  )
                }
              />

              <Field
                label="State"
                value={form.content.address.state}
                onChange={(value) =>
                  updateNested(
                    "address",
                    "state",
                    value
                  )
                }
              />

              <Field
                label="Country"
                value={form.content.address.country}
                onChange={(value) =>
                  updateNested(
                    "address",
                    "country",
                    value
                  )
                }
              />

              <Field
                label="Pincode"
                value={form.content.address.pincode}
                onChange={(value) =>
                  updateNested(
                    "address",
                    "pincode",
                    value
                  )
                }
              />

            </div>
          </FormSection>

          {/* ================================
              SECTION 6 - SOCIAL LINKS
          ================================ */}

          <FormSection
            title="Social Media Links"
            description="Instagram, Facebook, X and other platforms"
            icon={Share2}
            isOpen={openSections.social}
            onToggle={() => toggleSection("social")}
          >
            <div className="space-y-3">

              {form.content.social.map(
                (social, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-gray-200 bg-gray-50 p-3"
                  >
                    <div className="flex items-start gap-3">

                      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">

                        <Field
                          label="Platform"
                          value={social.platform}
                          placeholder="instagram"
                          onChange={(value) =>
                            updateSocial(
                              index,
                              "platform",
                              value
                            )
                          }
                        />

                        <div className="sm:col-span-2">
                          <Field
                            label="URL"
                            type="url"
                            value={social.url}
                            placeholder="https://example.com"
                            onChange={(value) =>
                              updateSocial(
                                index,
                                "url",
                                value
                              )
                            }
                          />
                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeSocial(index)
                        }
                        aria-label="Remove social link"
                        className="mt-5 rounded-lg bg-red-50 p-2 text-red-500 hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </div>
                )
              )}

              {form.content.social.length === 0 && (
                <p className="text-xs text-gray-400">
                  No social links added.
                </p>
              )}

              <button
                type="button"
                onClick={addSocial}
                className="flex items-center gap-2 rounded-lg border border-dashed border-indigo-300 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
              >
                <Plus size={15} />
                Add Social Link
              </button>

            </div>
          </FormSection>

          {/* ================================
              SECTION 7 - SUPPORT TOPICS
          ================================ */}

          <FormSection
            title="Support Topics"
            description="Manage customer support categories"
            icon={ListChecks}
            isOpen={openSections.topics}
            onToggle={() => toggleSection("topics")}
          >
            <div className="space-y-3">

              {form.content.supportTopics.map(
                (topic, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3"
                  >

                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-600">
                      {index + 1}
                    </span>

                    <input
                      type="text"
                      value={topic}
                      onChange={(event) =>
                        updateTopic(
                          index,
                          event.target.value
                        )
                      }
                      className={`${inputClass} mt-0 flex-1`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeTopic(index)
                      }
                      aria-label="Remove support topic"
                      className="rounded-lg bg-red-50 p-2 text-red-500 hover:bg-red-100"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>
                )
              )}

              <button
                type="button"
                onClick={addTopic}
                className="flex items-center gap-2 rounded-lg border border-dashed border-indigo-300 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
              >
                <Plus size={15} />
                Add Support Topic
              </button>

            </div>
          </FormSection>

          {/* ================================
              SECTION 8 - PUBLISHING
          ================================ */}

          <FormSection
            title="Publishing Settings"
            description="Page status and change notes"
            icon={Settings}
            isOpen={openSections.publishing}
            onToggle={() => toggleSection("publishing")}
          >
            <div className="space-y-4">

              <label className={labelClass}>
                Page Status

                <select
                  value={form.status}
                  onChange={(event) =>
                    updateField(
                      "status",
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="draft">
                    Draft
                  </option>

                  <option value="published">
                    Published
                  </option>

                  <option value="archived">
                    Archived
                  </option>
                </select>
              </label>

              <label className={labelClass}>
                Change Note

                <textarea
                  rows={3}
                  value={form.changeNote}
                  onChange={(event) =>
                    updateField(
                      "changeNote",
                      event.target.value
                    )
                  }
                  placeholder="Describe the changes..."
                  className={`${inputClass} resize-none`}
                />
              </label>

              <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
                <p>
                  <strong>Record ID:</strong>{" "}
                  {record.backendId ??
                    record.id ??
                    "—"}
                </p>

                <p className="mt-1">
                  <strong>Public ID:</strong>{" "}
                  {record.publicId || "—"}
                </p>

                <p className="mt-1">
                  <strong>Version:</strong>{" "}
                  {record.version ?? "—"}
                </p>

                <p className="mt-1">
                  <strong>Last Updated:</strong>{" "}
                  {record.updatedAt
                    ? new Date(
                        record.updatedAt
                      ).toLocaleString()
                    : "—"}
                </p>
              </div>

            </div>
          </FormSection>

          {/* ================================
              SECTION 9 - SEO
          ================================ */}

          <FormSection
            title="SEO Information"
            description="Search engine page metadata"
            icon={Search}
            isOpen={openSections.seo}
            onToggle={() => toggleSection("seo")}
          >
            <div className="space-y-4">

              <Field
                label="SEO Title"
                value={form.seo.title ?? ""}
                onChange={(value) =>
                  setForm((previous) => ({
                    ...previous,

                    seo: {
                      ...previous.seo,
                      title: value,
                    },
                  }))
                }
              />

              <label className={labelClass}>
                Meta Description

                <textarea
                  rows={3}
                  value={
                    form.seo.description ?? ""
                  }
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,

                      seo: {
                        ...previous.seo,
                        description:
                          event.target.value,
                      },
                    }))
                  }
                  className={`${inputClass} resize-none`}
                />
              </label>

            </div>
          </FormSection>

          {/* ==================================
              BACKEND ERROR
          ================================== */}

          {editError && (
            <div
              role="alert"
              className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {editError}
            </div>
          )}

        </div>

        {/* ==================================
            FIXED FOOTER
        ================================== */}

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-5 py-4 sm:px-6">

          <button
            type="button"
            onClick={handleClose}
            disabled={editLoading}
            className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={editLoading}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={16} />

            {editLoading
              ? "Saving Changes..."
              : "Save Changes"}
          </button>

        </div>

      </form>
    </div>
  );
};

export default ContactusEdit;
