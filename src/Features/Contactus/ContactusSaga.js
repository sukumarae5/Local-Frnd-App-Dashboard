
import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  CONTACTUS,
  ADDCONTACTUS,
  EDITCONTACTUS,
  SECTIONEDITCONTACTUS,
  DELETECONTACTUS,
  CONTACTUS_STATUS,
  CONTACTUS_PUBLISH,
} from "../../Api/ContactusApi";

import {
  CONTACTUS_FETCH_REQUEST,
  CONTACTUS_ADD_REQUEST,
  CONTACTUS_EDIT_REQUEST,
  CONTACTUS_SECTION_EDIT_REQUEST,
  CONTACTUS_SECTION_DELETE_REQUEST,
  CONTACTUS_STATUS_REQUEST,
  CONTACTUS_PUBLISH_REQUEST,
} from "./ContactusType";

import {
  contactusFetchSuccess,
  contactusFetchFailure,
  contactusAddSuccess,
  contactusAddFailure,
  contactusEditSuccess,
  contactusEditFailure,
  contactusSectionEditSuccess,
  contactusSectionEditFailure,
  contactusSectionDeleteSuccess,
  contactusSectionDeleteFailure,
  contactusStatusSuccess,
  contactusStatusFailure,
  contactusPublishSuccess,
  contactusPublishFailure,
} from "./ContactusAction";

// ========================================
// EXISTING VALID SECTION NAMES
// ========================================

const VALID_SECTION_NAMES = [
  "phone",
  "social",
  "address",
  "heading",
  "description",
  "supportTopics",
];

// ========================================
// EXISTING SECTION VALIDATION
// ========================================

const validateSectionName = (sectionName) => {
  if (
    typeof sectionName !== "string" ||
    !sectionName.trim()
  ) {
    throw new Error("Section name is required");
  }

  const exactName = sectionName.trim();

  if (!VALID_SECTION_NAMES.includes(exactName)) {
    throw new Error(
      `Invalid section name: "${exactName}". ` +
      `Allowed sections: ${VALID_SECTION_NAMES.join(", ")}`
    );
  }

  return exactName;
};

// ========================================
// GET CONTACT US API
// ========================================

const fetchContactusApi = () =>
  axios.get(CONTACTUS, {
    headers: {
      "Content-Type": "application/json",
    },
  });

// ========================================
// EXISTING ADD API
// ========================================

const addContactusApi = (payload) =>
  axios.put(ADDCONTACTUS, payload, {
    headers: {
      "Content-Type": "application/json",
    },
  });

// ========================================
// EXISTING TABLE EDIT API
// ========================================

const editContactusApi = (payload) =>
  axios.put(EDITCONTACTUS, payload, {
    headers: {
      "Content-Type": "application/json",
    },
  });

// ========================================
// EXISTING SECTION PATCH API
// ========================================

const sectionEditContactusApi = ({
  sectionName,
  data,
}) => {
  const exactSectionName =
    validateSectionName(sectionName);

  if (data === undefined || data === null) {
    throw new Error(
      `Data is required for "${exactSectionName}"`
    );
  }

  const url =
    `${SECTIONEDITCONTACTUS}${encodeURIComponent(
      exactSectionName
    )}`;

  const body = { data };

  console.log("Section PATCH:", {
    url,
    sectionName: exactSectionName,
    body,
  });

  return axios.patch(url, body, {
    headers: {
      "Content-Type": "application/json",
    },
  });
};

// ========================================
// EXISTING SECTION DELETE API
// ========================================

const sectionDeleteContactusApi = (sectionName) => {
  const exactSectionName =
    validateSectionName(sectionName);

  const url =
    `${DELETECONTACTUS}${encodeURIComponent(
      exactSectionName
    )}`;

  console.log("Section DELETE:", {
    url,
    sectionName: exactSectionName,
  });

  return axios.delete(url, {
    headers: {
      "Content-Type": "application/json",
    },
  });
};

// ========================================
// NEW STATUS PATCH API
// ========================================

