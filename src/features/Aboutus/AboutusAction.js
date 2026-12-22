
import {
  ABOUTUS_FETCH_REQUEST,
  ABOUTUS_FETCH_SUCCESS,
  ABOUTUS_FETCH_FAILURE,
  ABOUTUS_ADD_REQUEST,
  ABOUTUS_ADD_SUCCESS,
  ABOUTUS_ADD_FAILURE,
  ABOUTUS_EDIT_REQUEST,
  ABOUTUS_EDIT_SUCCESS,
  ABOUTUS_EDIT_FAILURE,
  ABOUTUS_EDIT_RESET,
  ABOUTUS_DELETE_REQUEST,
  ABOUTUS_DELETE_SUCCESS,
  ABOUTUS_DELETE_FAILURE,
  ABOUTUS_DELETE_RESET,
  ABOUTUS_PUBLISH_REQUEST,
  ABOUTUS_PUBLISH_SUCCESS,
  ABOUTUS_PUBLISH_FAILURE,
  ABOUTUS_PUBLISH_RESET,
  ABOUTUS_DRAFT_REQUEST,
  ABOUTUS_DRAFT_SUCCESS,
  ABOUTUS_DRAFT_FAILURE,
  ABOUTUS_DRAFT_RESET,
} from "./AboutusType";

// GET
export const aboutusFetchRequest = () => ({
  type: ABOUTUS_FETCH_REQUEST,
});

export const aboutusFetchSuccess = (data) => ({
  type: ABOUTUS_FETCH_SUCCESS,
  payload: data,
});

export const aboutusFetchFailure = (error) => ({
  type: ABOUTUS_FETCH_FAILURE,
  payload: error,
});

// ADD
export const aboutusAddRequest = (data) => ({
  type: ABOUTUS_ADD_REQUEST,
  payload: data,
});

export const aboutusAddSuccess = (data) => ({
  type: ABOUTUS_ADD_SUCCESS,
  payload: data,
});

export const aboutusAddFailure = (error) => ({
  type: ABOUTUS_ADD_FAILURE,
  payload: error,
});

// EDIT
export const aboutusEditRequest = (payload) => ({
  type: ABOUTUS_EDIT_REQUEST,
  payload,
});

export const aboutusEditSuccess = (data) => ({
  type: ABOUTUS_EDIT_SUCCESS,
  payload: data,
});

export const aboutusEditFailure = (error) => ({
  type: ABOUTUS_EDIT_FAILURE,
  payload: error,
});

export const aboutusEditReset = () => ({
  type: ABOUTUS_EDIT_RESET,
});

// DELETE
export const aboutusDeleteRequest = (section_heading) => ({
  type: ABOUTUS_DELETE_REQUEST,
  payload: { section_heading },
});

export const aboutusDeleteSuccess = (data) => ({
  type: ABOUTUS_DELETE_SUCCESS,
  payload: data,
});

export const aboutusDeleteFailure = (error) => ({
  type: ABOUTUS_DELETE_FAILURE,
  payload: error,
});

export const aboutusDeleteReset = () => ({
  type: ABOUTUS_DELETE_RESET,
});

// PUBLISH
export const aboutusPublishRequest = (payload) => ({
  type: ABOUTUS_PUBLISH_REQUEST,
  payload,
});

export const aboutusPublishSuccess = (data) => ({
  type: ABOUTUS_PUBLISH_SUCCESS,
  payload: data,
});

export const aboutusPublishFailure = (error) => ({
  type: ABOUTUS_PUBLISH_FAILURE,
  payload: error,
});

export const aboutusPublishReset = () => ({
  type: ABOUTUS_PUBLISH_RESET,
});

// SAVE DRAFT
export const aboutusDraftRequest = (payload) => ({
  type: ABOUTUS_DRAFT_REQUEST,
  payload,
});

export const aboutusDraftSuccess = (data) => ({
  type: ABOUTUS_DRAFT_SUCCESS,
  payload: data,
});

export const aboutusDraftFailure = (error) => ({
  type: ABOUTUS_DRAFT_FAILURE,
  payload: error,
});

export const aboutusDraftReset = () => ({
  type: ABOUTUS_DRAFT_RESET,
});
