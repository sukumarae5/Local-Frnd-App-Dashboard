import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  SlidersHorizontal,
  Download,
  Plus,
  Globe2,
  Map,
  Users,
  Mic,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Star,
  X,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

import {
  languageFetchRequest,
  languageAddRequest,
  languageAddClear,
  languageDeleteRequest,
  languageDeleteClear,
} from "../../Features/Languages/LanguageAction";

import LanguageEditeFrom from "./LanguageEditeFrom";

/* ================================================================== */
/* Static chart data                                                  */
/* ================================================================== */

const NEW_USERS_TREND = [30, 45, 38, 55, 42, 60, 90];

const LANG_DIST = [
  { label: "Hindi", pct: 45, color: "#4f46e5" },
  { label: "English", pct: 35, color: "#8b5cf6" },
  { label: "Telugu", pct: 20, color: "#c2410c" },
];

/* ================================================================== */
/* Initial Add Language Form                                          */
/* ================================================================== */

const INITIAL_LANGUAGE_FORM = {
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

/* ================================================================== */
/* Stat Card                                                          */
/* ================================================================== */

function StatCard({
  icon: Icon,
  iconBg,
  iconText,
  label,
  value,
  badge,
  note,
  noteTone,
  progress,
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500">
          {label}
        </span>

        {badge ? (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
            {badge}
          </span>
        ) : (
          Icon && (
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBg} ${iconText}`}
            >
              <Icon className="h-4 w-4" />
            </span>
          )
        )}
      </div>

      <div className="mt-2 text-2xl font-bold text-gray-800">
        {value}
      </div>

      {progress != null && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-indigo-500"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      )}

      {note && (
        <span
          className={`mt-1.5 text-xs ${
            noteTone || "text-gray-400"
          }`}
        >
          {note}
        </span>
      )}
    </div>
  );
}

/* ================================================================== */
/* Mini Wave                                                          */
/* ================================================================== */

function MiniWave({ color = "#c7d2fe" }) {
  return (
    <svg
      viewBox="0 0 100 24"
      className="mt-1 h-6 w-full"
      preserveAspectRatio="none"
    >
      <path
        d="M0,18 L15,14 L30,20 L45,8 L60,16 L75,6 L100,12"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ================================================================== */
/* New Users Line Chart                                               */
/* ================================================================== */

function NewUsersLineChart({ values, labels }) {
  const w = 400;
  const h = 120;

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  const step =
    values.length > 1
      ? w / (values.length - 1)
      : 0;

  const path = values
    .map((value, index) => {
      const x = index * step;

      const y =
        h -
        ((value - min) / range) * (h - 16) -
        8;

      return `${index === 0 ? "M" : "L"}${x.toFixed(
        1
      )},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-28 w-full"
        preserveAspectRatio="none"
      >
        <path
          d={path}
          fill="none"
          stroke="#4f46e5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="mt-1 flex justify-between text-[11px] text-gray-400">
        {labels.map((label) => (
          <span key={label}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/* Language Donut                                                     */
/* ================================================================== */

function LanguageDonut({
  segments,
  centerValue,
  centerLabel,
}) {
  const radius = 58;
  const stroke = 20;
  const circumference = 2 * Math.PI * radius;

  let offsetAcc = 0;

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg
          viewBox="0 0 150 150"
          className="h-36 w-36 -rotate-90"
        >
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={stroke}
          />

          {segments.map((segment) => {
            const segmentLength =
              (segment.pct / 100) * circumference;

            const dasharray = `${segmentLength} ${
              circumference - segmentLength
            }`;

            const dashoffset = -offsetAcc;

            offsetAcc += segmentLength;

            return (
              <circle
                key={segment.label}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={stroke}
                strokeDasharray={dasharray}
                strokeDashoffset={dashoffset}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-xl font-bold text-gray-800">
            {centerValue}
          </div>

          <div className="text-[10px] font-medium text-gray-400">
            {centerLabel}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {segments.map((segment) => (
          <div
            key={segment.label}
            className="flex items-center gap-2 text-sm"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: segment.color,
              }}
            />

            <span className="text-gray-600">
              {segment.label}{" "}
              <span className="text-gray-400">
                ({segment.pct}%)
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/* Toggle Field                                                       */
/* ================================================================== */

function ToggleField({
  label,
  description,
  name,
  checked,
  onChange,
}) {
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
}

/* ================================================================== */
/* Add Language Modal                                                 */
/* ================================================================== */

function AddLanguageModal({
  isOpen,
  onClose,
}) {
  const dispatch = useDispatch();

  const {
    addLoading = false,
    addSuccess = false,
    addMessage = "",
    addError = null,
  } = useSelector(
    (state) => state.language || {}
  );

  const [
    formData,
    setFormData,
  ] = useState(INITIAL_LANGUAGE_FORM);

  const [
    validationError,
    setValidationError,
  ] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setFormData(INITIAL_LANGUAGE_FORM);
    setValidationError("");

    dispatch(
      languageAddClear()
    );
  }, [isOpen, dispatch]);

  useEffect(() => {
    if (!addSuccess) return;

    const backendMessage =
      addMessage ||
      "Language added successfully";

    window.alert(
      backendMessage
    );

    dispatch(
      languageFetchRequest()
    );

    dispatch(
      languageAddClear()
    );

    onClose();
  }, [
    addSuccess,
    addMessage,
    dispatch,
    onClose,
  ]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const oldOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        oldOverflow;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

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

  const handleClose = () => {
    if (addLoading) {
      return;
    }

    dispatch(
      languageAddClear()
    );

    setValidationError("");

    onClose();
  };

  const handleSubmit = (
    event
  ) => {
    event.preventDefault();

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
        formData.supportsVoiceCalls,

      supportsVideoCalls:
        formData.supportsVideoCalls,

      supportsOnboarding:
        formData.supportsOnboarding,

      supportsInAppChat:
        formData.supportsInAppChat,
    };

    console.log(
      "Add Language Payload:",
      payload
    );

    dispatch(
      languageAddRequest(
        payload
      )
    );
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !addLoading
        ) {
          handleClose();
        }
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              <Globe2 className="h-5 w-5 text-indigo-600" />
            </span>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Add New Language
              </h2>

              <p className="text-xs text-gray-400">
                Add language configuration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={addLoading}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6"
        >
          {addError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm font-semibold text-red-600">
                {typeof addError === "string"
                  ? addError
                  : "Failed to add language."}
              </p>
            </div>
          )}

          {validationError && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm font-semibold text-amber-700">
                {validationError}
              </p>
            </div>
          )}

          <div>
            <h3 className="mb-4 text-sm font-bold text-gray-800">
              Language Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Language Type
                </label>

                <div className="relative">
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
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

          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-bold text-gray-800">
              Language Status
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
                description="Set as default language"
                name="isDefault"
                checked={formData.isDefault}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-bold text-gray-800">
              Feature Support
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleField
                label="Voice Calls"
                description="Allow voice calls"
                name="supportsVoiceCalls"
                checked={formData.supportsVoiceCalls}
                onChange={handleChange}
              />

              <ToggleField
                label="Video Calls"
                description="Allow video calls"
                name="supportsVideoCalls"
                checked={formData.supportsVideoCalls}
                onChange={handleChange}
              />

              <ToggleField
                label="Onboarding"
                description="Available during onboarding"
                name="supportsOnboarding"
                checked={formData.supportsOnboarding}
                onChange={handleChange}
              />

              <ToggleField
                label="In-App Chat"
                description="Allow in-app chat"
                name="supportsInAppChat"
                checked={formData.supportsInAppChat}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mt-7 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={handleClose}
              disabled={addLoading}
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                addLoading ||
                addSuccess
              }
              className="flex min-w-[145px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {addLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Saving...
                </span>
              ) : (
                "Save Language"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Main Page                                                          */
/* ================================================================== */

export default function Languages() {
  const dispatch =
    useDispatch();

  const {
    languages = [],
    loading = false,
    error = null,

    deleteSuccess = false,
    deleteMessage = "",
    deleteError = null,
  } = useSelector(
    (state) => state.language || {}
  );

  const [page, setPage] =
    useState(1);

  const [
    pageSize,
    setPageSize,
  ] = useState(5);

  const [
    filtersOpen,
    setFiltersOpen,
  ] = useState(true);

  const [
    selectedRows,
    setSelectedRows,
  ] = useState([]);

  const [
    addLanguageOpen,
    setAddLanguageOpen,
  ] = useState(false);

  const [
    editLanguageOpen,
    setEditLanguageOpen,
  ] = useState(false);

  const [
    selectedLanguage,
    setSelectedLanguage,
  ] = useState(null);

  const [
    phoneSelected,
    setPhoneSelected,
  ] = useState(null);

  /* ================================================================ */
  /* Fetch Languages                                                  */
  /* ================================================================ */

  useEffect(() => {
    dispatch(
      languageFetchRequest()
    );
  }, [dispatch]);

  /* ================================================================ */
  /* Delete Success                                                   */
  /* ================================================================ */

  useEffect(() => {
    if (!deleteSuccess) {
      return;
    }

    const backendMessage =
      deleteMessage ||
      "Language deleted successfully";

    window.alert(
      backendMessage
    );

    dispatch(
      languageFetchRequest()
    );

    dispatch(
      languageDeleteClear()
    );
  }, [
    deleteSuccess,
    deleteMessage,
    dispatch,
  ]);

  /* ================================================================ */
  /* Delete Error                                                     */
  /* ================================================================ */

  useEffect(() => {
    if (!deleteError) {
      return;
    }

    window.alert(
      typeof deleteError === "string"
        ? deleteError
        : "Failed to delete language"
    );

    dispatch(
      languageDeleteClear()
    );
  }, [
    deleteError,
    dispatch,
  ]);

  /* ================================================================ */
  /* Map Backend Data                                                 */
  /* ================================================================ */

  const languageTableData =
    useMemo(() => {
      if (
        !Array.isArray(
          languages
        )
      ) {
        return [];
      }

      return languages.map(
        (item, index) => {
          const languageCode =
            item.language_code ??
            item.languageCode ??
            item.code ??
            item.iso_code ??
            item.iso ??
            "";

          const languageName =
            item.language_name ??
            item.languageName ??
            item.name ??
            item.language ??
            "N/A";

          const nativeName =
            item.native_name ??
            item.nativeName ??
            item.native_language ??
            item.native ??
            languageName;

          const status =
            item.status ??
            (item.isActive === true ||
            item.is_active === true
              ? "Active"
              : item.isActive === false ||
                item.is_active === false
              ? "Inactive"
              : "Active");

          const translationValue =
            item.translation_percentage ??
            item.translationPercentage ??
            item.translation ??
            item.translation_progress ??
            0;

          const translation =
            Number(
              translationValue
            ) || 0;

          const isDefault =
            item.is_default === true ||
            item.isDefault === true ||
            String(
              status
            ).toLowerCase() ===
              "default";

          return {
            ...item,

            id:
              item.language_id ??
              item.languageId ??
              item.id ??
              item._id ??
              languageCode ??
              index + 1,

            name:
              languageName,

            code:
              languageCode
                ? `(${String(
                    languageCode
                  ).toUpperCase()})`
                : "",

            flag:
              item.country_code ??
              item.countryCode ??
              item.flag ??
              item.country ??
              "--",

            native:
              nativeName
                ? `Native: ${nativeName}`
                : "Native: --",

            nativeName,

            iso:
              item.iso_code ??
              item.isoCode ??
              item.iso ??
              languageCode ??
              "--",

            users:
              item.users ??
              item.user_count ??
              item.userCount ??
              item.total_users ??
              item.totalUsers ??
              0,

            rjs:
              item.rjs ??
              item.rj_count ??
              item.rjCount ??
              item.total_rjs ??
              item.totalRjs ??
              0,

            translation,

            barColor:
              translation >= 100
                ? "bg-emerald-500"
                : translation >= 90
                ? "bg-indigo-500"
                : translation >= 70
                ? "bg-amber-500"
                : "bg-red-500",

            status,

            statusTone:
              isDefault
                ? "bg-indigo-50 text-indigo-600"
                : String(
                    status
                  ).toLowerCase() ===
                  "active"
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-600",

            isDefault,
          };
        }
      );
    }, [languages]);

  /* ================================================================ */
  /* Mobile Selection                                                 */
  /* ================================================================ */

  useEffect(() => {
    if (
      languageTableData.length === 0
    ) {
      setPhoneSelected(
        null
      );

      return;
    }

    setPhoneSelected(
      (currentSelected) => {
        const selectedStillExists =
          languageTableData.some(
            (language) =>
              String(
                language.id
              ) ===
              String(
                currentSelected
              )
          );

        if (
          selectedStillExists
        ) {
          return currentSelected;
        }

        const defaultLanguage =
          languageTableData.find(
            (language) =>
              language.isDefault
          ) ||
          languageTableData[0];

        return defaultLanguage.id;
      }
    );
  }, [languageTableData]);

  /* ================================================================ */
  /* Pagination                                                       */
  /* ================================================================ */

  const totalItems =
    languageTableData.length;

  const startIndex =
    (page - 1) *
    pageSize;

  const endIndex =
    startIndex +
    pageSize;

  const paginatedLanguages =
    useMemo(() => {
      return languageTableData.slice(
        startIndex,
        endIndex
      );
    }, [
      languageTableData,
      startIndex,
      endIndex,
    ]);

  useEffect(() => {
    const totalPages =
      Math.max(
        1,
        Math.ceil(
          totalItems /
            pageSize
        )
      );

    if (
      page >
      totalPages
    ) {
      setPage(
        totalPages
      );
    }
  }, [
    page,
    pageSize,
    totalItems,
  ]);

  /* ================================================================ */
  /* Edit                                                             */
  /* ================================================================ */

  const handleEditLanguage = (
    row
  ) => {
    const languageId =
      row.language_id ??
      row.languageId ??
      row.id ??
      row._id;

    console.log(
      "Selected Edit Language:",
      row
    );

    console.log(
      "Selected Language ID:",
      languageId
    );

    setSelectedLanguage(
      row
    );

    setEditLanguageOpen(
      true
    );
  };

  /* ================================================================ */
  /* Delete                                                           */
  /* ================================================================ */

  const handleDeleteLanguage = (
    row
  ) => {
    const languageId =
      row.language_id ??
      row.languageId ??
      row.id ??
      row._id;

    if (
      languageId === undefined ||
      languageId === null ||
      languageId === ""
    ) {
      window.alert(
        "Language ID not found."
      );

      return;
    }

    console.log(
      "Delete Language:",
      row
    );

    console.log(
      "Delete Language ID:",
      languageId
    );

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${
          row.name ||
          "this language"
        }"?`
      );

    if (!confirmed) {
      return;
    }

    dispatch(
      languageDeleteClear()
    );

    dispatch(
      languageDeleteRequest(
        languageId
      )
    );
  };

  /* ================================================================ */
  /* Columns                                                          */
  /* ================================================================ */

  const columns = [
    {
      key: "name",
      label: "Language",
      width: "2fr",

      render: (row) => (
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-500">
            {row.flag}
          </span>

          <div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
              {row.name}{" "}
              {row.code}

              {row.isDefault && (
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              )}
            </div>

            <div className="text-xs text-gray-400">
              {row.native}
            </div>
          </div>
        </div>
      ),
    },

    {
      key: "iso",
      label: "ISO",
      width: "0.6fr",

      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.iso}
        </span>
      ),
    },

    {
      key: "users",
      label: "Users",
      width: "0.9fr",

      render: (row) => (
        <span className="text-sm text-gray-600">
          {Number(
            row.users || 0
          ).toLocaleString()}
        </span>
      ),
    },

    {
      key: "rjs",
      label: "RJs",
      width: "0.6fr",

      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.rjs}
        </span>
      ),
    },

    {
      key: "translation",
      label: "Translation",
      width: "1.4fr",

      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${row.barColor}`}
              style={{
                width: `${Math.min(
                  Math.max(
                    row.translation,
                    0
                  ),
                  100
                )}%`,
              }}
            />
          </div>

          <span className="text-xs font-medium text-gray-500">
            {row.translation}%
          </span>
        </div>
      ),
    },

    {
      key: "status",
      label: "Status",
      width: "0.9fr",

      render: (row) => (
        <span
          className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${row.statusTone}`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-[1400px]">
        {/* Top Actions */}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Advanced Filters
            </button>

            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              dispatch(
                languageAddClear()
              );

              setAddLanguageOpen(
                true
              );
            }}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-200 hover:from-indigo-500 hover:to-violet-500"
          >
            <Plus className="h-4 w-4" />
            Add New Language
          </button>
        </div>

        {/* Stat Row 1 */}

        <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            icon={Globe2}
            iconBg="bg-indigo-50"
            iconText="text-indigo-600"
            label="Total Languages"
            value="35"
            note="Across all regions"
          />

          <StatCard
            badge="+5%"
            label="Active Languages"
            value="28"
            note="Currently operational"
          />

          <StatCard
            icon={Map}
            iconBg="bg-amber-50"
            iconText="text-amber-600"
            label="Regional Languages"
            value="12"
            note="Dialects supported"
          />

          <div className="flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <span className="text-xs font-medium text-gray-500">
              Localization Complete
            </span>

            <div className="mt-1 text-2xl font-bold text-indigo-600">
              85%
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div className="h-full w-[85%] rounded-full bg-indigo-500" />
            </div>

            <span className="mt-1.5 text-xs text-gray-400">
              22 Languages fully verified
            </span>
          </div>
        </div>

        {/* Stat Row 2 */}

        <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            icon={Users}
            iconBg="bg-violet-50"
            iconText="text-violet-600"
            label="Total Users"
            value="1.2M"
            note="Global reach"
          />

          <StatCard
            icon={Mic}
            iconBg="bg-orange-50"
            iconText="text-orange-500"
            label="Total RJs"
            value="420"
            note="Voice ambassadors"
          />

          <StatCard
            icon={TrendingUp}
            iconBg="bg-indigo-50"
            iconText="text-indigo-600"
            label="Most Popular"
            value="Hindi"
            note="430K active users"
          />

          <div className="flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <span className="text-xs font-medium text-gray-500">
              Translation Progress
            </span>

            <div className="mt-1 text-2xl font-bold text-emerald-600">
              92%
            </div>

            <MiniWave color="#a5b4fc" />

            <span className="mt-1 text-xs text-gray-400">
              Verification required for 3 items
            </span>
          </div>
        </div>

        {/* Main */}

        <div className="overflow-x-auto">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,260px)]">
            <div>
              {/* Filters */}

              <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setFiltersOpen(
                      (value) =>
                        !value
                    )
                  }
                  className="flex w-full items-center justify-between text-sm font-semibold text-gray-800"
                >
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
                    Filter Configuration
                  </span>

                  {filtersOpen ? (
                    <ChevronUp className="h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  )}
                </button>

                {filtersOpen && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {[
                      {
                        label: "Status",
                        value: "All Statuse",
                      },
                      {
                        label: "Language Type",
                        value: "National",
                      },
                      {
                        label: "Translation",
                        value: "90% - 100",
                      },
                      {
                        label: "User Range",
                        value: "100k+",
                      },
                    ].map(
                      (filter) => (
                        <div
                          key={
                            filter.label
                          }
                        >
                          <label className="mb-1.5 block text-xs font-medium text-gray-400">
                            {
                              filter.label
                            }
                          </label>

                          <div className="relative">
                            <select className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none hover:border-gray-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                              <option>
                                {
                                  filter.value
                                }
                              </option>
                            </select>

                            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                          </div>
                        </div>
                      )
                    )}

                    <div className="flex items-end">
                      <button
                        type="button"
                        className="w-full rounded-lg bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-200"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Table */}

              <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                {loading ? (
                  <div className="flex min-h-[220px] items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                      <span className="text-sm font-medium text-gray-500">
                        Loading languages...
                      </span>
                    </div>
                  </div>
                ) : error ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center gap-3">
                    <span className="text-sm font-medium text-red-500">
                      {typeof error ===
                      "string"
                        ? error
                        : "Failed to fetch languages"}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          languageFetchRequest()
                        )
                      }
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    <DataTable
                      columns={
                        columns
                      }
                      data={
                        paginatedLanguages
                      }
                      rowKey="id"
                      selectable
                      selectedRows={
                        selectedRows
                      }
                      onSelectRows={
                        setSelectedRows
                      }
                      onEditRow={
                        handleEditLanguage
                      }
                      onDeleteRow={
                        handleDeleteLanguage
                      }
                      emptyMessage="No languages found"
                    />

                    <TablePagination
                      page={page}
                      pageSize={
                        pageSize
                      }
                      totalItems={
                        totalItems
                      }
                      onPageChange={
                        setPage
                      }
                      onPageSizeChange={(
                        size
                      ) => {
                        setPageSize(
                          size
                        );

                        setPage(
                          1
                        );
                      }}
                      className="mt-1"
                    />
                  </>
                )}
              </div>

              {/* Charts */}

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-800">
                      New Users by Language
                    </h3>

                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-500">
                      Last 30 Days
                    </span>
                  </div>

                  <NewUsersLineChart
                    values={
                      NEW_USERS_TREND
                    }
                    labels={[
                      "Week 1",
                      "Week 2",
                      "Week 3",
                      "Week 4",
                    ]}
                  />
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <h3 className="mb-4 text-sm font-semibold text-gray-800">
                    Language Distribution
                  </h3>

                  <LanguageDonut
                    centerValue="1.2M"
                    centerLabel="Total"
                    segments={
                      LANG_DIST
                    }
                  />
                </div>
              </div>
            </div>

            {/* ====================================================== */}
            {/* MOBILE PREVIEW - PREVIOUS DESIGN                      */}
            {/* ====================================================== */}

            <div className="overflow-hidden rounded-[24px] border-[6px] border-gray-200 bg-white shadow-lg lg:sticky lg:top-6">
              <div className="rounded-[18px] bg-white p-4">
                <h3 className="text-center text-base font-bold text-gray-800">
                  Choose your language
                </h3>

                <div className="mt-4 flex flex-col gap-2.5">
                  {loading ? (
                    <div className="flex min-h-[140px] items-center justify-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />

                        <span className="text-xs font-medium text-gray-400">
                          Loading languages...
                        </span>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="flex min-h-[140px] flex-col items-center justify-center gap-2 text-center">
                      <span className="text-xs font-medium text-red-500">
                        Unable to load languages
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            languageFetchRequest()
                          )
                        }
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
                      >
                        Retry
                      </button>
                    </div>
                  ) : languageTableData.length ===
                    0 ? (
                    <div className="flex min-h-[140px] items-center justify-center">
                      <span className="text-xs font-medium text-gray-400">
                        No languages available
                      </span>
                    </div>
                  ) : (
                    languageTableData.map(
                      (
                        language
                      ) => {
                        const isSelected =
                          String(
                            phoneSelected
                          ) ===
                          String(
                            language.id
                          );

                        return (
                          <button
                            key={
                              language.id
                            }
                            type="button"
                            onClick={() =>
                              setPhoneSelected(
                                language.id
                              )
                            }
                            className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left ${
                              isSelected
                                ? "border-indigo-500 bg-indigo-50"
                                : "border-gray-200"
                            }`}
                          >
                            <div className="min-w-0">
                              <div
                                className={`truncate text-sm font-semibold ${
                                  isSelected
                                    ? "text-indigo-700"
                                    : "text-gray-700"
                                }`}
                              >
                                {
                                  language.name
                                }
                              </div>

                              <div
                                className={`truncate text-xs ${
                                  isSelected
                                    ? "text-indigo-500"
                                    : "text-gray-400"
                                }`}
                              >
                                {language.nativeName ||
                                  language.name}
                              </div>
                            </div>

                            <span
                              className={`ml-3 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                                isSelected
                                  ? "border-indigo-600"
                                  : "border-gray-300"
                              }`}
                            >
                              {isSelected && (
                                <span className="h-2 w-2 rounded-full bg-indigo-600" />
                              )}
                            </span>
                          </button>
                        );
                      }
                    )
                  )}
                </div>

                <button
                  type="button"
                  disabled={
                    loading ||
                    Boolean(
                      error
                    ) ||
                    !phoneSelected
                  }
                  className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-300"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Modal */}

      <AddLanguageModal
        isOpen={
          addLanguageOpen
        }
        onClose={() =>
          setAddLanguageOpen(
            false
          )
        }
      />

      {/* Edit Modal */}

      <LanguageEditeFrom
        isOpen={
          editLanguageOpen
        }
        language={
          selectedLanguage
        }
        onClose={() => {
          setEditLanguageOpen(
            false
          );

          setSelectedLanguage(
            null
          );
        }}
      />
    </div>
  );
}