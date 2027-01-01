
import React, { useState } from "react";
import { X, Save, Plus, Trash2, FileText } from "lucide-react";

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const sectionKey = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const newSection = () => ({
  key: "",
  title: "",
  content: "",
});

const initialForm = () => ({
  title: "Privacy Policy",
  slug: "privacy-policy",
  language: "en",
  status: "draft",
  intro: "",
  sections: [newSection()],
  contact: {
    email: "",
    address: "",
  },
  effectiveAt: "",
  changeNote: "Initial privacy policy draft",
});

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500 disabled:opacity-60";

const PrivacypolicyAddfrom = ({
  onClose,
  onSave,
  saving = false,
  existingKeys = [],
}) => {
  const [form, setForm] = useState(initialForm);
  const [slugEdited, setSlugEdited] = useState(false);
  const [error, setError] = useState("");

  const changeField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "title" && !slugEdited
        ? { slug: slugify(value) }
        : {}),
    }));

    if (name === "slug") {
      setSlugEdited(true);
    }

    setError("");
  };

  const changeContact = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      contact: {
        ...previous.contact,
        [name]: value,
      },
    }));

    setError("");
  };

  const changeSection = (index, event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      sections: previous.sections.map((section, i) =>
        i === index
          ? { ...section, [name]: value }
          : section
      ),
    }));

    setError("");
  };

  const addSection = () => {
    setForm((previous) => ({
      ...previous,
      sections: [...previous.sections, newSection()],
    }));
  };

  const removeSection = (index) => {
    setForm((previous) => ({
      ...previous,
      sections: previous.sections.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (saving) return;

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      language: form.language,
      status: "draft",
      intro: form.intro.trim(),
      sections: form.sections.map((section) => ({
        key:
          section.key.trim() ||
          sectionKey(section.title),
        title: section.title.trim(),
        content: section.content.trim(),
      })),
      contact: {
        email: form.contact.email.trim(),
        address: form.contact.address.trim(),
      },
      effectiveAt: form.effectiveAt,
      changeNote:
        form.changeNote.trim() ||
        "Updated Privacy Policy",
    };

    if (
      !payload.title ||
      !payload.slug ||
      !payload.intro
    ) {
      setError(
        "Title, slug and introduction are required."
      );
      return;
    }

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
        payload.slug
      )
    ) {
      setError(
        "Slug must contain lowercase letters, numbers and hyphens."
      );
      return;
    }

    if (!payload.effectiveAt) {
      setError("Effective date is required.");
      return;
    }

    if (payload.sections.length === 0) {
      setError("Add at least one policy section.");
      return;
    }

    const keys = new Set(existingKeys);

    for (const section of payload.sections) {
      if (
        !section.key ||
        !section.title ||
        !section.content
      ) {
        setError(
          "Every section needs a key, title and content."
        );
        return;
      }

      if (
        !/^[a-z][a-z0-9_]*$/.test(section.key)
      ) {
        setError(
          "Section keys must use lowercase letters, numbers and underscores."
        );
        return;
      }

      if (keys.has(section.key)) {
        setError(
          `Section key already exists: ${section.key}`
        );
        return;
      }

      keys.add(section.key);
    }

    // Parent component saves through Redux Saga.
    onSave(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-xl">

        {/* HEADER */}

        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <FileText
              className="text-violet-600"
              size={22}
            />
            Add Privacy Policy
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">

            {/* TITLE */}

            <div>
              <label className="mb-1 block text-sm font-medium">
                Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={changeField}
                disabled={saving}
                required
                className={inputClass}
              />
            </div>

            {/* SLUG */}

            <div>
              <label className="mb-1 block text-sm font-medium">
                Slug *
              </label>

              <input
                name="slug"
                value={form.slug}
                onChange={changeField}
                disabled={saving}
                required
                placeholder="privacy-policy"
                className={inputClass}
              />

              <p className="mt-1 text-xs text-gray-500">
                Example: privacy-policy
              </p>
            </div>

            {/* LANGUAGE AND STATUS */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Language
                </label>

                <select
                  name="language"
                  value={form.language}
                  onChange={changeField}
                  disabled={saving}
                  className={inputClass}
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="te">Telugu</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  disabled
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* INTRODUCTION */}

            <div>
              <label className="mb-1 block text-sm font-medium">
                Introduction *
              </label>

              <textarea
                name="intro"
                value={form.intro}
                onChange={changeField}
                rows={4}
                required
                disabled={saving}
                placeholder="Enter Privacy Policy introduction"
                className={inputClass}
              />
            </div>

            {/* POLICY SECTIONS */}

            <div className="border-t pt-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold">
                  Policy Sections
                </h3>

                <button data-manage
                  type="button"
                  onClick={addSection}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm text-white disabled:opacity-50"
                >
                  <Plus size={16} />
                  Add Section
                </button>
              </div>

              <div className="space-y-4">
                {form.sections.map((section, index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-xl border bg-gray-50 p-4"
                  >
                    <div className="flex justify-between">
                      <h4 className="text-sm font-semibold">
                        Section {index + 1}
                      </h4>

                      <button data-manage
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          removeSection(index)
                        }
                        className="text-red-500"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm">
                        Section Key
                      </label>

                      <input
                        name="key"
                        value={section.key}
                        onChange={(event) =>
                          changeSection(index, event)
                        }
                        placeholder="information_we_collect"
                        disabled={saving}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm">
                        Section Title *
                      </label>

                      <input
                        name="title"
                        value={section.title}
                        onChange={(event) =>
                          changeSection(index, event)
                        }
                        placeholder="Information We Collect"
                        disabled={saving}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm">
                        Content *
                      </label>

                      <textarea
                        name="content"
                        value={section.content}
                        onChange={(event) =>
                          changeSection(index, event)
                        }
                        rows={4}
                        disabled={saving}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CONTACT INFORMATION */}

            <div className="border-t pt-4">
              <h3 className="mb-3 font-bold">
                Contact Information
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={form.contact.email}
                    onChange={changeContact}
                    disabled={saving}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm">
                    Address
                  </label>

                  <input
                    name="address"
                    value={form.contact.address}
                    onChange={changeContact}
                    disabled={saving}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* EFFECTIVE DATE */}

            <div>
              <label className="mb-1 block text-sm font-medium">
                Effective Date *
              </label>

              <input
                type="date"
                name="effectiveAt"
                value={form.effectiveAt}
                onChange={changeField}
                disabled={saving}
                required
                className={inputClass}
              />
            </div>

            {/* CHANGE NOTE */}

            <div>
              <label className="mb-1 block text-sm font-medium">
                Change Note
              </label>

              <textarea
                name="changeNote"
                value={form.changeNote}
                onChange={changeField}
                rows={2}
                disabled={saving}
                className={inputClass}
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}
          </div>

          {/* FOOTER */}

          <div className="flex justify-end gap-3 border-t p-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2 text-sm text-white disabled:opacity-50"
            >
              <Save size={16} />
              {saving
                ? "Saving..."
                : "Save Privacy Policy"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrivacypolicyAddfrom;
