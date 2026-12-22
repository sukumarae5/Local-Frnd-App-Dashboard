
import { call, put, takeLatest } from "redux-saga/effects";
import axios from "axios";

import * as T from "./TermsconditionsType";
import * as API from "../../Api/TermsConditionsApi";

const getError = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong";

// GET ALL TERMS
function* handleFetchTermsconditions() {
  try {
    const response = yield call(
      axios.get,
      API.TERMSCONDITIONS_LIST
    );

    yield put({
      type: T.TERMSCONDITIONS_FETCH_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    yield put({
      type: T.TERMSCONDITIONS_FETCH_FAILURE,
      payload: getError(error),
    });
  }
}

// CREATE / UPDATE TERMS - PUT
function* handleAddTermsconditions(action) {
  try {
    const response = yield call(
      axios.put,
      API.ADDTERMSCONDITIONS,
      action.payload
    );

    yield put({
      type: T.TERMSCONDITIONS_ADD_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    yield put({
      type: T.TERMSCONDITIONS_ADD_FAILURE,
      payload: getError(error),
    });
  }
}

// GET SELECTED LANGUAGE
function* handleDetailTermsconditions(action) {
  try {
    const response = yield call(
      axios.get,
      API.TERMSCONDITIONS,
      {
        params: {
          language: action.payload,
        },
      }
    );

    yield put({
      type: T.TERMSCONDITIONS_DETAIL_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    yield put({
      type: T.TERMSCONDITIONS_DETAIL_FAILURE,
      payload: getError(error),
    });
  }
}

// GET REVISIONS
function* handleRevisionsTermsconditions(action) {
  try {
    const response = yield call(
      axios.get,
      API.TERMSCONDITIONS_REVISIONS,
      {
        params: {
          language: action.payload,
        },
      }
    );

    const body = response.data?.data ?? response.data;

    const revisions = Array.isArray(body)
      ? body
      : body?.items ?? body?.revisions ?? [];

    yield put({
      type: T.TERMSCONDITIONS_REVISIONS_SUCCESS,
      payload: revisions,
    });
  } catch (error) {
    yield put({
      type: T.TERMSCONDITIONS_REVISIONS_FAILURE,
      payload: getError(error),
    });
  }
}

// GET PUBLIC PAGE
function* handlePublicTermsconditions(action) {
  try {
    const response = yield call(
      axios.get,
      API.TERMSCONDITIONS_PUBLIC,
      {
        params: {
          language: action.payload,
        },
      }
    );

    yield put({
      type: T.TERMSCONDITIONS_PUBLIC_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    yield put({
      type: T.TERMSCONDITIONS_PUBLIC_FAILURE,
      payload: getError(error),
    });
  }
}

// PUBLISH / RESTORE / STATUS / INFO / SECTIONS
function* handleMutationTermsconditions(action) {
  const { operation, payload } = action.payload;

  try {
    let response;

    switch (operation) {
      case "publish":
        response = yield call(
          axios.post,
          API.TERMSCONDITIONS_PUBLISH,
          payload
        );
        break;

      case "restore": {
        const { revisionId, language } = payload;

        response = yield call(
          axios.post,
          API.TERMSCONDITIONS_RESTORE(revisionId),
          { language }
        );
        break;
      }

      case "status":
        response = yield call(
          axios.patch,
          API.TERMSCONDITIONS_STATUS,
          payload
        );
        break;

      case "info":
        response = yield call(
          axios.patch,
          API.TERMSCONDITIONS_INFO,
          payload
        );
        break;

      case "sections":
        response = yield call(
          axios.patch,
          API.TERMSCONDITIONS_SECTIONS,
          payload
        );
        break;

      default:
        throw new Error("Unsupported operation");
    }

    yield put({
      type: T.TERMSCONDITIONS_MUTATION_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    yield put({
      type: T.TERMSCONDITIONS_MUTATION_FAILURE,
      payload: getError(error),
    });
  }
}

// DELETE PARTICULAR SECTION
function* handleDeleteTermsconditions(action) {
  try {
    const { language, sectionId } = action.payload;

    if (!language || !sectionId) {
      throw new Error("Language or section ID is missing");
    }

    const response = yield call(
      axios.delete,
      API.TERMSCONDITIONS_DELETE_SECTION(sectionId),
      {
        params: {
          language,
        },
      }
    );

    yield put({
      type: T.TERMSCONDITIONS_DELETE_SUCCESS,
      payload: response.data,
    });

  } catch (error) {
    yield put({
      type: T.TERMSCONDITIONS_DELETE_FAILURE,
      payload: getError(error),
    });
  }
}

// KEEP YOUR ORIGINAL SAGA NAME
export default function* TermsconditionsSaga() {
  yield takeLatest(
    T.TERMSCONDITIONS_FETCH_REQUEST,
    handleFetchTermsconditions
  );

  yield takeLatest(
    T.TERMSCONDITIONS_ADD_REQUEST,
    handleAddTermsconditions
  );

  yield takeLatest(
    T.TERMSCONDITIONS_DETAIL_REQUEST,
    handleDetailTermsconditions
  );

  yield takeLatest(
    T.TERMSCONDITIONS_REVISIONS_REQUEST,
    handleRevisionsTermsconditions
  );

  yield takeLatest(
    T.TERMSCONDITIONS_PUBLIC_REQUEST,
    handlePublicTermsconditions
  );

  yield takeLatest(
    T.TERMSCONDITIONS_MUTATION_REQUEST,
    handleMutationTermsconditions
  );

  // NEW DELETE WATCHER
  yield takeLatest(
    T.TERMSCONDITIONS_DELETE_REQUEST,
    handleDeleteTermsconditions
  );
}
