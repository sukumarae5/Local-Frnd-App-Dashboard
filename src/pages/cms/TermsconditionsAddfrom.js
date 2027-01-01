import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Trash2, X, Save } from "lucide-react";

import {
  termsconditionsAddRequest,
  termsconditionsAddReset,
} from "../../features/TermsConditions/TermsconditionsActions";

const createInitialForm = (page) => ({
  language: page?.language || "en",
  title: page?.title || "Terms & Conditions",
  slug: page?.slug || "terms-and-conditions",
  content: {
    intro: page?.content?.intro || "",
    sections:
      page?.content?.sections?.length > 0
        ? page.content.sections.map((section) => ({
            id: section.id || "",
            heading: section.heading || "",
            body: section.body || "",
          }))
        : [{ id: "", heading: "", body: "" }],
    contact: {
      email: page?.content?.contact?.email || "",
      address: page?.content?.contact?.address || "",
    },
  },
  effectiveAt: (page?.effectiveAt || "2026-10-15").slice(0, 10),
  changeNote: "",
});

const TermsconditionsAddfrom = ({
  onClose,
  onSuccess,
  editData = null,
}) => {
  const dispatch = useDispatch();

  const { addLoading, addSuccess, addError, addResponse } =
    useSelector((state) => state.termsconditions);

  const [form, setForm] = useState(() =>
    createInitialForm(editData)
  );

  const inputClass =
    "w-full rounded-lg border border-[#DFE2F3] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#5141E9]";

  const labelClass =
    "mb-1.5 block text-sm font-semibold text-[#11142D]";

  useEffect(() => {
    dispatch(termsconditionsAddReset());

    return () => {
      dispatch(termsconditionsAddReset());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!addSuccess) return;

    const message =
      addResponse?.message ||
      addResponse?.data?.message ||
      "Terms & Conditions saved successfully";

    window.alert(message);
    dispatch(termsconditionsAddReset());
    onSuccess?.(form.language);
  }, [addSuccess, addResponse, dispatch, onSuccess, form.language]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const updateContent = (name, value) => {
    setForm((prev) => ({
      ...prev,
      content: { ...prev.content, [name]: value },
    }));
  };

  const updateContact = (name, value) => {
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        contact: {
          ...prev.content.contact,
          [name]: value,
        },
      },
    }));
  };

  const updateSection = (index, name, value) => {
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        sections: prev.content.sections.map((section, i) =>
          i === index ? { ...section, [name]: value } : section
        ),
      },
    }));
  };

  const addSection = () => {
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        sections: [
          ...prev.content.sections,
          { id: "", heading: "", body: "" },
        ],
      },
    }));
  };

  const removeSection = (index) => {
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        sections: prev.content.sections.filter(
          (_, i) => i !== index
        ),
      },
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const sections = form.content.sections.map((section) => ({
      id: section.id.trim(),
      heading: section.heading.trim(),
      body: section.body.trim(),
    }));

    if (
      !sections.length ||
      sections.some((section) =>
        !section.id || !section.heading || !section.body
      )
    ) {
      window.alert("Please complete at least one section.");
      return;
    }

    if (new Set(sections.map((s) => s.id)).size !== sections.length) {
      window.alert("Section IDs must be unique.");
      return;
    }

    const payload = {
      ...form,
      content: {
        ...form.content,
        sections,
      },
      effectiveAt: new Date(
        `${form.effectiveAt}T00:00:00.000Z`
      ).toISOString(),
    };

    dispatch(termsconditionsAddRequest(payload));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-[850px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-xl font-bold">
              {editData ? "Edit Terms & Conditions" : "Add Terms & Conditions"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Complete Terms & Conditions information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={addLoading}
          >
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            {addError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {addError}
              </div>
            )}

            <div>
              <h3 className="mb-4 border-b pb-2 font-bold">
                Basic Details
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Language</label>
                  <select
                    className={inputClass}
                    value={form.language}
                    disabled={Boolean(editData)}
                    onChange={(e) =>
                      updateField("language", e.target.value)
                    }
                  >
                    <option value="en">English</option>
                    <option value="te">Telugu</option>
                    <option value="hi">Hindi</option>
                    <option value="ta">Tamil</option>
                    <option value="kn">Kannada</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    className={inputClass}
                    value={form.title}
                    required
                    onChange={(e) =>
                      updateField("title", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Slug</label>
                  <input
                    className={inputClass}
                    value={form.slug}
                    required
                    onChange={(e) =>
                      updateField("slug", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Effective Date</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={form.effectiveAt}
                    required
                    onChange={(e) =>
                      updateField("effectiveAt", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div>
              <label className={labelClass}>Introduction</label>
              <textarea
                rows={3}
                className={inputClass}
                value={form.content.intro}
                required
                onChange={(e) =>
                  updateContent("intro", e.target.value)
                }
              />
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold">Sections</h3>

                <button data-manage
                  type="button"
                  onClick={addSection}
                  className="flex items-center gap-2 rounded-lg bg-[#5141E9] px-4 py-2 text-sm text-white"
                >
                  <Plus size={17} />
                  Add Section
                </button>
              </div>

              <div className="space-y-4">
                {form.content.sections.map((section, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-[#DFE2F3] bg-[#FAFAFF] p-4"
                  >
                    <div className="mb-4 flex justify-between">
                      <h4 className="font-bold">
                        Section {index + 1}
                      </h4>

                      <button data-manage
                        type="button"
                        onClick={() => removeSection(index)}
                        className="flex items-center gap-1 text-sm text-red-600"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className={labelClass}>Section ID</label>
                        <input
                          className={inputClass}
                          value={section.id}
                          required
                          onChange={(e) =>
                            updateSection(index, "id", e.target.value)
                          }
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Heading</label>
                        <input
                          className={inputClass}
                          value={section.heading}
                          required
                          onChange={(e) =>
                            updateSection(index, "heading", e.target.value)
                          }
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Body</label>
                        <textarea
                          rows={4}
                          className={inputClass}
                          value={section.body}
                          required
                          onChange={(e) =>
                            updateSection(index, "body", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-4 border-b pb-2 font-bold">
                Contact Information
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Email</label>
                  <input
                    type="email"
                    className={inputClass}
                    value={form.content.contact.email}
                    required
                    onChange={(e) =>
                      updateContact("email", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Address</label>
                  <input
                    className={inputClass}
                    value={form.content.contact.address}
                    required
                    onChange={(e) =>
                      updateContact("address", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div>
              <label className={labelClass}>Change Note</label>
              <textarea
                rows={3}
                className={inputClass}
                value={form.changeNote}
                required
                onChange={(e) =>
                  updateField("changeNote", e.target.value)
                }
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t p-4">
            <button
              type="button"
              disabled={addLoading}
              onClick={onClose}
              className="rounded-lg border px-5 py-2.5 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={addLoading}
              className="flex items-center gap-2 rounded-lg bg-[#5141E9] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              <Save size={17} />
              {addLoading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TermsconditionsAddfrom;