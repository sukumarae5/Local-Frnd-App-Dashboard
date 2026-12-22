
import { call, put, takeLatest } from "redux-saga/effects";
import axios from "axios";

import {
  ABOUTUS,
  ADDABOUTUS,
  EDITABOUTUS,
  DELETEABOUTUS,
  PUBLISHABOUTUS,
  DRAFTABOUTUS,
} from "../../Api/AboutApi";

import {
  ABOUTUS_FETCH_REQUEST,
  ABOUTUS_ADD_REQUEST,
  ABOUTUS_EDIT_REQUEST,
  ABOUTUS_DELETE_REQUEST,
  ABOUTUS_PUBLISH_REQUEST,
  ABOUTUS_DRAFT_REQUEST,
} from "./AboutusType";

import {
  aboutusFetchSuccess,
  aboutusFetchFailure,
  aboutusAddSuccess,
  aboutusAddFailure,
  aboutusEditSuccess,
  aboutusEditFailure,
  aboutusDeleteSuccess,
  aboutusDeleteFailure,
  aboutusPublishSuccess,
  aboutusPublishFailure,
  aboutusDraftSuccess,
  aboutusDraftFailure,
} from "./AboutusAction";

// ==========================================
// API FUNCTIONS
// ==========================================

// GET
const fetchAboutusApi = () => axios.get(ABOUTUS);

// ADD - PUT
const addAboutusApi = (payload) =>
  axios.put(ADDABOUTUS, payload);

// EDIT - PATCH
const editAboutusApi = ({ section_heading, data }) => {
  if (
    typeof section_heading !== "string" ||
    !section_heading.trim()
  ) {
    throw new Error("Selected section name is required");
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Updated section data is required");
  }

  const updatedData = {
    heading: data.heading,
    body: data.body,
    subheadings: Array.isArray(data.subheadings)
      ? data.subheadings.map((sub) => ({
          heading: sub.heading,
          body: sub.body,
        }))
      : [],
  };

  const payload = { data: updatedData };

  const url = `${EDITABOUTUS}${encodeURIComponent(
    section_heading.trim()
  )}/`;

  console.log("ABOUT US PATCH URL:", url);
  console.log("ABOUT US PATCH Payload:", payload);

  return axios.patch(url, payload);
};

// DELETE
const deleteAboutusApi = (section_heading) => {
  if (
    typeof section_heading !== "string" ||
    !section_heading.trim()
  ) {
    throw new Error("Selected section name is required");
  }

  const url = `${DELETEABOUTUS.replace(/\/+$/, "")}/${encodeURIComponent(
    section_heading.trim()
  )}/`;

  return axios.delete(url);
};

// PUBLISH - POST
const publishAboutusApi = (payload) =>
  axios.post(PUBLISHABOUTUS, payload);

// SAVE DRAFT - PATCH
// Change to axios.put or axios.post if required by backend.
const draftAboutusApi = (payload) =>
  axios.patch(DRAFTABOUTUS, payload);

// ==========================================
// ERROR HELPER
// ==========================================

const getErrorMessage = (error, fallback) => {
  const responseData = error.response?.data;

  return (
    responseData?.message ||
    (typeof responseData?.detail === "string"
      ? responseData.detail
      : null) ||
    error.message ||
    fallback
  );
};

// ==========================================
// GET SAGA
// ==========================================

function* handleFetchAboutus() {
  try {
    const response = yield call(fetchAboutusApi);

    console.log("About Us GET Response:", response.data);

    yield put(aboutusFetchSuccess(response.data));
  } catch (error) {
    console.error("About Us GET Error:", error);

    yield put(
      aboutusFetchFailure(
        getErrorMessage(error, "Failed to fetch About Us data")
      )
    );
  }
}

// ==========================================
// ADD SAGA
// ==========================================

function* handleAddAboutus(action) {
  try {
    const response = yield call(
      addAboutusApi,
      action.payload
    );

    if (response.data?.success === false) {
      throw new Error(
        response.data?.message ||
        "Failed to add About Us data"
      );
    }

    yield put(aboutusAddSuccess(response.data));
  } catch (error) {
    console.error("About Us ADD Error:", error);

    yield put(
      aboutusAddFailure(
        getErrorMessage(error, "Failed to add About Us data")
      )
    );
  }
}

// ==========================================
// EDIT SAGA
// ==========================================

