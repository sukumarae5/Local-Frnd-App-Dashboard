
import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Trash2, X } from "lucide-react";

import {
  contactusAddRequest,
  contactusAddReset,
} from "../../Features/Contactus/ContactusAction";

// ========================================
// INITIAL FORM
// ========================================

const initialForm = () => ({
  language: "en",
  title: "Contact Us",
  slug: "contact-us",

  content: {
    heading: "Contact Us",
    description:
      "Questions, feedback or need help? Reach out and our team will get back to you.",

    email: {
      support: "support@lokalfrnd.com",
      business: "business@lokalfrnd.com",
    },

    phone: {
      number: "+91 90000 00000",
      hours: "Mon - Sat, 10:00 AM - 7:00 PM IST",
    },

    address: {
      line1: "LokalFrnd",
      city: "Hyderabad",
      state: "Telangana",
      country: "India",
      pincode: "500001",
    },

    social: [
      {
        platform: "instagram",
        url: "https://instagram.com/lokalfrnd",
      },
      {
        platform: "facebook",
        url: "https://facebook.com/lokalfrnd",
      },
      {
        platform: "x",
        url: "https://x.com/lokalfrnd",
      },
    ],

    supportTopics: [
      "Account & Login",
      "Coins & Payments",
      "Calls",
      "RJ & Payouts",
      "Report a Problem",
    ],
  },

  changeNote: "Initial contact us draft",
});

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100";

// ========================================
// SHARED FORM COMPONENTS
// ========================================

const Field = ({
  label,
  value,
  onChange,
  required = false,
  type = "text",
}) => (
  <label className="block text-xs font-medium text-gray-600">
    {label}

    <input
      type={type}
      required={required}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
      className={inputClass}
    />
  </label>
);

const Section = ({ title, children }) => (
  <section className="rounded-xl border border-gray-200 p-4">
    <h3 className="mb-3 text-sm font-semibold text-gray-800">
      {title}
    </h3>

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {children}
    </div>
  </section>
);

// ========================================
// CONTACT US ADD FORM
// ========================================

