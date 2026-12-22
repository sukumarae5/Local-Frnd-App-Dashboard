import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  LANGUAGE,
  ADDLANGUAGE,
  EDITLANGUAGE,
  DELETELANGUAGE,
} from "../../Api/LanguagesApi";

import {
  LANGUAGE_FETCH_REQUEST,
  LANGUAGE_ADD_REQUEST,
  LANGUAGE_EDIT_REQUEST,
  LANGUAGE_DELETE_REQUEST,
} from "./LanguageType";

import {
  languageFetchSuccess,
  languageFetchFailure,

  languageAddSuccess,
  languageAddFailure,

  languageEditSuccess,
  languageEditFailure,

  languageDeleteSuccess,
  languageDeleteFailure,
} from "./LanguageAction";

/* ================================================================== */
/* API Calls                                                          */
/* ================================================================== */

const fetchLanguageApi = () =>
  axios.get(LANGUAGE);

const addLanguageApi = (payload) =>
  axios.post(
    ADDLANGUAGE,
    payload
  );

const editLanguageApi = ({
  id,
  data,
}) =>
  axios.put(
    `${EDITLANGUAGE}${id}`,
    data
  );

const deleteLanguageApi = (id) =>
  axios.delete(
    `${DELETELANGUAGE}${id}`
  );

/* ================================================================== */
/* Fetch Languages                                                    */
/* ================================================================== */

function* handleFetchLanguage() {
  try {
    const response =
      yield call(
        fetchLanguageApi
      );

    console.log(
      "Language API Response:",
      response.data
    );

    let languageData = [];

    if (
      Array.isArray(
        response.data
      )
    ) {
      languageData =
        response.data;
    } else if (
      Array.isArray(
        response.data?.data
      )
    ) {
      languageData =
        response.data.data;
    } else if (
      Array.isArray(
        response.data
          ?.languages
      )
    ) {
      languageData =
        response.data.languages;
    } else if (
      Array.isArray(
        response.data?.data
          ?.languages
      )
    ) {
      languageData =
        response.data.data
          .languages;
    }

    yield put(
      languageFetchSuccess(
        languageData
      )
    );
  } catch (error) {
    console.error(
      "Language Fetch Error:",
      error
    );

    const errorMessage =
      error.response?.data
        ?.message ||
      error.response?.data
        ?.error ||
      error.message ||
      "Failed to fetch languages";

    yield put(
      languageFetchFailure(
        errorMessage
      )
    );
  }
}

/* ================================================================== */
/* Add Language                                                       */
/* ================================================================== */

function* handleAddLanguage(
  action
) {
  try {
    console.log(
      "Add Language Payload:",
      action.payload
    );

    const response =
      yield call(
        addLanguageApi,
        action.payload
      );

    console.log(
      "Add Language API Response:",
      response.data
    );

    const responseData =
      response.data;

    yield put(
      languageAddSuccess({
        message:
          responseData
            ?.message ||
          "Language added successfully",

        data:
          responseData?.data ||
          responseData
            ?.language ||
          responseData,
      })
    );

    /*
      Do not fetch here.

      Language.js:
      success
      -> backend alert
      -> click OK
      -> fetch again
    */
  } catch (error) {
    console.error(
      "Add Language Error:",
      error
    );

    const errorMessage =
      error.response?.data
        ?.message ||
      error.response?.data
        ?.error ||
      error.message ||
      "Failed to add language";

    yield put(
      languageAddFailure(
        errorMessage
      )
    );
  }
}

/* ================================================================== */
/* Edit Language                                                      */
/* ================================================================== */

function* handleEditLanguage(
  action
) {
  try {
    const {
      id,
      data,
    } = action.payload;

    console.log(
      "Edit Language ID:",
      id
    );

    console.log(
      "Edit Language Payload:",
      data
    );

    const response =
      yield call(
        editLanguageApi,
        {
          id,
          data,
        }
      );

    console.log(
      "Edit Language API Response:",
      response.data
    );

    const responseData =
      response.data;

    yield put(
      languageEditSuccess({
        message:
          responseData
            ?.message ||
          "Language updated successfully",

        data:
          responseData?.data ||
          responseData
            ?.language ||
          responseData,
      })
    );

    /*
      Do not fetch here.

      LanguageEditeFrom:
      success
      -> backend alert
      -> click OK
      -> fetch again
    */
  } catch (error) {
    console.error(
      "Edit Language Error:",
      error
    );

    const errorMessage =
      error.response?.data
        ?.message ||
      error.response?.data
        ?.error ||
      error.response?.data
        ?.errors?.[0]?.message ||
      error.message ||
      "Failed to update language";

    yield put(
      languageEditFailure(
        errorMessage
      )
    );
  }
}

/* ================================================================== */
/* Delete Language                                                    */
/* ================================================================== */

function* handleDeleteLanguage(
  action
) {
  try {
    const id =
      action.payload;

    console.log(
      "Delete Language ID:",
      id
    );

    const response =
      yield call(
        deleteLanguageApi,
        id
      );

    console.log(
      "Delete Language API Response:",
      response.data
    );

    const responseData =
      response.data;

    yield put(
      languageDeleteSuccess({
        message:
          responseData
            ?.message ||
          "Language deleted successfully",

        data:
          responseData?.data ||
          responseData,
      })
    );

    /*
      IMPORTANT:

      Do not refetch here.

      Language.js will:
      1. receive delete success
      2. show backend alert
      3. user clicks OK
      4. fetch languages again
      5. deleted row disappears
    */
  } catch (error) {
    console.error(
      "Delete Language Error:",
      error
    );

    const errorMessage =
      error.response?.data
        ?.message ||
      error.response?.data
        ?.error ||
      error.response?.data
        ?.errors?.[0]?.message ||
      error.message ||
      "Failed to delete language";

    yield put(
      languageDeleteFailure(
        errorMessage
      )
    );
  }
}

/* ================================================================== */
/* Root Saga                                                          */
/* ================================================================== */

export default function* LanguageSaga() {
  yield takeLatest(
    LANGUAGE_FETCH_REQUEST,
    handleFetchLanguage
  );

  yield takeLatest(
    LANGUAGE_ADD_REQUEST,
    handleAddLanguage
  );

  yield takeLatest(
    LANGUAGE_EDIT_REQUEST,
    handleEditLanguage
  );

  yield takeLatest(
    LANGUAGE_DELETE_REQUEST,
    handleDeleteLanguage
  );
}