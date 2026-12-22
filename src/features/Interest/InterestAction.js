import {
  INTEREST_FETCH_REQUEST,
  INTEREST_FETCH_SUCCESS,
  INTEREST_FETCH_FAILURE,

  INTEREST_ADD_REQUEST,
  INTEREST_ADD_SUCCESS,
  INTEREST_ADD_FAILURE,
  INTEREST_ADD_RESET,

  INTEREST_EDIT_REQUEST,
  INTEREST_EDIT_SUCCESS,
  INTEREST_EDIT_FAILURE,
  INTEREST_EDIT_RESET,

  INTEREST_DELETE_REQUEST,
  INTEREST_DELETE_SUCCESS,
  INTEREST_DELETE_FAILURE,
  INTEREST_DELETE_RESET,

  INTEREST_STATS_REQUEST,
  INTEREST_STATS_SUCCESS,
  INTEREST_STATS_FAILURE,
} from "./InterestType";


// ============================================================
// FETCH
// ============================================================

export const interestFetchRequest = (
  payload = {}
) => ({
  type: INTEREST_FETCH_REQUEST,
  payload,
});


export const interestFetchSuccess = (
  payload
) => ({
  type: INTEREST_FETCH_SUCCESS,
  payload,
});


export const interestFetchFailure = (
  error
) => ({
  type: INTEREST_FETCH_FAILURE,
  payload: error,
});


// ============================================================
// ADD
// ============================================================

export const interestAddRequest = (
  payload
) => ({
  type: INTEREST_ADD_REQUEST,
  payload,
});


export const interestAddSuccess = (
  payload
) => ({
  type: INTEREST_ADD_SUCCESS,
  payload,
});


export const interestAddFailure = (
  error
) => ({
  type: INTEREST_ADD_FAILURE,
  payload: error,
});


export const interestAddReset = () => ({
  type: INTEREST_ADD_RESET,
});


// ============================================================
// EDIT
// ============================================================

export const interestEditRequest = (
  publicId,
  data
) => ({
  type: INTEREST_EDIT_REQUEST,

  payload: {
    publicId,
    data,
  },
});


export const interestEditSuccess = (
  payload
) => ({
  type: INTEREST_EDIT_SUCCESS,
  payload,
});


export const interestEditFailure = (
  error
) => ({
  type: INTEREST_EDIT_FAILURE,
  payload: error,
});


export const interestEditReset = () => ({
  type: INTEREST_EDIT_RESET,
});


// ============================================================
// DELETE
// ============================================================

export const interestDeleteRequest = (
  publicId
) => ({
  type: INTEREST_DELETE_REQUEST,
  payload: publicId,
});


export const interestDeleteSuccess = (
  payload
) => ({
  type: INTEREST_DELETE_SUCCESS,
  payload,
});


export const interestDeleteFailure = (
  error
) => ({
  type: INTEREST_DELETE_FAILURE,
  payload: error,
});


export const interestDeleteReset = () => ({
  type: INTEREST_DELETE_RESET,
});


// ============================================================
// STATS
// ============================================================

export const interestStatsRequest = () => ({
  type: INTEREST_STATS_REQUEST,
});


export const interestStatsSuccess = (
  payload
) => ({
  type: INTEREST_STATS_SUCCESS,
  payload,
});


export const interestStatsFailure = (
  error
) => ({
  type: INTEREST_STATS_FAILURE,
  payload: error,
});