const ContactusAddfrom = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const dispatch = useDispatch();

  const {
    addLoading,
    addSuccess,
    addResponse,
    addPayload,
    addError,
  } = useSelector((state) => state.contactus);

  const [form, setForm] = useState(initialForm);

  const handledSuccessRef = useRef(false);

  // ======================================
  // UPDATE FORM FIELDS
  // ======================================

  const updateTop = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const updateContent = (key, value) => {
    setForm((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        [key]: value,
      },
    }));
  };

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
  // SOCIAL LINKS
  // ======================================

  const updateSocial = (index, key, value) => {
    setForm((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        social: previous.content.social.map(
          (item, currentIndex) =>
            currentIndex === index
              ? { ...item, [key]: value }
              : item
        ),
      },
    }));
  };

  const addSocial = () => {
    setForm((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        social: [
          ...previous.content.social,
          { platform: "", url: "" },
        ],
      },
    }));
  };

  const removeSocial = (index) => {
    setForm((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        social: previous.content.social.filter(
          (_, currentIndex) => currentIndex !== index
        ),
      },
    }));
  };

  // ======================================
  // SUPPORT TOPICS
  // ======================================

  const updateTopic = (index, value) => {
    setForm((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        supportTopics:
          previous.content.supportTopics.map(
            (topic, currentIndex) =>
              currentIndex === index ? value : topic
          ),
      },
    }));
  };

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

  const removeTopic = (index) => {
    setForm((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        supportTopics:
          previous.content.supportTopics.filter(
            (_, currentIndex) => currentIndex !== index
          ),
      },
    }));
  };

  // ======================================
  // RESET ADD STATE ON OPEN
  // ======================================

  useEffect(() => {
    if (!isOpen) return;

    handledSuccessRef.current = false;
    dispatch(contactusAddReset());
  }, [isOpen, dispatch]);

  // ======================================
  // HANDLE BACKEND SUCCESS
  // ======================================

  useEffect(() => {
    if (!isOpen || !addSuccess) return;
    if (handledSuccessRef.current) return;

    handledSuccessRef.current = true;

    const responseBody =
      addResponse?.data?.data ??
      addResponse?.data ??
      addResponse?.result ??
      addResponse?.page ??
      addResponse;

    const responseRecord =
      responseBody &&
      typeof responseBody === "object" &&
      !Array.isArray(responseBody) &&
      (
        responseBody.id != null ||
        responseBody._id != null ||
        responseBody.slug != null ||
        responseBody.content != null
      )
        ? responseBody
        : null;

    const savedData = {
      ...(addPayload || {}),
      ...(responseRecord || {}),
      content:
        responseRecord?.content ||
        addPayload?.content ||
        {},
    };

    const message =
      addResponse?.message ??
      addResponse?.detail ??
      addResponse?.data?.message ??
      "Contact Us saved successfully.";

    window.alert(
      typeof message === "string"
        ? message
        : "Contact Us saved successfully."
    );

    // IMPORTANT:
    // Pass the successful save back to ContactUs.jsx
    // so the new row is shown immediately.
    if (typeof onSaved === "function") {
      onSaved(savedData);
    }

    dispatch(contactusAddReset());
    setForm(initialForm());
  }, [
    isOpen,
    addSuccess,
    addResponse,
    addPayload,
    dispatch,
    onSaved,
  ]);

  // ======================================
  // SUBMIT TO REDUX SAGA
  // ======================================

  const handleSubmit = (event) => {
    event.preventDefault();
    if (addLoading) return;

    handledSuccessRef.current = false;

    const payload = {
      language: form.language.trim(),
      title: form.title.trim(),
      slug: form.slug.trim(),

      content: {
        heading: form.content.heading.trim(),
        description:
          form.content.description.trim(),

        email: {
          support: form.content.email.support.trim(),
          business: form.content.email.business.trim(),
        },

        phone: {
          number: form.content.phone.number.trim(),
          hours: form.content.phone.hours.trim(),
        },

        address: {
          line1: form.content.address.line1.trim(),
          city: form.content.address.city.trim(),
          state: form.content.address.state.trim(),
          country: form.content.address.country.trim(),
          pincode: form.content.address.pincode.trim(),
        },

        social: form.content.social
          .map((item) => ({
            platform: item.platform.trim(),
            url: item.url.trim(),
          }))
          .filter(
            (item) => item.platform && item.url
          ),

        supportTopics:
          form.content.supportTopics
            .map((topic) => topic.trim())
            .filter(Boolean),
      },

      changeNote: form.changeNote.trim(),
    };

    dispatch(contactusAddRequest(payload));
  };

  // ======================================
  // CLOSE FORM
  // ======================================

  const handleClose = () => {
    if (addLoading) return;

    handledSuccessRef.current = false;
    dispatch(contactusAddReset());
    setForm(initialForm());

    if (typeof onClose === "function") {
      onClose();
    }
  };

  if (!isOpen) return null;

  // ======================================
  // ORIGINAL MODAL LAYOUT
  // ======================================

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add Contact Us"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}

        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Add Contact Us
            </h2>

            <p className="text-xs text-gray-500">
              Contact Us CMS page details
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={addLoading}
            aria-label="Close"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-4 overflow-y-auto p-5">

            {/* PAGE INFORMATION */}

            <Section title="Page Information">
              <Field
                label="Language"
                value={form.language}
                onChange={(value) =>
                  updateTop("language", value)
                }
                required
              />

              <Field
                label="Title"
                value={form.title}
                onChange={(value) =>
                  updateTop("title", value)
                }
                required
              />

              <Field
                label="Slug"
                value={form.slug}
                onChange={(value) =>
                  updateTop("slug", value)
                }
                required
              />

              <Field
                label="Heading"
                value={form.content.heading}
                onChange={(value) =>
                  updateContent("heading", value)
                }
                required
              />

              <label className="block text-xs font-medium text-gray-600 sm:col-span-2">
                Description

                <textarea
                  required
                  rows={3}
                  value={form.content.description}
                  onChange={(event) =>
                    updateContent(
                      "description",
                      event.target.value
                    )
                  }
                  className={inputClass}
                />
              </label>
            </Section>

            {/* EMAIL */}

            <Section title="Email Addresses">
              <Field
                label="Support Email"
                type="email"
                value={form.content.email.support}
                onChange={(value) =>
                  updateNested("email", "support", value)
                }
                required
              />

              <Field
                label="Business Email"
                type="email"
                value={form.content.email.business}
                onChange={(value) =>
                  updateNested("email", "business", value)
                }
                required
              />
            </Section>

            {/* PHONE */}

            <Section title="Phone">
              <Field
                label="Phone Number"
                value={form.content.phone.number}
                onChange={(value) =>
                  updateNested("phone", "number", value)
                }
                required
              />

              <Field
                label="Working Hours"
                value={form.content.phone.hours}
                onChange={(value) =>
                  updateNested("phone", "hours", value)
                }
                required
              />
            </Section>

            {/* ADDRESS */}

            <Section title="Address">
              {[
                "line1",
                "city",
                "state",
                "country",
                "pincode",
              ].map((key) => (
                <Field
                  key={key}
                  label={
                    key === "line1"
                      ? "Address Line"
                      : key.charAt(0).toUpperCase() +
                        key.slice(1)
                  }
                  value={form.content.address[key]}
                  onChange={(value) =>
                    updateNested("address", key, value)
                  }
                  required
                />
              ))}
            </Section>

            {/* SOCIAL LINKS */}

            <Section title="Social Links">
              <div className="space-y-3 sm:col-span-2">
                {form.content.social.map(
                  (social, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-[1fr_2fr_auto] items-end gap-2"
                    >
                      <Field
                        label="Platform"
                        value={social.platform}
                        onChange={(value) =>
                          updateSocial(
                            index,
                            "platform",
                            value
                          )
                        }
                      />

                      <Field
                        label="URL"
                        type="url"
                        value={social.url}
                        onChange={(value) =>
                          updateSocial(
                            index,
                            "url",
                            value
                          )
                        }
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeSocial(index)
                        }
                        aria-label="Remove social link"
                        className="mb-1 rounded-lg p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  )
                )}

                <button
                  type="button"
                  onClick={addSocial}
                  className="flex items-center gap-1 text-xs font-medium text-indigo-600"
                >
                  <Plus size={15} />
                  Add Social Link
                </button>
              </div>
            </Section>

            {/* SUPPORT TOPICS */}

            <Section title="Support Topics">
              <div className="space-y-2 sm:col-span-2">
                {form.content.supportTopics.map(
                  (topic, index) => (
                    <div
                      key={index}
                      className="flex items-end gap-2"
                    >
                      <div className="flex-1">
                        <Field
                          label={`Topic ${index + 1}`}
                          value={topic}
                          onChange={(value) =>
                            updateTopic(index, value)
                          }
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeTopic(index)
                        }
                        aria-label="Remove topic"
                        className="mb-1 rounded-lg p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  )
                )}

                <button
                  type="button"
                  onClick={addTopic}
                  className="flex items-center gap-1 text-xs font-medium text-indigo-600"
                >
                  <Plus size={15} />
                  Add Topic
                </button>
              </div>
            </Section>

            {/* CHANGE NOTE */}

            <Section title="Change Note">
              <label className="block text-xs font-medium text-gray-600 sm:col-span-2">
                Note

                <textarea
                  rows={2}
                  value={form.changeNote}
                  onChange={(event) =>
                    updateTop(
                      "changeNote",
                      event.target.value
                    )
                  }
                  className={inputClass}
                />
              </label>
            </Section>

            {/* BACKEND ERROR */}

            {addError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
              >
                {typeof addError === "string"
                  ? addError
                  : "Failed to save Contact Us"}
              </p>
            )}
          </div>

          {/* FOOTER */}

          <div className="flex justify-end gap-3 border-t bg-white px-5 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={addLoading}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={addLoading}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {addLoading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default ContactusAddfrom;
