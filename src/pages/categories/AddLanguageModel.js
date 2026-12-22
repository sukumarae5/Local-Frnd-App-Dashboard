import React, { useEffect, useState } from "react";
import { X, Globe2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import {
  languageAddRequest,
  languageAddClear,
} from "../../Features/Languages/LanguageAction";

const INITIAL_FORM = {
  code: "",
  name: "",
  nativeName: "",
  type: "REGIONAL",
  isActive: true,
  isDefault: false,
  supportsVoiceCalls: true,
  supportsVideoCalls: true,
  supportsOnboarding: true,
  supportsInAppChat: true,
};

const AddLanguageModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();

  const {
    addLoading = false,
    addSuccess = false,
    addMessage = "",
    addError = null,
  } = useSelector((state) => state.language || {});

  const [formData, setFormData] =
    useState(INITIAL_FORM);

  const [validationError, setValidationError] =
    useState("");

  /* ================================================================ */
  /* Reset when modal opens                                           */
  /* ================================================================ */

  useEffect(() => {
    if (!isOpen) return;

    setFormData(INITIAL_FORM);
    setValidationError("");

    

    dispatch(languageAddClear());
  }, [isOpen, dispatch]);

  /* ================================================================ */
  /* Close after success                                              */
  /* ================================================================ */

  useEffect(() => {
    if (!addSuccess) return;

    const timer = setTimeout(() => {
      onClose();
      dispatch(languageAddClear());
    }, 1500);

    return () => clearTimeout(timer);
  }, [addSuccess, dispatch, onClose]);

  /* ================================================================ */
  /* Prevent background scroll                                        */
  /* ================================================================ */

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  /* ================================================================ */
  /* Handlers                                                         */
  /* ================================================================ */

  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? checked : value,
    }));

    if (validationError) {
      setValidationError("");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!formData.code.trim()) {
      setValidationError(
        "Language code is required"
      );
      return;
    }

    if (!formData.name.trim()) {
      setValidationError(
        "Language name is required"
      );
      return;
    }

    if (!formData.nativeName.trim()) {
      setValidationError(
        "Native name is required"
      );
      return;
    }

    const payload = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      nativeName: formData.nativeName.trim(),
      type: formData.type,
      isActive: formData.isActive,
      isDefault: formData.isDefault,
      supportsVoiceCalls:
        formData.supportsVoiceCalls,
      supportsVideoCalls:
        formData.supportsVideoCalls,
      supportsOnboarding:
        formData.supportsOnboarding,
      supportsInAppChat:
        formData.supportsInAppChat,
    };

    console.log(
      "Submitting Language:",
      payload
    );

    dispatch(languageAddRequest(payload));
  };

  const handleClose = () => {
    if (addLoading) return;

    dispatch(languageAddClear());
    setValidationError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              <Globe2 className="h-5 w-5 text-indigo-600" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Add New Language
              </h2>

              <p className="text-xs text-gray-400">
                Add a new supported language
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={addLoading}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6"
        >
          {/* Backend Success Message */}

          {addSuccess && addMessage && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              {addMessage}
            </div>
          )}

          {/* Backend Error Message */}

          {addError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {addError}
            </div>
          )}

          {/* Validation */}

          {validationError && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
              {validationError}
            </div>
          )}

          {/* Basic Information */}

          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-800">
              Language Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Code */}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Language Code
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="Example: En"
                  maxLength={10}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* Type */}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Language Type
                </label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="REGIONAL">
                    Regional
                  </option>

                  <option value="NATIONAL">
                    National
                  </option>

                  <option value="INTERNATIONAL">
                    International
                  </option>
                </select>
              </div>

              {/* Name */}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Language Name
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Example: English"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* Native */}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Native Name
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <input
                  type="text"
                  name="nativeName"
                  value={formData.nativeName}
                  onChange={handleChange}
                  placeholder="Example: English"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          </div>

          {/* Status */}

          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Status
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleField
                label="Active"
                description="Enable this language"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />

              <ToggleField
                label="Default Language"
                description="Use as default language"
                name="isDefault"
                checked={formData.isDefault}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Feature Support */}

          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Feature Support
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleField
                label="Voice Calls"
                description="Supports voice calling"
                name="supportsVoiceCalls"
                checked={
                  formData.supportsVoiceCalls
                }
                onChange={handleChange}
              />

              <ToggleField
                label="Video Calls"
                description="Supports video calling"
                name="supportsVideoCalls"
                checked={
                  formData.supportsVideoCalls
                }
                onChange={handleChange}
              />

              <ToggleField
                label="Onboarding"
                description="Available during onboarding"
                name="supportsOnboarding"
                checked={
                  formData.supportsOnboarding
                }
                onChange={handleChange}
              />

              <ToggleField
                label="In-App Chat"
                description="Supports in-app chat"
                name="supportsInAppChat"
                checked={
                  formData.supportsInAppChat
                }
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Buttons */}

          <div className="mt-7 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={handleClose}
              disabled={addLoading}
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                addLoading || addSuccess
              }
              className="flex min-w-[140px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {addLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                  Saving...
                </span>
              ) : addSuccess ? (
                "Saved"
              ) : (
                "Save Language"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ================================================================== */
/* Toggle                                                             */
/* ================================================================== */

const ToggleField = ({
  label,
  description,
  name,
  checked,
  onChange,
}) => {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-3.5">
      <div>
        <div className="text-sm font-semibold text-gray-700">
          {label}
        </div>

        <div className="mt-0.5 text-[11px] text-gray-400">
          {description}
        </div>
      </div>

      <div className="relative">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />

        <div className="h-6 w-11 rounded-full bg-gray-300 transition peer-checked:bg-indigo-600" />

        <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
      </div>
    </label>
  );
};

export default AddLanguageModal;