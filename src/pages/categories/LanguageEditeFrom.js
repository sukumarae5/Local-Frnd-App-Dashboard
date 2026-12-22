import {
  useEffect,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  X,
  Globe2,
  ChevronDown,
} from "lucide-react";

import {
  languageEditRequest,
  languageEditClear,
  languageFetchRequest,
} from "../../Features/Languages/LanguageAction";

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
      <div className="pr-3">
        <div className="text-sm font-semibold text-gray-700">
          {label}
        </div>

        <div className="mt-0.5 text-[11px] text-gray-400">
          {description}
        </div>
      </div>

      <div className="relative shrink-0">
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

/* ================================================================== */
/* Edit Form                                                          */
/* ================================================================== */

const LanguageEditeFrom = ({
  isOpen,
  language,
  onClose,
}) => {
  const dispatch =
    useDispatch();

  const {
    editLoading = false,
    editSuccess = false,
    editMessage = "",
    editError = null,
  } = useSelector(
    (state) =>
      state.language || {}
  );

  const [formData, setFormData] =
    useState({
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
    });

  const [
    validationError,
    setValidationError,
  ] = useState("");

  /* ================================================================ */
  /* Fill selected language data                                      */
  /* ================================================================ */

  useEffect(() => {
    if (
      !isOpen ||
      !language
    ) {
      return;
    }

    dispatch(
      languageEditClear()
    );

    setValidationError("");

    const rawCode =
      language.language_code ??
      language.languageCode ??
      language.iso_code ??
      language.isoCode ??
      language.iso ??
      language.code ??
      "";

    /*
      Your table displays code like:

      (EN)

      Remove brackets when necessary.
    */

    const cleanedCode =
      String(rawCode)
        .replace(/[()]/g, "")
        .trim();

    const languageName =
      language.language_name ??
      language.languageName ??
      language.name ??
      language.language ??
      "";

    const nativeName =
      language.native_name ??
      language.nativeName ??
      language.native_language ??
      language.native ??
      languageName;

    const isActive =
      language.isActive ??
      language.is_active ??
      String(
        language.status
      ).toLowerCase() ===
        "active";

    const isDefault =
      language.isDefault ??
      language.is_default ??
      false;

    setFormData({
      code: cleanedCode,

      name: languageName,

      nativeName,

      type:
        language.type ??
        language.languageType ??
        language.language_type ??
        "REGIONAL",

      isActive:
        Boolean(isActive),

      isDefault:
        Boolean(isDefault),

      supportsVoiceCalls:
        language.supportsVoiceCalls ??
        language.supports_voice_calls ??
        true,

      supportsVideoCalls:
        language.supportsVideoCalls ??
        language.supports_video_calls ??
        true,

      supportsOnboarding:
        language.supportsOnboarding ??
        language.supports_onboarding ??
        true,

      supportsInAppChat:
        language.supportsInAppChat ??
        language.supports_in_app_chat ??
        true,
    });
  }, [
    isOpen,
    language,
    dispatch,
  ]);

  /* ================================================================ */
  /* Backend success -> Alert -> OK -> Refetch                         */
  /* ================================================================ */

  useEffect(() => {
    if (!editSuccess) {
      return;
    }

    const message =
      editMessage ||
      "Language updated successfully";

    /*
      This message is coming
      from your backend response.
    */

    window.alert(message);

    /*
      alert() blocks execution until
      user clicks OK.

      So these lines run only AFTER OK.
    */

    dispatch(
      languageFetchRequest()
    );

    dispatch(
      languageEditClear()
    );

    onClose();
  }, [
    editSuccess,
    editMessage,
    dispatch,
    onClose,
  ]);

  /* ================================================================ */
  /* Scroll lock                                                      */
  /* ================================================================ */

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const oldOverflow =
      document.body.style
        .overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        oldOverflow;
    };
  }, [isOpen]);

  if (
    !isOpen ||
    !language
  ) {
    return null;
  }

  /* ================================================================ */
  /* Input Change                                                     */
  /* ================================================================ */

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData(
      (previous) => ({
        ...previous,

        [name]:
          type === "checkbox"
            ? checked
            : value,
      })
    );

    if (validationError) {
      setValidationError("");
    }
  };

  /* ================================================================ */
  /* Close                                                            */
  /* ================================================================ */

  const handleClose = () => {
    if (editLoading) {
      return;
    }

    dispatch(
      languageEditClear()
    );

    setValidationError("");

    onClose();
  };

  /* ================================================================ */
  /* Submit                                                           */
  /* ================================================================ */

  const handleSubmit = (
    event
  ) => {
    event.preventDefault();

    const id =
      language.language_id ??
      language.languageId ??
      language.id ??
      language._id;

    if (
      id === undefined ||
      id === null ||
      id === ""
    ) {
      setValidationError(
        "Language ID not found."
      );

      return;
    }

    const code =
      formData.code.trim();

    const name =
      formData.name.trim();

    const nativeName =
      formData.nativeName.trim();

    if (!code) {
      setValidationError(
        "Language code is required."
      );

      return;
    }

    if (!name) {
      setValidationError(
        "Language name is required."
      );

      return;
    }

    if (!nativeName) {
      setValidationError(
        "Native name is required."
      );

      return;
    }

    const payload = {
      code,
      name,
      nativeName,

      type:
        formData.type,

      isActive:
        formData.isActive,

      isDefault:
        formData.isDefault,

      supportsVoiceCalls:
        formData
          .supportsVoiceCalls,

      supportsVideoCalls:
        formData
          .supportsVideoCalls,

      supportsOnboarding:
        formData
          .supportsOnboarding,

      supportsInAppChat:
        formData
          .supportsInAppChat,
    };

    console.log(
      "Editing Language ID:",
      id
    );

    console.log(
      "Editing Language Data:",
      payload
    );

    dispatch(
      languageEditRequest(
        id,
        payload
      )
    );
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(
        event
      ) => {
        if (
          event.target ===
            event.currentTarget &&
          !editLoading
        ) {
          handleClose();
        }
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}

        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              <Globe2 className="h-5 w-5 text-indigo-600" />
            </span>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Edit Language
              </h2>

              <p className="text-xs text-gray-400">
                Update language
                configuration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={
              handleClose
            }
            disabled={
              editLoading
            }
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={
            handleSubmit
          }
          className="p-6"
        >
          {/* Backend Error */}

          {editError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm font-semibold text-red-600">
                {typeof editError ===
                "string"
                  ? editError
                  : "Failed to update language."}
              </p>
            </div>
          )}

          {/* Validation */}

          {validationError && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm font-semibold text-amber-700">
                {
                  validationError
                }
              </p>
            </div>
          )}

          {/* Language Information */}

          <div>
            <h3 className="mb-4 text-sm font-bold text-gray-800">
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
                  value={
                    formData.code
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Example: En"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* Type */}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Language Type
                </label>

                <div className="relative">
                  <select
                    name="type"
                    value={
                      formData.type
                    }
                    onChange={
                      handleChange
                    }
                    className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 pr-9 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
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

                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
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
                  value={
                    formData.name
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Example: English"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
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
                  value={
                    formData.nativeName
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Native Name"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          </div>

          {/* Status */}

          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-bold text-gray-800">
              Language Status
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleField
                label="Active"
                description="Enable this language"
                name="isActive"
                checked={
                  formData.isActive
                }
                onChange={
                  handleChange
                }
              />

              <ToggleField
                label="Default Language"
                description="Set as default language"
                name="isDefault"
                checked={
                  formData.isDefault
                }
                onChange={
                  handleChange
                }
              />
            </div>
          </div>

          {/* Features */}

          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-bold text-gray-800">
              Feature Support
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleField
                label="Voice Calls"
                description="Allow voice calls"
                name="supportsVoiceCalls"
                checked={
                  formData
                    .supportsVoiceCalls
                }
                onChange={
                  handleChange
                }
              />

              <ToggleField
                label="Video Calls"
                description="Allow video calls"
                name="supportsVideoCalls"
                checked={
                  formData
                    .supportsVideoCalls
                }
                onChange={
                  handleChange
                }
              />

              <ToggleField
                label="Onboarding"
                description="Available during onboarding"
                name="supportsOnboarding"
                checked={
                  formData
                    .supportsOnboarding
                }
                onChange={
                  handleChange
                }
              />

              <ToggleField
                label="In-App Chat"
                description="Allow in-app chat"
                name="supportsInAppChat"
                checked={
                  formData
                    .supportsInAppChat
                }
                onChange={
                  handleChange
                }
              />
            </div>
          </div>

          {/* Footer */}

          <div className="mt-7 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={
                handleClose
              }
              disabled={
                editLoading
              }
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                editLoading ||
                editSuccess
              }
              className="flex min-w-[150px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {editLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                  Updating...
                </span>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LanguageEditeFrom;