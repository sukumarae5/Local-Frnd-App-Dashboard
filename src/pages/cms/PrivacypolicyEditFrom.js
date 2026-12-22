
import React, { useEffect, useState } from "react";
import { X, Save } from "lucide-react";

const initialForm = {
  title: "",
  slug: "",
  language: "en",
  status: "draft",
  effectiveAt: "",
  content: "{}",
  seo: "{}",
  visibility: "{}",
  changeNote: "",
};

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
};

const formatJson = (value) => {
  if (typeof value === "string") {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }

  return JSON.stringify(value ?? {}, null, 2);
};

const unwrapPage = (value) => {
  let data = value;

  for (let i = 0; i < 4; i++) {
    if (
      data &&
      typeof data === "object" &&
      data.data !== undefined
    ) {
      data = data.data;
    } else {
      break;
    }
  }

  return data?.page ?? data?.policy ?? data;
};

const PrivacypolicyEditFrom = ({
  section,
  page,
  onClose,
  onSave,
  saving = false,
}) => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  // =====================================
  // LOAD EXISTING API DATA
  // =====================================

  useEffect(() => {
    const existingPage = unwrapPage(page || section);

    if (!existingPage) return;

    setForm({
      title: existingPage.title || "",
      slug: existingPage.slug || "privacy-policy",
      language: existingPage.language || "en",
      status: existingPage.status || "draft",
      effectiveAt: formatDate(
        existingPage.effectiveAt
      ),
      content: formatJson(existingPage.content),
      seo: formatJson(existingPage.seo),
      visibility: formatJson(
        existingPage.visibility
      ),
      changeNote: "",
    });

    setError("");
  }, [page, section]);

  // =====================================
  // HANDLE INPUT CHANGE
  // =====================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // =====================================
  // HANDLE UPDATE
  // =====================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (saving) return;

    const title = form.title.trim();
    const slug = form.slug.trim();

    if (!title || !slug) {
      setError("Title and slug are required.");
      return;
    }

    let content;
    let seo;
    let visibility;

    try {
      content = JSON.parse(form.content);
      seo = JSON.parse(form.seo);
      visibility = JSON.parse(form.visibility);
    } catch {
      setError(
        "Content, SEO and Visibility must contain valid JSON."
      );
      return;
    }

    if (
      !content ||
      typeof content !== "object" ||
      Array.isArray(content)
    ) {
      setError("Content must be a JSON object.");
      return;
    }

    if (
      !seo ||
      typeof seo !== "object" ||
      Array.isArray(seo)
    ) {
      setError("SEO must be a JSON object.");
      return;
    }

    if (
      !visibility ||
      typeof visibility !== "object" ||
      Array.isArray(visibility)
    ) {
      setError("Visibility must be a JSON object.");
      return;
    }

    const payload = {
      title,
      slug,
      language: form.language,
      status: form.status,
      effectiveAt: form.effectiveAt || null,
      content,
      seo,
      visibility,
      changeNote:
        form.changeNote.trim() ||
        "Updated Privacy Policy",
    };

    console.log(
      "Privacy Policy Edit Payload:",
      payload
    );

    onSave(payload);
  };

  // =====================================
  // JSX
  // =====================================

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

        {/* HEADER */}

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Edit Privacy Policy
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-gray-500 hover:text-gray-800 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* TITLE */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Page Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              disabled={saving}
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-violet-500"
            />
          </div>

          {/* SLUG */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Slug
            </label>

            <input
              type="text"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              disabled={saving}
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-violet-500"
            />
          </div>

          {/* LANGUAGE */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Language
            </label>

            <select
              name="language"
              value={form.language}
              onChange={handleChange}
              disabled={saving}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-violet-500"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          {/* STATUS */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Status
            </label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              disabled={saving}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-violet-500"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* EFFECTIVE DATE */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Effective Date
            </label>

            <input
              type="date"
              name="effectiveAt"
              value={form.effectiveAt}
              onChange={handleChange}
              disabled={saving}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-violet-500"
            />
          </div>

          {/* CONTENT */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Page Content (JSON)
            </label>

            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              disabled={saving}
              rows={7}
              spellCheck={false}
              className="w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none focus:border-violet-500"
            />

            <p className="mt-1 text-xs text-gray-500">
              Edit the content object returned by your API.
            </p>
          </div>

          {/* SEO */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              SEO (JSON)
            </label>

            <textarea
              name="seo"
              value={form.seo}
              onChange={handleChange}
              disabled={saving}
              rows={3}
              spellCheck={false}
              className="w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none focus:border-violet-500"
            />
          </div>

          {/* VISIBILITY */}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Visibility (JSON)
            </label>

            <textarea
              name="visibility"
              value={form.visibility}
              onChange={handleChange}
              disabled={saving}
              rows={3}
              spellCheck={false}
              className="w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none focus:border-violet-500"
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
              onChange={handleChange}
              disabled={saving}
              rows={2}
              placeholder="Describe what changed..."
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-violet-500"
            />
          </div>

          {/* ERROR */}

          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}

          {/* FOOTER */}

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border px-4 py-2 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-white hover:bg-violet-700 disabled:opacity-50"
            >
              <Save size={16} />
              {saving
                ? "Updating..."
                : "Update Privacy Policy"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrivacypolicyEditFrom;
