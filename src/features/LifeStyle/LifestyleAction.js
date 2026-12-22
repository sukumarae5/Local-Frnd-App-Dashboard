import {
  LIFESTYLE_FETCH_REQUEST,
  LIFESTYLE_FETCH_SUCCESS,
  LIFESTYLE_FETCH_FAILURE,

  LIFESTYLE_ADD_REQUEST,
  LIFESTYLE_ADD_SUCCESS,
  LIFESTYLE_ADD_FAILURE,

  LIFESTYLE_UPDATE_REQUEST,
  LIFESTYLE_UPDATE_SUCCESS,
  LIFESTYLE_UPDATE_FAILURE,
  LIFESTYLE_UPDATE_RESET,

  LIFESTYLE_DELETE_REQUEST,
  LIFESTYLE_DELETE_SUCCESS,
  LIFESTYLE_DELETE_FAILURE,
  LIFESTYLE_DELETE_RESET,
} from "./LifestyleType";

// ========================
// FETCH
// ========================

export const lifestyleFetchRequest = () => ({
  type: LIFESTYLE_FETCH_REQUEST,
});

export const lifestyleFetchSuccess = (data) => ({
  type: LIFESTYLE_FETCH_SUCCESS,
  payload: data,
});

export const lifestyleFetchFailure = (error) => ({
  type: LIFESTYLE_FETCH_FAILURE,
  payload: error,
});

// ========================
// ADD
// ========================

export const lifestyleAddRequest = (data) => ({
  type: LIFESTYLE_ADD_REQUEST,
  payload: data,
});

export const lifestyleAddSuccess = (data) => ({
  type: LIFESTYLE_ADD_SUCCESS,
  payload: data,
});

export const lifestyleAddFailure = (error) => ({
  type: LIFESTYLE_ADD_FAILURE,
  payload: error,
});

// ========================
// UPDATE
// ========================

export const lifestyleUpdateRequest = (
  publicId,
  data
) => ({
  type: LIFESTYLE_UPDATE_REQUEST,

  payload: {
    publicId,
    data,
  },
});

export const lifestyleUpdateSuccess = (data) => ({
  type: LIFESTYLE_UPDATE_SUCCESS,
  payload: data,
});

export const lifestyleUpdateFailure = (error) => ({
  type: LIFESTYLE_UPDATE_FAILURE,
  payload: error,
});

export const lifestyleUpdateReset = () => ({
  type: LIFESTYLE_UPDATE_RESET,
});

// ========================
// DELETE
// ========================

export const lifestyleDeleteRequest = (
  publicId
) => ({
  type: LIFESTYLE_DELETE_REQUEST,
  payload: publicId,
});

export const lifestyleDeleteSuccess = (data) => ({
  type: LIFESTYLE_DELETE_SUCCESS,
  payload: data,
});

export const lifestyleDeleteFailure = (error) => ({
  type: LIFESTYLE_DELETE_FAILURE,
  payload: error,
});

export const lifestyleDeleteReset = () => ({
  type: LIFESTYLE_DELETE_RESET,
});