function* handleEditAboutus(action) {
  try {
    const { section_heading, data } = action.payload || {};

    if (
      typeof section_heading !== "string" ||
      !section_heading.trim()
    ) {
      throw new Error("Selected section name is required");
    }

    if (!data || typeof data !== "object") {
      throw new Error("Updated About Us form data is required");
    }

    if (
      typeof data.heading !== "string" ||
      !data.heading.trim()
    ) {
      throw new Error("Updated heading is required");
    }

    const response = yield call(editAboutusApi, {
      section_heading: section_heading.trim(),
      data,
    });

    if (response.data?.success === false) {
      const backendError = new Error(
        response.data?.message ||
        "Failed to update About Us section"
      );

      backendError.details = response.data?.details;
      throw backendError;
    }

    yield put(aboutusEditSuccess(response.data));
  } catch (error) {
    const responseData = error.response?.data;

    const errorDetails = Array.isArray(
      responseData?.details || error.details
    )
      ? responseData?.details || error.details
      : [];

    const errorMessage = getErrorMessage(
      error,
      "Failed to update About Us section"
    );

    const message = errorDetails.length
      ? `${errorMessage}: ${errorDetails
          .map((detail) =>
            typeof detail === "string"
              ? detail
              : JSON.stringify(detail)
          )
          .join(", ")}`
      : errorMessage;

    yield put(aboutusEditFailure(message));
  }
}

// ==========================================
// DELETE SAGA
// ==========================================

function* handleDeleteAboutus(action) {
  try {
    const { section_heading } = action.payload || {};

    if (
      typeof section_heading !== "string" ||
      !section_heading.trim()
    ) {
      throw new Error("Selected section name is required");
    }

    const response = yield call(
      deleteAboutusApi,
      section_heading
    );

    if (response.data?.success === false) {
      throw new Error(
        response.data?.message ||
        response.data?.detail ||
        "Failed to delete About Us section"
      );
    }

    yield put(aboutusDeleteSuccess(response.data));
  } catch (error) {
    console.error("About Us DELETE Error:", error);

    yield put(
      aboutusDeleteFailure(
        getErrorMessage(error, "Failed to delete About Us section")
      )
    );
  }
}

// ==========================================
// PUBLISH SAGA - POST
// ==========================================

function* handlePublishAboutus(action) {
  try {
    const { language, changeNote } = action.payload || {};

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

    const payload = {
      language,
      changeNote,
    };

    console.log("ABOUT US PUBLISH Payload:", payload);

    const response = yield call(
      publishAboutusApi,
      payload
    );

    if (response.data?.success === false) {
      throw new Error(
        response.data?.message ||
        "Failed to publish About Us"
      );
    }

    yield put(aboutusPublishSuccess(response.data));
  } catch (error) {
    console.error("About Us PUBLISH Error:", error);

    yield put(
      aboutusPublishFailure(
        getErrorMessage(error, "Failed to publish About Us")
      )
    );
  }
}

// ==========================================
// SAVE DRAFT SAGA - PATCH
// ==========================================

function* handleDraftAboutus(action) {
  try {
    const { language } = action.payload || {};

    if (
      typeof language !== "string" ||
      !language.trim()
    ) {
      throw new Error("Language is required");
    }

    const payload = {
      language: language.trim(),
      status: "draft",
    };

    console.log("========== SAVE ABOUT US DRAFT ==========");
    console.log("PATCH URL:", DRAFTABOUTUS);
    console.log("Payload:", payload);

    const response = yield call(
      draftAboutusApi,
      payload
    );

    console.log("About Us Draft Response:", response.data);

    if (response.data?.success === false) {
      throw new Error(
        response.data?.message ||
        response.data?.detail ||
        "Failed to save About Us draft"
      );
    }

    yield put(aboutusDraftSuccess(response.data));
  } catch (error) {
    console.error("About Us DRAFT Error:", error);

    yield put(
      aboutusDraftFailure(
        getErrorMessage(error, "Failed to save About Us draft")
      )
    );
  }
}

// ==========================================
// ROOT ABOUT US SAGA
// KEEP SAME NAME
// ==========================================

export default function* AboutusSaga() {
  yield takeLatest(
    ABOUTUS_FETCH_REQUEST,
    handleFetchAboutus
  );

  yield takeLatest(
    ABOUTUS_ADD_REQUEST,
    handleAddAboutus
  );

  yield takeLatest(
    ABOUTUS_EDIT_REQUEST,
    handleEditAboutus
  );

  yield takeLatest(
    ABOUTUS_DELETE_REQUEST,
    handleDeleteAboutus
  );

  yield takeLatest(
    ABOUTUS_PUBLISH_REQUEST,
    handlePublishAboutus
  );

  yield takeLatest(
    ABOUTUS_DRAFT_REQUEST,
    handleDraftAboutus
  );
}
