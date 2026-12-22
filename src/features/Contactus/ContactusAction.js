
import {
  CONTACTUS_FETCH_REQUEST,
  CONTACTUS_FETCH_SUCCESS,
  CONTACTUS_FETCH_FAILURE,

  CONTACTUS_ADD_REQUEST,
  CONTACTUS_ADD_SUCCESS,
  CONTACTUS_ADD_FAILURE,
  CONTACTUS_ADD_RESET,

  CONTACTUS_EDIT_REQUEST,
  CONTACTUS_EDIT_SUCCESS,
  CONTACTUS_EDIT_FAILURE,
  CONTACTUS_EDIT_RESET,

  CONTACTUS_SECTION_EDIT_REQUEST,
  CONTACTUS_SECTION_EDIT_SUCCESS,
  CONTACTUS_SECTION_EDIT_FAILURE,
  CONTACTUS_SECTION_EDIT_RESET,

  CONTACTUS_SECTION_DELETE_REQUEST,
  CONTACTUS_SECTION_DELETE_SUCCESS,
  CONTACTUS_SECTION_DELETE_FAILURE,
  CONTACTUS_SECTION_DELETE_RESET,

  CONTACTUS_STATUS_REQUEST,
  CONTACTUS_STATUS_SUCCESS,
  CONTACTUS_STATUS_FAILURE,
  CONTACTUS_STATUS_RESET,

  CONTACTUS_PUBLISH_REQUEST,
  CONTACTUS_PUBLISH_SUCCESS,
  CONTACTUS_PUBLISH_FAILURE,
  CONTACTUS_PUBLISH_RESET,
} from "./ContactusType";

// ======================================
// GET - EXISTING
// ======================================

export const contactusFetchRequest = () => ({
  type: CONTACTUS_FETCH_REQUEST,
});

export const contactusFetchSuccess = (payload) => ({
  type: CONTACTUS_FETCH_SUCCESS,
  payload,
});

export const contactusFetchFailure = (error) => ({
  type: CONTACTUS_FETCH_FAILURE,
  payload: error,
});

// ======================================
// ADD - EXISTING
// ======================================

export const contactusAddRequest = (payload) => ({
  type: CONTACTUS_ADD_REQUEST,
  payload,
});

export const contactusAddSuccess = (payload) => ({
  type: CONTACTUS_ADD_SUCCESS,
  payload,
});

export const contactusAddFailure = (error) => ({
  type: CONTACTUS_ADD_FAILURE,
  payload: error,
});

export const contactusAddReset = () => ({
  type: CONTACTUS_ADD_RESET,
});

// ======================================
// TABLE EDIT - EXISTING
// ======================================

export const contactusEditRequest = (payload) => ({
  type: CONTACTUS_EDIT_REQUEST,
  payload,
});

export const contactusEditSuccess = (payload) => ({
  type: CONTACTUS_EDIT_SUCCESS,
  payload,
});

export const contactusEditFailure = (error) => ({
  type: CONTACTUS_EDIT_FAILURE,
  payload: error,
});

export const contactusEditReset = () => ({
  type: CONTACTUS_EDIT_RESET,
});

// ======================================
// SECTION PATCH - EXISTING
// ======================================

export const contactusSectionEditRequest = (payload) => ({
  type: CONTACTUS_SECTION_EDIT_REQUEST,
  payload,
});

export const contactusSectionEditSuccess = (payload) => ({
  type: CONTACTUS_SECTION_EDIT_SUCCESS,
  payload,
});

export const contactusSectionEditFailure = (error) => ({
  type: CONTACTUS_SECTION_EDIT_FAILURE,
  payload: error,
});

export const contactusSectionEditReset = () => ({
  type: CONTACTUS_SECTION_EDIT_RESET,
});

// ======================================
// SECTION DELETE - EXISTING
// ======================================

export const contactusSectionDeleteRequest = (sectionName) => ({
  type: CONTACTUS_SECTION_DELETE_REQUEST,
  payload: sectionName,
});

export const contactusSectionDeleteSuccess = (payload) => ({
  type: CONTACTUS_SECTION_DELETE_SUCCESS,
  payload,
});

export const contactusSectionDeleteFailure = (error) => ({
  type: CONTACTUS_SECTION_DELETE_FAILURE,
  payload: error,
});

export const contactusSectionDeleteReset = () => ({
  type: CONTACTUS_SECTION_DELETE_RESET,
});

// ======================================
// SAVE AS DRAFT - NEW
// ======================================

export const contactusStatusRequest = (payload) => ({
  type: CONTACTUS_STATUS_REQUEST,
  payload,
});

export const contactusStatusSuccess = (payload) => ({
  type: CONTACTUS_STATUS_SUCCESS,
  payload,
});

export const contactusStatusFailure = (error) => ({
  type: CONTACTUS_STATUS_FAILURE,
  payload: error,
});

export const contactusStatusReset = () => ({
  type: CONTACTUS_STATUS_RESET,
});

// ======================================
// PUBLISH - NEW
// ======================================

export const contactusPublishRequest = (payload) => ({
  type: CONTACTUS_PUBLISH_REQUEST,
  payload,
});

export const contactusPublishSuccess = (payload) => ({
  type: CONTACTUS_PUBLISH_SUCCESS,
  payload,
});

export const contactusPublishFailure = (error) => ({
  type: CONTACTUS_PUBLISH_FAILURE,
  payload: error,
});

export const contactusPublishReset = () => ({
  type: CONTACTUS_PUBLISH_RESET,
});
