import {
  // FETCH
  LIFESTYLE_CATEGORIES_FETCH_REQUEST,
  LIFESTYLE_CATEGORIES_FETCH_SUCCESS,
  LIFESTYLE_CATEGORIES_FETCH_FAILURE,

  // ADD
  LIFESTYLE_CATEGORIES_ADD_REQUEST,
  LIFESTYLE_CATEGORIES_ADD_SUCCESS,
  LIFESTYLE_CATEGORIES_ADD_FAILURE,
  LIFESTYLE_CATEGORIES_ADD_RESET,

  // EDIT
  LIFESTYLE_CATEGORIES_EDIT_REQUEST,
  LIFESTYLE_CATEGORIES_EDIT_SUCCESS,
  LIFESTYLE_CATEGORIES_EDIT_FAILURE,
  LIFESTYLE_CATEGORIES_EDIT_RESET,

  // DELETE
  LIFESTYLE_CATEGORIES_DELETE_REQUEST,
  LIFESTYLE_CATEGORIES_DELETE_SUCCESS,
  LIFESTYLE_CATEGORIES_DELETE_FAILURE,
  LIFESTYLE_CATEGORIES_DELETE_RESET,
} from "./LifestyleCategoriesType";


// =========================================================
// FETCH
// =========================================================

export const lifestyleCategoriesFetchRequest = () => ({
  type: LIFESTYLE_CATEGORIES_FETCH_REQUEST,
});


export const lifestyleCategoriesFetchSuccess = (data) => ({
  type: LIFESTYLE_CATEGORIES_FETCH_SUCCESS,
  payload: data,
});


export const lifestyleCategoriesFetchFailure = (error) => ({
  type: LIFESTYLE_CATEGORIES_FETCH_FAILURE,
  payload: error,
});


// =========================================================
// ADD
// =========================================================

export const lifestyleCategoriesAddRequest = (data) => ({
  type: LIFESTYLE_CATEGORIES_ADD_REQUEST,
  payload: data,
});


export const lifestyleCategoriesAddSuccess = (data) => ({
  type: LIFESTYLE_CATEGORIES_ADD_SUCCESS,
  payload: data,
});


export const lifestyleCategoriesAddFailure = (error) => ({
  type: LIFESTYLE_CATEGORIES_ADD_FAILURE,
  payload: error,
});


export const lifestyleCategoriesAddReset = () => ({
  type: LIFESTYLE_CATEGORIES_ADD_RESET,
});


// =========================================================
// EDIT
// =========================================================

export const lifestyleCategoriesEditRequest = (
  publicId,
  data
) => ({
  type: LIFESTYLE_CATEGORIES_EDIT_REQUEST,

  payload: {
    publicId,
    data,
  },
});


export const lifestyleCategoriesEditSuccess = (data) => ({
  type: LIFESTYLE_CATEGORIES_EDIT_SUCCESS,
  payload: data,
});


export const lifestyleCategoriesEditFailure = (error) => ({
  type: LIFESTYLE_CATEGORIES_EDIT_FAILURE,
  payload: error,
});


export const lifestyleCategoriesEditReset = () => ({
  type: LIFESTYLE_CATEGORIES_EDIT_RESET,
});


// =========================================================
// DELETE
// =========================================================

export const lifestyleCategoriesDeleteRequest = (
  publicId
) => ({
  type: LIFESTYLE_CATEGORIES_DELETE_REQUEST,
  payload: publicId,
});


export const lifestyleCategoriesDeleteSuccess = (data) => ({
  type: LIFESTYLE_CATEGORIES_DELETE_SUCCESS,
  payload: data,
});


export const lifestyleCategoriesDeleteFailure = (error) => ({
  type: LIFESTYLE_CATEGORIES_DELETE_FAILURE,
  payload: error,
});


export const lifestyleCategoriesDeleteReset = () => ({
  type: LIFESTYLE_CATEGORIES_DELETE_RESET,
});