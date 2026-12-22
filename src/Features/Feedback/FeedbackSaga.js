
import {
  all,
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  FEEDBACK_GET_ALL,
  FEEDBACK_GET_BY_ID,
  FEEDBACK_CREATE,
  FEEDBACK_UPDATE_STATUS,
  FEEDBACK_ASSIGN,
  FEEDBACK_PRIORITY,
} from "../../Api/FeedbackApi";

import * as types from "./FeedbackType";
import * as actions from "./FeedbackAction";

const getAdminToken = () =>
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token") ||
  "";

const getAuthConfig = () => {
  const token = getAdminToken();

  return {
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },
  };
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong";

// API FUNCTIONS

const getAllFeedbackApi = () =>
  axios.get(FEEDBACK_GET_ALL, getAuthConfig());

const getFeedbackByIdApi = (feedbackId) =>
  axios.get(
    FEEDBACK_GET_BY_ID(feedbackId),
    getAuthConfig()
  );

const createFeedbackApi = (payload) =>
  axios.post(
    FEEDBACK_CREATE,
    {
      userId: Number(payload.userId),
      type: payload.type,
      subject: payload.subject,
      message: payload.message,
      category: payload.category,
      rating: Number(payload.rating),
    },
    getAuthConfig()
  );

const updateFeedbackStatusApi = (feedbackId, data) =>
  axios.patch(
    FEEDBACK_UPDATE_STATUS(feedbackId),
    {
      status: data.status,
      resolutionNote: data.resolutionNote,
    },
    getAuthConfig()
  );

const assignFeedbackApi = (feedbackId, data) =>
  axios.patch(
    FEEDBACK_ASSIGN(feedbackId),
    {
      assignedToId: Number(data.assignedToId),
    },
    getAuthConfig()
  );

const updateFeedbackPriorityApi = (feedbackId, data) =>
  axios.patch(
    FEEDBACK_PRIORITY(feedbackId),
    {
      priority: data.priority,
    },
    getAuthConfig()
  );

// GET ALL FEEDBACK

function* handleFetchFeedback() {
  try {
    const response = yield call(getAllFeedbackApi);

    yield put(
      actions.feedbackFetchSuccess(response.data)
    );
  } catch (error) {
    yield put(
      actions.feedbackFetchFailure(
        getErrorMessage(error)
      )
    );
  }
}

// GET FEEDBACK BY ID

function* handleGetFeedbackById(action) {
  try {
    const response = yield call(
      getFeedbackByIdApi,
      action.payload
    );

    yield put(
      actions.feedbackGetByIdSuccess(response.data)
    );
  } catch (error) {
    yield put(
      actions.feedbackGetByIdFailure(
        getErrorMessage(error)
      )
    );
  }
}

// CREATE FEEDBACK

function* handleCreateFeedback(action) {
  try {
    const response = yield call(
      createFeedbackApi,
      action.payload
    );

    // Refresh table after creation.
    try {
      const listResponse = yield call(getAllFeedbackApi);

      yield put(
        actions.feedbackFetchSuccess(listResponse.data)
      );
    } catch (refreshError) {
      yield put(
        actions.feedbackFetchFailure(
          `Feedback saved, but refreshing the table failed: ${getErrorMessage(
            refreshError
          )}`
        )
      );
    }

    yield put(
      actions.feedbackCreateSuccess(response.data)
    );
  } catch (error) {
    yield put(
      actions.feedbackCreateFailure(
        getErrorMessage(error)
      )
    );
  }
}

// UPDATE FEEDBACK STATUS

function* handleUpdateFeedbackStatus(action) {
  const { feedbackId, data } = action.payload;

  try {
    const payload = {
      status: data.status,
      resolutionNote: data.resolutionNote,
    };

    const response = yield call(
      updateFeedbackStatusApi,
      feedbackId,
      payload
    );

    yield put(
      actions.feedbackStatusSuccess({
        feedbackId,
        data: payload,
        response: response.data,
      })
    );

    // Do not refetch here.
    // FeedbackEditfrom handles the alert and refresh.
  } catch (error) {
    yield put(
      actions.feedbackStatusFailure(
        getErrorMessage(error)
      )
    );
  }
}

// ASSIGN FEEDBACK

function* handleAssignFeedback(action) {
  const { feedbackId, data } = action.payload;

  try {
    const response = yield call(
      assignFeedbackApi,
      feedbackId,
      data
    );

    yield put(
      actions.feedbackAssignSuccess({
        feedbackId,
        data,
        response: response.data,
      })
    );
  } catch (error) {
    yield put(
      actions.feedbackAssignFailure(
        getErrorMessage(error)
      )
    );
  }
}

// UPDATE PRIORITY

function* handleUpdateFeedbackPriority(action) {
  const { feedbackId, data } = action.payload;

  try {
    const response = yield call(
      updateFeedbackPriorityApi,
      feedbackId,
      data
    );

    yield put(
      actions.feedbackPrioritySuccess({
        feedbackId,
        data,
        response: response.data,
      })
    );
  } catch (error) {
    yield put(
      actions.feedbackPriorityFailure(
        getErrorMessage(error)
      )
    );
  }
}

// ROOT FEEDBACK SAGA

export default function* FeedbackSaga() {
  yield all([
    takeLatest(
      types.FEEDBACK_FETCH_REQUEST,
      handleFetchFeedback
    ),
    takeLatest(
      types.FEEDBACK_GET_BY_ID_REQUEST,
      handleGetFeedbackById
    ),
    takeLatest(
      types.FEEDBACK_CREATE_REQUEST,
      handleCreateFeedback
    ),
    takeLatest(
      types.FEEDBACK_STATUS_REQUEST,
      handleUpdateFeedbackStatus
    ),
    takeLatest(
      types.FEEDBACK_ASSIGN_REQUEST,
      handleAssignFeedback
    ),
    takeLatest(
      types.FEEDBACK_PRIORITY_REQUEST,
      handleUpdateFeedbackPriority
    ),
  ]);
}