const updateContactusStatusApi = (payload) => {
  const language = payload?.language;

  if (
    typeof language !== "string" ||
    !language.trim()
  ) {
    throw new Error("Language is required");
  }

  const body = {
    language: language.trim(),
    status: "draft",
  };

  console.log("Contact Us Draft PATCH:", {
    url: CONTACTUS_STATUS,
    body,
  });

  return axios.patch(CONTACTUS_STATUS, body, {
    headers: {
      "Content-Type": "application/json",
    },
  });
};

// ========================================
// NEW PUBLISH POST API
// ========================================

const publishContactusApi = (payload) => {
  const language = payload?.language;
  const changeNote = payload?.changeNote;

  if (
    typeof language !== "string" ||
    !language.trim()
  ) {
    throw new Error("Language is required");
  }

  if (
    typeof changeNote !== "string" ||
    !changeNote.trim()
  ) {
    throw new Error("Change note is required");
  }

  const body = {
    language: language.trim(),
    changeNote: changeNote.trim(),
  };

  console.log("Contact Us Publish POST:", {
    url: CONTACTUS_PUBLISH,
    body,
  });

  // Use the existing authenticated Axios
  // configuration for the admin token.
  return axios.post(CONTACTUS_PUBLISH, body, {
    headers: {
      "Content-Type": "application/json",
    },
  });
};

// ========================================
// EXISTING GET RESPONSE NORMALIZATION
// ========================================

const normalizeContactusData = (response) => {
  const body = response?.data;

  const data =
    body?.data?.results ??
    body?.data?.items ??
    body?.data?.pages ??
    body?.data?.contact_us ??
    body?.data?.contactUs ??
    body?.data?.records ??
    body?.data ??
    body?.results ??
    body?.items ??
    body?.pages ??
    body?.contact_us ??
    body?.contactUs ??
    body?.records ??
    body;

  if (Array.isArray(data)) {
    return data;
  }

  if (data && typeof data === "object") {
    const nested =
      data.results ??
      data.items ??
      data.pages ??
      data.contact_us ??
      data.contactUs ??
      data.records;

    if (Array.isArray(nested)) {
      return nested;
    }

    if (
      data.id != null ||
      data._id != null ||
      data.slug != null ||
      data.content != null
    ) {
      return [data];
    }
  }

  return [];
};

// ========================================
// BACKEND ERROR HELPER
// ========================================

const getMessage = (error, fallback) => {
  const responseData = error?.response?.data;

  const message =
    responseData?.message ??
    responseData?.detail ??
    error?.message ??
    fallback;

  const mainMessage =
    typeof message === "string"
      ? message
      : JSON.stringify(message);

  const details = responseData?.details;

  if (Array.isArray(details) && details.length > 0) {
    return (
      `${mainMessage}: ` +
      details
        .map((item) =>
          typeof item === "string"
            ? item
            : JSON.stringify(item)
        )
        .join(", ")
    );
  }

  return mainMessage;
};

// ========================================
// APPLICATION RESPONSE VALIDATION
// ========================================

const checkSuccess = (body) => {
  if (
    body?.success === false ||
    body?.status === false
  ) {
    const details = Array.isArray(body?.details)
      ? body.details
          .map((detail) =>
            typeof detail === "string"
              ? detail
              : JSON.stringify(detail)
          )
          .join(", ")
      : "";

    throw new Error(
      [
        body?.message ||
          body?.detail ||
          "Request failed",
        details,
      ]
        .filter(Boolean)
        .join(": ")
    );
  }
};

// ========================================
// GET SAGA - EXISTING
// ========================================

function* handleFetchContactus() {
  try {
    const response = yield call(fetchContactusApi);

    checkSuccess(response.data);

    const records =
      normalizeContactusData(response);

    yield put(
      contactusFetchSuccess(records)
    );
  } catch (error) {
    yield put(
      contactusFetchFailure(
        getMessage(
          error,
          "Failed to fetch Contact Us data"
        )
      )
    );
  }
}

// ========================================
// ADD SAGA - EXISTING
// ========================================

function* handleAddContactus(action) {
  try {
    const response = yield call(
      addContactusApi,
      action.payload
    );

    checkSuccess(response.data);

    yield put(
      contactusAddSuccess({
        response: response.data,
        submitted: action.payload,
      })
    );
  } catch (error) {
    yield put(
      contactusAddFailure(
        getMessage(
          error,
          "Failed to save Contact Us data"
        )
      )
    );
  }
}

