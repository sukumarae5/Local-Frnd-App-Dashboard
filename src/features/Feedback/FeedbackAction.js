import * as types from "./FeedbackType";

// GET ALL
export const feedbackFetchRequest = () => ({
  type: types.FEEDBACK_FETCH_REQUEST,
});

export const feedbackFetchSuccess = (data) => ({
  type: types.FEEDBACK_FETCH_SUCCESS,
  payload: data,
});

export const feedbackFetchFailure = (error) => ({
  type: types.FEEDBACK_FETCH_FAILURE,
  payload: error,
});

// GET BY ID
export const feedbackGetByIdRequest = (feedbackId) => ({
  type: types.FEEDBACK_GET_BY_ID_REQUEST,
  payload: feedbackId,
});

export const feedbackGetByIdSuccess = (data) => ({
  type: types.FEEDBACK_GET_BY_ID_SUCCESS,
  payload: data,
});

export const feedbackGetByIdFailure = (error) => ({
  type: types.FEEDBACK_GET_BY_ID_FAILURE,
  payload: error,
});

// CREATE
export const feedbackCreateRequest = (payload) => ({
  type: types.FEEDBACK_CREATE_REQUEST,
  payload,
});

export const feedbackCreateSuccess = (data) => ({
  type: types.FEEDBACK_CREATE_SUCCESS,
  payload: data,
});

export const feedbackCreateFailure = (error) => ({
  type: types.FEEDBACK_CREATE_FAILURE,
  payload: error,
});

// UPDATE STATUS
export const feedbackStatusRequest = (feedbackId, data) => ({
  type: types.FEEDBACK_STATUS_REQUEST,
  payload: { feedbackId, data },
});

export const feedbackStatusSuccess = (data) => ({
  type: types.FEEDBACK_STATUS_SUCCESS,
  payload: data,
});

export const feedbackStatusFailure = (error) => ({
  type: types.FEEDBACK_STATUS_FAILURE,
  payload: error,
});

// ASSIGN ADMIN
export const feedbackAssignRequest = (feedbackId, data) => ({
  type: types.FEEDBACK_ASSIGN_REQUEST,
  payload: { feedbackId, data },
});

export const feedbackAssignSuccess = (data) => ({
  type: types.FEEDBACK_ASSIGN_SUCCESS,
  payload: data,
});

export const feedbackAssignFailure = (error) => ({
  type: types.FEEDBACK_ASSIGN_FAILURE,
  payload: error,
});

// SET PRIORITY
export const feedbackPriorityRequest = (feedbackId, data) => ({
  type: types.FEEDBACK_PRIORITY_REQUEST,
  payload: { feedbackId, data },
});

export const feedbackPrioritySuccess = (data) => ({
  type: types.FEEDBACK_PRIORITY_SUCCESS,
  payload: data,
});

export const feedbackPriorityFailure = (error) => ({
  type: types.FEEDBACK_PRIORITY_FAILURE,
  payload: error,
});

export const feedbackClearError = () => ({
  type: types.FEEDBACK_CLEAR_ERROR,
});

export const feedbackClearSuccess = () => ({
  type: types.FEEDBACK_CLEAR_SUCCESS,
});