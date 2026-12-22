
import * as T from "./PrivacypolicyType";

const initialState = {
  page: null,
  info: {},
  statusInfo: {},
  sections: [],
  revisions: [],
  loading: false,
  loaded: false,
  isNewPolicy: false,
  saving: false,
  statusUpdating: false,
  publishing: false,
  restoring: false,
  deleting: false,
  infoLoading: false,
  sectionsLoading: false,
  revisionsLoading: false,
  error: null,
  fetchError: null,
  message: "",
  saveSuccessCount: 0,
};

const unwrapResponse = (payload) => {
  let data = payload;
  for (let i = 0; i < 4; i++) {
    if (data && typeof data === "object" && data.data != null) {
      data = data.data;
    } else break;
  }
  return data;
};

const extractPage = (payload) => {
  const data = unwrapResponse(payload);
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const page = data.page ?? data.policy ?? data.privacyPolicy ?? data;
  return page && typeof page === "object" && !Array.isArray(page) ? page : null;
};

const extractRevisions = (payload) => {
  const data = unwrapResponse(payload);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.revisions)) return data.revisions;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const extractSections = (payload) => {
  const data = unwrapResponse(payload);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.sections)) return data.sections;
  if (Array.isArray(data?.content?.sections)) return data.content.sections;
  if (Array.isArray(data?.page?.content?.sections)) return data.page.content.sections;
  if (Array.isArray(data?.page?.sections)) return data.page.sections;
  return [];
};

const getStatusInfo = (page) => ({
  status: page?.status || "draft",
  version: page?.version ?? page?.versionNumber ?? null,
  publishedAt: page?.publishedAt ?? null,
  updatedAt: page?.updatedAt ?? null,
});

const PrivacypolicyReducer = (state = initialState, action) => {
  switch (action.type) {
    case T.PRIVACYPOLICY_FETCH_REQUEST:
      return { ...state, loading: true, error: null, fetchError: null };

    case T.PRIVACYPOLICY_FETCH_SUCCESS: {
      const isNewPolicy = Boolean(action.payload?.isNewPolicy);
      const page = isNewPolicy ? null : extractPage(action.payload?.page ?? action.payload);
      return {
        ...state,
        loading: false,
        loaded: true,
        isNewPolicy,
        page,
        info: page || {},
        statusInfo: page ? getStatusInfo(page) : {},
        sections: Array.isArray(page?.content?.sections)
          ? page.content.sections
          : Array.isArray(page?.sections) ? page.sections : [],
        revisions: Array.isArray(page?.revisions) ? page.revisions : state.revisions,
        error: null,
        fetchError: null,
      };
    }

    case T.PRIVACYPOLICY_FETCH_FAILURE:
      return { ...state, loading: false, loaded: false, error: action.payload, fetchError: action.payload };

    case T.PRIVACYPOLICY_INFO_REQUEST:
      return { ...state, infoLoading: true, error: null };
    case T.PRIVACYPOLICY_INFO_SUCCESS: {
      const info = extractPage(action.payload);
      return { ...state, infoLoading: false, info: info || {}, statusInfo: info ? getStatusInfo(info) : state.statusInfo, error: null };
    }
    case T.PRIVACYPOLICY_INFO_FAILURE:
      return { ...state, infoLoading: false, error: action.payload };

    case T.PRIVACYPOLICY_SECTIONS_REQUEST:
      return { ...state, sectionsLoading: true, error: null };
    case T.PRIVACYPOLICY_SECTIONS_SUCCESS:
      return { ...state, sectionsLoading: false, sections: extractSections(action.payload), error: null };
    case T.PRIVACYPOLICY_SECTIONS_FAILURE:
      return { ...state, sectionsLoading: false, error: action.payload };

    case T.PRIVACYPOLICY_SAVE_REQUEST:
      return { ...state, saving: true, error: null, message: "" };
    case T.PRIVACYPOLICY_SAVE_SUCCESS:
      return { ...state, saving: false, error: null, message: "Privacy Policy saved successfully", saveSuccessCount: state.saveSuccessCount + 1 };
    case T.PRIVACYPOLICY_SAVE_FAILURE:
      return { ...state, saving: false, error: action.payload, message: "" };

    case T.PRIVACYPOLICY_PUBLISH_REQUEST:
      return { ...state, publishing: true, error: null, message: "" };
    case T.PRIVACYPOLICY_PUBLISH_SUCCESS:
      return { ...state, publishing: false, error: null, message: "Privacy Policy published successfully" };
    case T.PRIVACYPOLICY_PUBLISH_FAILURE:
      return { ...state, publishing: false, error: action.payload, message: "" };

    case T.PRIVACYPOLICY_REVISIONS_REQUEST:
      return { ...state, revisionsLoading: true, error: null };
    case T.PRIVACYPOLICY_REVISIONS_SUCCESS:
      return { ...state, revisionsLoading: false, revisions: extractRevisions(action.payload), error: null };
    case T.PRIVACYPOLICY_REVISIONS_FAILURE:
      return { ...state, revisionsLoading: false, error: action.payload };

    case T.PRIVACYPOLICY_RESTORE_REQUEST:
      return { ...state, restoring: true, error: null, message: "" };
    case T.PRIVACYPOLICY_RESTORE_SUCCESS:
      return { ...state, restoring: false, error: null, message: "Privacy Policy revision restored successfully" };
    case T.PRIVACYPOLICY_RESTORE_FAILURE:
      return { ...state, restoring: false, error: action.payload, message: "" };

    case T.PRIVACYPOLICY_STATUS_REQUEST:
      return { ...state, statusUpdating: true, error: null, message: "" };
    case T.PRIVACYPOLICY_STATUS_SUCCESS: {
      const data = unwrapResponse(action.payload);
      const status = data?.status ?? data?.page?.status ?? data?.policy?.status ?? "draft";
      return {
        ...state,
        statusUpdating: false,
        page: state.page ? { ...state.page, status } : state.page,
        info: { ...state.info, status },
        statusInfo: { ...state.statusInfo, status },
        error: null,
        message: "Privacy Policy status updated successfully",
      };
    }
    case T.PRIVACYPOLICY_STATUS_FAILURE:
      return { ...state, statusUpdating: false, error: action.payload, message: "" };

    case T.PRIVACYPOLICY_DELETE_SECTION_REQUEST:
      return { ...state, deleting: true, error: null, message: "" };
    case T.PRIVACYPOLICY_DELETE_SECTION_SUCCESS:
      return { ...state, deleting: false, error: null, message: "Privacy Policy section deleted successfully" };
    case T.PRIVACYPOLICY_DELETE_SECTION_FAILURE:
      return { ...state, deleting: false, error: action.payload, message: "" };

    case T.PRIVACYPOLICY_CLEAR_FEEDBACK:
      return { ...state, error: null, fetchError: null, message: "" };
    default:
      return state;
  }
};

export default PrivacypolicyReducer;
