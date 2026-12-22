
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Plus,
  Trash2,
  Save,
  FileText,
  Layers,
} from "lucide-react";

import { aboutusAddRequest } from "../../Features/Aboutus/AboutusAction";

let nextId = 0;

const createSubheading = () => ({
  id: ++nextId,
  heading: "",
  body: "",
});

const createSection = () => ({
  id: ++nextId,
  heading: "",
  body: "",
  subheadings: [],
});

const createForm = () => ({
  title: "",
  slug: "",
  language: "",
  changeNote: "",
  sections: [createSection()],
});

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";

const AboutusAddfrom = ({ onClose, onSaved }) => {
  const dispatch = useDispatch();

  const {
    addLoading,
    addSuccess,
    addResponse,
    addError,
  } = useSelector((state) => state.aboutus || {});

  const [formData, setFormData] = useState(createForm);
  const [submitted, setSubmitted] = useState(false);

  const savedPayload = useRef(null);
  const previousSuccess = useRef(addSuccess);

  // Update page information
  const updateField = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add main heading
  const addSection = () => {
    setFormData((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        createSection(),
      ],
    }));
  };

  // Update selected main heading
  const updateSection = (sectionId, name, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? { ...section, [name]: value }
          : section
      ),
    }));
  };

  // Remove selected main heading
  const removeSection = (sectionId) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.filter(
        (section) => section.id !== sectionId
      ),
    }));
  };

  // Add subheading inside selected main heading
  const addSubheading = (sectionId) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              subheadings: [
                ...section.subheadings,
                createSubheading(),
              ],
            }
          : section
      ),
    }));
  };

  // Update subheading without changing other headings
  const updateSubheading = (
    sectionId,
    subheadingId,
    name,
    value
  ) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              subheadings: section.subheadings.map(
                (subheading) =>
                  subheading.id === subheadingId
                    ? {
                        ...subheading,
                        [name]: value,
                      }
                    : subheading
              ),
            }
          : section
      ),
    }));
  };

  // Remove only selected subheading
  const removeSubheading = (
    sectionId,
    subheadingId
  ) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              subheadings: section.subheadings.filter(
                (item) => item.id !== subheadingId
              ),
            }
          : section
      ),
    }));
  };

  // Submit Redux API request
  const handleSubmit = (event) => {
    event.preventDefault();

    if (addLoading || submitted) return;

    const payload = {
      title: formData.title.trim(),
      slug: formData.slug.trim(),
      content: {
        sections: formData.sections.map((section) => ({
          heading: section.heading.trim(),
          body: section.body.trim(),
          subheadings: section.subheadings.map(
            (subheading) => ({
              heading: subheading.heading.trim(),
              body: subheading.body.trim(),
            })
          ),
        })),
      },
      changeNote: formData.changeNote.trim(),
    };

    if (formData.language.trim()) {
      payload.language = formData.language.trim();
    }

    savedPayload.current = payload;
    previousSuccess.current = addSuccess;

    setSubmitted(true);
    dispatch(aboutusAddRequest(payload));
  };

  // Handle successful API response
  useEffect(() => {
    if (!submitted || !addSuccess) {
      previousSuccess.current = addSuccess;
      return;
    }

    if (previousSuccess.current === addSuccess) {
      return;
    }

    const message =
      addResponse?.message ||
      addResponse?.data?.message ||
      "About Us saved successfully";

    window.alert(message);

    setSubmitted(false);
    onSaved?.(savedPayload.current);

    previousSuccess.current = addSuccess;
  }, [
    submitted,
    addSuccess,
    addResponse,
    onSaved,
  ]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-add-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h2
              id="about-add-title"
              className="text-lg font-semibold text-gray-900"
            >
              Add About Us
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Add headings and content inside each heading
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={addLoading}
            aria-label="Close"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form
          id="aboutus-add-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto p-6"
        >
          {/* PAGE INFORMATION */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <FileText
                size={18}
                className="text-indigo-600"
              />

              <h3 className="text-sm font-semibold text-gray-800">
                Page Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Page Title
                </label>

                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    updateField("title", e.target.value)
                  }
                  placeholder="Enter page title"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  URL Slug
                </label>

                <input
                  required
                  type="text"
                  value={formData.slug}
                  onChange={(e) =>
                    updateField("slug", e.target.value)
                  }
                  placeholder="about-us"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Language
                </label>

                <input
                  type="text"
                  value={formData.language}
                  onChange={(e) =>
                    updateField("language", e.target.value)
                  }
                  placeholder="Enter language"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Change Note
                </label>

                <input
                  type="text"
                  value={formData.changeNote}
                  onChange={(e) =>
                    updateField("changeNote", e.target.value)
                  }
                  placeholder="Enter change note"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* CONTENT DETAILS */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers
                  size={18}
                  className="text-indigo-600"
                />

                <h3 className="text-sm font-semibold text-gray-800">
                  Content Details
                </h3>
              </div>

              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
              >
                <Plus size={16} />
                Add Heading
              </button>
            </div>

            {/* MAIN HEADINGS */}
            <div className="space-y-4">
              {formData.sections.map(
                (section, index) => (
                  <div
                    key={section.id}
                    className="rounded-lg border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-700">
                        Heading {index + 1}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          removeSection(section.id)
                        }
                        disabled={
                          formData.sections.length === 1
                        }
                        aria-label={`Remove heading ${index + 1}`}
                        className="rounded p-1 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    {/* MAIN HEADING NAME */}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Heading Name
                      </label>

                      <input
                        required
                        type="text"
                        value={section.heading}
                        onChange={(e) =>
                          updateSection(
                            section.id,
                            "heading",
                            e.target.value
                          )
                        }
                        placeholder="Enter your heading"
                        className={inputClass}
                      />
                    </div>

                    {/* MAIN HEADING DESCRIPTION */}
                    <div className="mt-4">
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Heading Description
                      </label>

                      <textarea
                        rows={3}
                        value={section.body}
                        onChange={(e) =>
                          updateSection(
                            section.id,
                            "body",
                            e.target.value
                          )
                        }
                        placeholder="Enter heading description"
                        className={`${inputClass} resize-none`}
                      />
                    </div>

                    {/* SUBHEADINGS */}
                    <div className="mt-5 border-l-2 border-indigo-100 pl-4">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-gray-700">
                          Inside Heading ({section.subheadings.length})
                        </h4>

                        <button
                          type="button"
                          onClick={() =>
                            addSubheading(section.id)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          <Plus size={14} />
                          Add Subheading
                        </button>
                      </div>

                      <div className="space-y-3">
                        {section.subheadings.map(
                          (subheading, subIndex) => (
                            <div
                              key={subheading.id}
                              className="rounded-lg border border-gray-200 bg-white p-3"
                            >
                              <div className="mb-3 flex items-center justify-between">
                                <p className="text-xs font-semibold text-gray-600">
                                  Subheading {subIndex + 1}
                                </p>

                                <button
                                  type="button"
                                  onClick={() =>
                                    removeSubheading(
                                      section.id,
                                      subheading.id
                                    )
                                  }
                                  aria-label={`Remove subheading ${
                                    subIndex + 1
                                  }`}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>

                              <label className="mb-1.5 block text-xs font-medium text-gray-600">
                                Subheading Name
                              </label>

                              <input
                                required
                                type="text"
                                value={subheading.heading}
                                onChange={(e) =>
                                  updateSubheading(
                                    section.id,
                                    subheading.id,
                                    "heading",
                                    e.target.value
                                  )
                                }
                                placeholder="Enter subheading"
                                className={inputClass}
                              />

                              <label className="mb-1.5 mt-3 block text-xs font-medium text-gray-600">
                                Description
                              </label>

                              <textarea
                                required
                                rows={3}
                                value={subheading.body}
                                onChange={(e) =>
                                  updateSubheading(
                                    section.id,
                                    subheading.id,
                                    "body",
                                    e.target.value
                                  )
                                }
                                placeholder="Enter subheading description"
                                className={`${inputClass} resize-none`}
                              />
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          {/* ERROR */}
          {submitted && addError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {typeof addError === "string"
                ? addError
                : "Failed to save About Us data"}
            </div>
          )}
        </form>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 border-t border-gray-100 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={addLoading}
            className="rounded-lg border border-gray-200 px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="aboutus-add-form"
            disabled={addLoading || submitted}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save size={16} />
            {addLoading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AboutusAddfrom;
