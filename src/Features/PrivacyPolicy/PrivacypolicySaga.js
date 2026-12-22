
import {
  all,
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  PRIVACYPOLICY,
  PRIVACYPOLICY_PUBLISH,
  PRIVACYPOLICY_REVISIONS,
  PRIVACYPOLICY_RESTORE,
  PRIVACYPOLICY_STATUS,
} from "../../Api/PrivacyPolicyApi";

import {
  PRIVACYPOLICY_FETCH_REQUEST,
  PRIVACYPOLICY_FETCH_SUCCESS,
  PRIVACYPOLICY_FETCH_FAILURE,

  PRIVACYPOLICY_INFO_REQUEST,
  PRIVACYPOLICY_INFO_SUCCESS,
  PRIVACYPOLICY_INFO_FAILURE,

  PRIVACYPOLICY_SECTIONS_REQUEST,
  PRIVACYPOLICY_SECTIONS_SUCCESS,
  PRIVACYPOLICY_SECTIONS_FAILURE,

  PRIVACYPOLICY_SAVE_REQUEST,
  PRIVACYPOLICY_SAVE_SUCCESS,
  PRIVACYPOLICY_SAVE_FAILURE,

  PRIVACYPOLICY_PUBLISH_REQUEST,
  PRIVACYPOLICY_PUBLISH_SUCCESS,
  PRIVACYPOLICY_PUBLISH_FAILURE,

  PRIVACYPOLICY_REVISIONS_REQUEST,
  PRIVACYPOLICY_REVISIONS_SUCCESS,
  PRIVACYPOLICY_REVISIONS_FAILURE,

  PRIVACYPOLICY_RESTORE_REQUEST,
  PRIVACYPOLICY_RESTORE_SUCCESS,
  PRIVACYPOLICY_RESTORE_FAILURE,

  PRIVACYPOLICY_STATUS_REQUEST,
  PRIVACYPOLICY_STATUS_SUCCESS,
  PRIVACYPOLICY_STATUS_FAILURE,

  PRIVACYPOLICY_DELETE_SECTION_REQUEST,
  PRIVACYPOLICY_DELETE_SECTION_SUCCESS,
  PRIVACYPOLICY_DELETE_SECTION_FAILURE,
} from "./PrivacypolicyType";

// ==========================================
// API FUNCTIONS
// ==========================================

const fetchPrivacyApi = () =>
  axios.get(PRIVACYPOLICY);

const savePrivacyApi = (payload) =>
  axios.put(PRIVACYPOLICY, payload);

const publishPrivacyApi = (payload) =>
  axios.post(PRIVACYPOLICY_PUBLISH, payload);

const fetchRevisionsApi = () =>
  axios.get(PRIVACYPOLICY_REVISIONS);

const restorePrivacyApi = ({
  revisionId,
  changeNote,
}) =>
  axios.post(PRIVACYPOLICY_RESTORE(revisionId), {
    changeNote:
      changeNote || "Restored Privacy Policy revision",
  });

const updateStatusApi = (payload) =>
  axios.patch(PRIVACYPOLICY_STATUS, payload);

// ==========================================
// RESPONSE HELPERS
// ==========================================

const unwrapResponse = (response) => {
  let data = response;

  for (let i = 0; i < 4; i++) {
    if (
      data &&
      typeof data === "object" &&
      data.data != null
    ) {
      data = data.data;
    } else {
      break;
    }
  }

  return data;
};

const extractPage = (response) => {
  const data = unwrapResponse(response);

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return null;
  }

  return (
    data.page ??
    data.policy ??
    data.privacyPolicy ??
    data
  );
};