// ========================================
// TABLE EDIT SAGA - EXISTING
// ========================================

function* handleEditContactus(action) {
  try {
    const response = yield call(
      editContactusApi,
      action.payload
    );

    checkSuccess(response.data);

    yield put(
      contactusEditSuccess(response.data)
    );
  } catch (error) {
    yield put(
      contactusEditFailure(
        getMessage(
          error,
          "Failed to update Contact Us data"
        )
      )
    );
  }
}

// ========================================
// SECTION PATCH SAGA - EXISTING
// ========================================

function* handleSectionEditContactus(action) {
  try {
    const {
      sectionName,
      data,
    } = action.payload || {};

    const response = yield call(
      sectionEditContactusApi,
      { sectionName, data }
    );

    checkSuccess(response.data);

    yield put(
      contactusSectionEditSuccess(response.data)
    );
  } catch (error) {
    const message = getMessage(
      error,
      "Failed to edit Contact Us section"
    );

    console.error(
      "Section PATCH Error:",
      error.response?.data || message
    );

    yield put(
      contactusSectionEditFailure(message)
    );
  }
}

// ========================================
// SECTION DELETE SAGA - EXISTING
// ========================================

function* handleSectionDeleteContactus(action) {
  try {
    const response = yield call(
      sectionDeleteContactusApi,
      action.payload
    );

    checkSuccess(response.data);

    yield put(
      contactusSectionDeleteSuccess(response.data)
    );
  } catch (error) {
    const message = getMessage(
      error,
      "Failed to delete Contact Us section"
    );

    console.error(
      "Section DELETE Error:",
      error.response?.data || message
    );

    yield put(
      contactusSectionDeleteFailure(message)
    );
  }
}

// ========================================
// NEW STATUS PATCH SAGA
// ========================================

function* handleContactusStatus(action) {
  try {
    const response = yield call(
      updateContactusStatusApi,
      action.payload
    );

    checkSuccess(response.data);

    console.log(
      "Draft status backend response:",
      response.data
    );

    yield put(
      contactusStatusSuccess(response.data)
    );
  } catch (error) {
    const message = getMessage(
      error,
      "Failed to update Contact Us status"
    );

    console.error(
      "Contact Us Status Error:",
      error.response?.data || message
    );

    yield put(
      contactusStatusFailure(message)
    );
  }
}

// ========================================
// NEW PUBLISH POST SAGA
// ========================================

function* handleContactusPublish(action) {
  try {
    const response = yield call(
      publishContactusApi,
      action.payload
    );

    checkSuccess(response.data);

    console.log(
      "Contact Us publish backend response:",
      response.data
    );

    yield put(
      contactusPublishSuccess(response.data)
    );
  } catch (error) {
    const message = getMessage(
      error,
      "Failed to publish Contact Us"
    );

    console.error(
      "Contact Us Publish Error:",
      error.response?.data || message
    );

    yield put(
      contactusPublishFailure(message)
    );
  }
}

// ========================================
// ROOT SAGA
// ORIGINAL FUNCTION NAME PRESERVED
// ========================================

export default function* ContactusSaga() {
  yield takeLatest(
    CONTACTUS_FETCH_REQUEST,
    handleFetchContactus
  );

  yield takeLatest(
    CONTACTUS_ADD_REQUEST,
    handleAddContactus
  );

  yield takeLatest(
    CONTACTUS_EDIT_REQUEST,
    handleEditContactus
  );

  yield takeLatest(
    CONTACTUS_SECTION_EDIT_REQUEST,
    handleSectionEditContactus
  );

  yield takeLatest(
    CONTACTUS_SECTION_DELETE_REQUEST,
    handleSectionDeleteContactus
  );

  // NEW DRAFT WORKFLOW

  yield takeLatest(
    CONTACTUS_STATUS_REQUEST,
    handleContactusStatus
  );

  // NEW PUBLISH WORKFLOW

  yield takeLatest(
    CONTACTUS_PUBLISH_REQUEST,
    handleContactusPublish
  );
}
