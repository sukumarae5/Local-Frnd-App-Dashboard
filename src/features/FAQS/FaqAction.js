
import {
  FAQ_FETCH_REQUEST,
  FAQ_FETCH_SUCCESS,
  FAQ_FETCH_FAILURE,
  FAQ_ADD_REQUEST,
  FAQ_ADD_SUCCESS,
  FAQ_ADD_FAILURE,
  FAQ_ADD_RESET,
  FAQ_CATEGORY_ADD_REQUEST,
  FAQ_CATEGORY_ADD_SUCCESS,
  FAQ_CATEGORY_ADD_FAILURE,
  FAQ_CATEGORY_ADD_RESET,
  FAQ_EDIT_REQUEST,
  FAQ_EDIT_SUCCESS,
  FAQ_EDIT_FAILURE,
  FAQ_EDIT_RESET,
  FAQ_DELETE_REQUEST,
  FAQ_DELETE_SUCCESS,
  FAQ_DELETE_FAILURE,
  FAQ_DELETE_RESET,
} from "./FaqType";

// GET FAQ
export const faqFetchRequest = () => ({
  type: FAQ_FETCH_REQUEST,
});

export const faqFetchSuccess = (data) => ({
  type: FAQ_FETCH_SUCCESS,
  payload: data,
});

export const faqFetchFailure = (error) => ({
  type: FAQ_FETCH_FAILURE,
  payload: error,
});

// ADD FAQ
export const faqAddRequest = (payload) => ({
  type: FAQ_ADD_REQUEST,
  payload,
});

export const faqAddSuccess = (response) => ({
  type: FAQ_ADD_SUCCESS,
  payload: response,
});

export const faqAddFailure = (error) => ({
  type: FAQ_ADD_FAILURE,
  payload: error,
});

export const faqAddReset = () => ({
  type: FAQ_ADD_RESET,
});

// ADD FAQ CATEGORY
export const faqCategoryAddRequest = (payload) => ({
  type: FAQ_CATEGORY_ADD_REQUEST,
  payload,
});

export const faqCategoryAddSuccess = (response, submittedData) => ({
  type: FAQ_CATEGORY_ADD_SUCCESS,
  payload: {
    response,
    submittedData,
  },
});

export const faqCategoryAddFailure = (error) => ({
  type: FAQ_CATEGORY_ADD_FAILURE,
  payload: error,
});

export const faqCategoryAddReset = () => ({
  type: FAQ_CATEGORY_ADD_RESET,
});

// EDIT FAQ
export const faqEditRequest = (payload) => ({
  type: FAQ_EDIT_REQUEST,
  payload,
});

export const faqEditSuccess = (response, submittedData) => ({
  type: FAQ_EDIT_SUCCESS,
  payload: {
    response,
    submittedData,
  },
});

export const faqEditFailure = (error) => ({
  type: FAQ_EDIT_FAILURE,
  payload: error,
});

export const faqEditReset = () => ({
  type: FAQ_EDIT_RESET,
});

// DELETE FAQ
export const faqDeleteRequest = (publicId) => ({
  type: FAQ_DELETE_REQUEST,
  payload: publicId,
});

export const faqDeleteSuccess = (response, publicId) => ({
  type: FAQ_DELETE_SUCCESS,
  payload: {
    response,
    publicId,
  },
});

export const faqDeleteFailure = (error) => ({
  type: FAQ_DELETE_FAILURE,
  payload: error,
});

export const faqDeleteReset = () => ({
  type: FAQ_DELETE_RESET,
});