const extractRevisions = (response) => {
  const data = unwrapResponse(response);

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.revisions)) {
    return data.revisions;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  return [];
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong";

const isFirstTime404 = (error) => {
  const message = String(
    error?.response?.data?.message || ""
  ).toLowerCase();

  return (
    error?.response?.status === 404 &&
    message.includes(
      "no privacy_policy content saved yet"
    )
  );
};

const normalizeRevisionPayload = (payload) => {
  if (payload && typeof payload === "object") {
    return {
      revisionId:
        payload.revisionId ??
        payload.revision_id ??
        payload.id ??
        payload._id,
      changeNote: payload.changeNote,
    };
  }

  return {
    revisionId: payload,
    changeNote: undefined,
  };
};

// ==========================================
// FETCH PRIVACY POLICY
// ==========================================

function* handleFetchPrivacy() {
  try {
    const response = yield call(fetchPrivacyApi);

    yield put({
      type: PRIVACYPOLICY_FETCH_SUCCESS,
      payload: {
        page: extractPage(response.data),
        isNewPolicy: false,
      },
    });
  } catch (error) {
    if (isFirstTime404(error)) {
      yield put({
        type: PRIVACYPOLICY_FETCH_SUCCESS,
        payload: {
          page: null,
          isNewPolicy: true,
        },
      });

      return;
    }

    yield put({
      type: PRIVACYPOLICY_FETCH_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// FETCH DOCUMENT INFORMATION
// ==========================================

function* handleFetchInfo() {
  try {
    const response = yield call(fetchPrivacyApi);

    yield put({
      type: PRIVACYPOLICY_INFO_SUCCESS,
      payload: extractPage(response.data),
    });
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_INFO_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// FETCH POLICY SECTIONS
// ==========================================

function* handleFetchSections() {
  try {
    const response = yield call(fetchPrivacyApi);
    const page = extractPage(response.data);

    const sections = Array.isArray(
      page?.content?.sections
    )
      ? page.content.sections
      : Array.isArray(page?.sections)
      ? page.sections
      : [];

    yield put({
      type: PRIVACYPOLICY_SECTIONS_SUCCESS,
      payload: sections,
    });
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_SECTIONS_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// SAVE PRIVACY POLICY
// ==========================================

function* handleSavePrivacy(action) {
  try {
    const payload = action.payload;

    if (!payload || typeof payload !== "object") {
      throw new Error(
        "Privacy Policy data is required"
      );
    }

    if (!String(payload.title || "").trim()) {
      throw new Error("Title is required");
    }

    if (!String(payload.slug || "").trim()) {
      throw new Error("Slug is required");
    }

    const response = yield call(
      savePrivacyApi,
      payload
    );

    yield put({
      type: PRIVACYPOLICY_SAVE_SUCCESS,
      payload: response.data,
    });

    yield put({
      type: PRIVACYPOLICY_FETCH_REQUEST,
    });

    yield put({
      type: PRIVACYPOLICY_REVISIONS_REQUEST,
    });

    if (typeof action.onSuccess === "function") {
      action.onSuccess(response.data);
    }
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_SAVE_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// PUBLISH PRIVACY POLICY
// ==========================================

function* handlePublishPrivacy(action) {
  try {
    const changeNote =
      typeof action.payload === "string"
        ? action.payload
        : action.payload?.changeNote ||
          "Publish initial privacy policy";

    const response = yield call(
      publishPrivacyApi,
      {
        changeNote,
      }
    );

    yield put({
      type: PRIVACYPOLICY_PUBLISH_SUCCESS,
      payload: response.data,
    });

    // Refresh backend status after publishing
    yield put({
      type: PRIVACYPOLICY_FETCH_REQUEST,
    });

    yield put({
      type: PRIVACYPOLICY_REVISIONS_REQUEST,
    });

    if (typeof action.onSuccess === "function") {
      action.onSuccess(response.data);
    }
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_PUBLISH_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// FETCH REVISION HISTORY
// ==========================================

function* handleFetchRevisions() {
  try {
    const response = yield call(
      fetchRevisionsApi
    );

    yield put({
      type: PRIVACYPOLICY_REVISIONS_SUCCESS,
      payload: extractRevisions(response.data),
    });
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_REVISIONS_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// RESTORE PRIVACY POLICY
// ==========================================

function* handleRestorePrivacy(action) {
  try {
    const payload = normalizeRevisionPayload(
      action.payload
    );

    if (payload.revisionId == null) {
      throw new Error("Revision ID is required");
    }

    const response = yield call(
      restorePrivacyApi,
      payload
    );

    yield put({
      type: PRIVACYPOLICY_RESTORE_SUCCESS,
      payload: response.data,
    });

    yield put({
      type: PRIVACYPOLICY_FETCH_REQUEST,
    });

    yield put({
      type: PRIVACYPOLICY_REVISIONS_REQUEST,
    });

    if (typeof action.onSuccess === "function") {
      action.onSuccess(response.data);
    }
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_RESTORE_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// UPDATE PRIVACY POLICY STATUS
// ==========================================

function* handleUpdateStatus(action) {
  try {
    const response = yield call(
      updateStatusApi,
      action.payload
    );

    yield put({
      type: PRIVACYPOLICY_STATUS_SUCCESS,
      payload: response.data,
    });

    yield put({
      type: PRIVACYPOLICY_FETCH_REQUEST,
    });

    if (typeof action.onSuccess === "function") {
      action.onSuccess(response.data);
    }
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_STATUS_FAILURE,
      payload: getErrorMessage(error),
    });

    if (typeof action.onFailure === "function") {
      action.onFailure(error);
    }
  }
}

// ==========================================
// DELETE SELECTED POLICY SECTION
// ==========================================

function* handleDeleteSection(action) {
  try {
    const sectionId =
      action.payload?.sectionId ??
      action.payload?.key ??
      action.payload;

    if (sectionId == null || sectionId === "") {
      throw new Error("Section ID is required");
    }

    const currentResponse = yield call(
      fetchPrivacyApi
    );

    const currentPage = extractPage(
      currentResponse.data
    );

    if (!currentPage) {
      throw new Error(
        "Privacy Policy document not found"
      );
    }

    const existingSections = Array.isArray(
      currentPage.content?.sections
    )
      ? currentPage.content.sections
      : Array.isArray(currentPage.sections)
      ? currentPage.sections
      : [];

    const updatedSections = existingSections.filter(
      (section) => {
        const currentId =
          section.key ??
          section.sectionId ??
          section.id ??
          section._id;

        return (
          String(currentId) !== String(sectionId)
        );
      }
    );

    if (
      updatedSections.length ===
      existingSections.length
    ) {
      throw new Error(
        "Selected section not found"
      );
    }

    const existingContent =
      currentPage.content &&
      typeof currentPage.content === "object" &&
      !Array.isArray(currentPage.content)
        ? currentPage.content
        : {};

    const intro =
      existingContent.intro ??
      currentPage.intro ??
      "";

    const contact =
      existingContent.contact ??
      currentPage.contact ?? {
        email: "",
        address: "",
      };

    const payload = {
      title:
        currentPage.title || "Privacy Policy",

      slug:
        currentPage.slug || "privacy-policy",

      language:
        currentPage.language || "en",

      // Preserve current status
      status:
        currentPage.status || "draft",

      intro,
      sections: updatedSections,
      contact,

      effectiveAt:
        currentPage.effectiveAt || null,

      content: {
        ...existingContent,
        intro,
        sections: updatedSections,
        contact,
      },

      seo: currentPage.seo || {},

      visibility:
        currentPage.visibility || {},

      changeNote:
        "Removed Privacy Policy section",
    };

    const response = yield call(
      savePrivacyApi,
      payload
    );

    yield put({
      type: PRIVACYPOLICY_DELETE_SECTION_SUCCESS,
      payload: response.data,
    });

    yield put({
      type: PRIVACYPOLICY_FETCH_REQUEST,
    });

    yield put({
      type: PRIVACYPOLICY_SECTIONS_REQUEST,
    });

    yield put({
      type: PRIVACYPOLICY_REVISIONS_REQUEST,
    });

    if (typeof action.onSuccess === "function") {
      action.onSuccess(response.data);
    }
  } catch (error) {
    yield put({
      type: PRIVACYPOLICY_DELETE_SECTION_FAILURE,
      payload: getErrorMessage(error),
    });
  }
}

// ==========================================
// WATCHER SAGA
// ==========================================

export default function* PrivacypolicySaga() {
  yield all([
    takeLatest(
      PRIVACYPOLICY_FETCH_REQUEST,
      handleFetchPrivacy
    ),

    takeLatest(
      PRIVACYPOLICY_INFO_REQUEST,
      handleFetchInfo
    ),

    takeLatest(
      PRIVACYPOLICY_SECTIONS_REQUEST,
      handleFetchSections
    ),

    takeLatest(
      PRIVACYPOLICY_SAVE_REQUEST,
      handleSavePrivacy
    ),

    takeLatest(
      PRIVACYPOLICY_PUBLISH_REQUEST,
      handlePublishPrivacy
    ),

    takeLatest(
      PRIVACYPOLICY_REVISIONS_REQUEST,
      handleFetchRevisions
    ),

    takeLatest(
      PRIVACYPOLICY_RESTORE_REQUEST,
      handleRestorePrivacy
    ),

    takeLatest(
      PRIVACYPOLICY_STATUS_REQUEST,
      handleUpdateStatus
    ),

    takeLatest(
      PRIVACYPOLICY_DELETE_SECTION_REQUEST,
      handleDeleteSection
    ),
  ]);
}
