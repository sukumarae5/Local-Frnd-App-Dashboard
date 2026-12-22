import {
  LANGUAGE_FETCH_REQUEST,
  LANGUAGE_FETCH_SUCCESS,
  LANGUAGE_FETCH_FAILURE,

  LANGUAGE_ADD_REQUEST,
  LANGUAGE_ADD_SUCCESS,
  LANGUAGE_ADD_FAILURE,
  LANGUAGE_ADD_CLEAR,

  LANGUAGE_EDIT_REQUEST,
  LANGUAGE_EDIT_SUCCESS,
  LANGUAGE_EDIT_FAILURE,
  LANGUAGE_EDIT_CLEAR,

  LANGUAGE_DELETE_REQUEST,
  LANGUAGE_DELETE_SUCCESS,
  LANGUAGE_DELETE_FAILURE,
  LANGUAGE_DELETE_CLEAR,
} from "./LanguageType";

/* ================================================================== */
/* Fetch Languages                                                    */
/* ================================================================== */

export const languageFetchRequest = () => ({
  type: LANGUAGE_FETCH_REQUEST,
});

export const languageFetchSuccess = (data) => ({
  type: LANGUAGE_FETCH_SUCCESS,
  payload: data,
});

export const languageFetchFailure = (error) => ({
  type: LANGUAGE_FETCH_FAILURE,
  payload: error,
});

/* ================================================================== */
/* Add Language                                                       */
/* ================================================================== */

export const languageAddRequest = (data) => ({
  type: LANGUAGE_ADD_REQUEST,
  payload: data,
});

export const languageAddSuccess = (data) => ({
  type: LANGUAGE_ADD_SUCCESS,
  payload: data,
});

export const languageAddFailure = (error) => ({
  type: LANGUAGE_ADD_FAILURE,
  payload: error,
});

export const languageAddClear = () => ({
  type: LANGUAGE_ADD_CLEAR,
});

/* ================================================================== */
/* Edit Language                                                      */
/* ================================================================== */

export const languageEditRequest = (id, data) => ({
  type: LANGUAGE_EDIT_REQUEST,

  payload: {
    id,
    data,
  },
});

export const languageEditSuccess = (data) => ({
  type: LANGUAGE_EDIT_SUCCESS,
  payload: data,
});

export const languageEditFailure = (error) => ({
  type: LANGUAGE_EDIT_FAILURE,
  payload: error,
});

export const languageEditClear = () => ({
  type: LANGUAGE_EDIT_CLEAR,
});

/* ================================================================== */
/* Delete Language                                                    */
/* ================================================================== */

export const languageDeleteRequest = (id) => ({
  type: LANGUAGE_DELETE_REQUEST,
  payload: id,
});

export const languageDeleteSuccess = (data) => ({
  type: LANGUAGE_DELETE_SUCCESS,
  payload: data,
});

export const languageDeleteFailure = (error) => ({
  type: LANGUAGE_DELETE_FAILURE,
  payload: error,
});

export const languageDeleteClear = () => ({
  type: LANGUAGE_DELETE_CLEAR,
});