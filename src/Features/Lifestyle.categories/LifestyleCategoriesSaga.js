import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  LIFESTYLECATEGORIES,
  ADDLIFESTYLECATEGORIES,
  EDITLIFESTYLECATEGORIES,
  DELETELIFESTYLECATEGORIES,
} from "../../Api/LifeStyleCategoriesApi";

import {
  LIFESTYLE_CATEGORIES_FETCH_REQUEST,
  LIFESTYLE_CATEGORIES_ADD_REQUEST,
  LIFESTYLE_CATEGORIES_EDIT_REQUEST,
  LIFESTYLE_CATEGORIES_DELETE_REQUEST,
} from "./LifestyleCategoriesType";

import {
  // FETCH
  lifestyleCategoriesFetchSuccess,
  lifestyleCategoriesFetchFailure,

  // ADD
  lifestyleCategoriesAddSuccess,
  lifestyleCategoriesAddFailure,

  // EDIT
  lifestyleCategoriesEditSuccess,
  lifestyleCategoriesEditFailure,

  // DELETE
  lifestyleCategoriesDeleteSuccess,
  lifestyleCategoriesDeleteFailure,

  // REFRESH
  lifestyleCategoriesFetchRequest,
} from "./LifestyleCategoriesAction";


// =========================================================
// FETCH API
// =========================================================

const fetchLifestyleCategoriesApi = () => {
  return axios.get(
    LIFESTYLECATEGORIES
  );
};


// =========================================================
// ADD API
// =========================================================

const addLifestyleCategoryApi = (
  payload
) => {
  console.log(
    "AXIOS POST STARTED:",
    payload
  );

  return axios.post(
    ADDLIFESTYLECATEGORIES,
    payload
  );
};


// =========================================================
// EDIT API
// =========================================================

const editLifestyleCategoryApi = ({
  publicId,
  data,
}) => {
  console.log(
    "EDIT PUBLIC ID:",
    publicId
  );

  console.log(
    "EDIT REQUEST BODY:",
    data
  );

  console.log(
    "EDIT API:",
    `${EDITLIFESTYLECATEGORIES}/${publicId}`
  );

  return axios.put(
    `${EDITLIFESTYLECATEGORIES}/${publicId}`,
    data
  );
};


// =========================================================
// DELETE API
// =========================================================

const deleteLifestyleCategoryApi = (
  publicId
) => {
  console.log(
    "DELETE PUBLIC ID:",
    publicId
  );

  console.log(
    "DELETE API:",
    `${DELETELIFESTYLECATEGORIES}/${publicId}`
  );

  return axios.delete(
    `${DELETELIFESTYLECATEGORIES}/${publicId}`
  );
};


// =========================================================
// FETCH HANDLER
// =========================================================

function* handleFetchLifestyleCategories() {
  try {
    const response = yield call(
      fetchLifestyleCategoriesApi
    );

    console.log(
      "LIFESTYLE FETCH RESPONSE:",
      response
    );

    console.log(
      "API RESPONSE DATA:",
      response.data
    );

    console.log(
      "CATEGORY ITEMS:",
      response.data?.data?.items
    );

    let categories = [];


    // Backend:
    // {
    //   data: {
    //     items: []
    //   }
    // }

    if (
      Array.isArray(
        response.data?.data?.items
      )
    ) {
      categories =
        response.data.data.items;
    }

    // Direct []
    else if (
      Array.isArray(
        response.data
      )
    ) {
      categories =
        response.data;
    }

    // {
    //    data: []
    // }

    else if (
      Array.isArray(
        response.data?.data
      )
    ) {
      categories =
        response.data.data;
    }

    // {
    //   data: {
    //      data: []
    //   }
    // }

    else if (
      Array.isArray(
        response.data?.data?.data
      )
    ) {
      categories =
        response.data.data.data;
    }


    console.log(
      "FINAL TABLE CATEGORIES:",
      categories
    );


    yield put(
      lifestyleCategoriesFetchSuccess(
        categories
      )
    );

  } catch (error) {

    console.error(
      "LIFESTYLE FETCH ERROR:",
      error
    );

    console.error(
      "BACKEND ERROR:",
      error.response?.data
    );


    yield put(
      lifestyleCategoriesFetchFailure(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to fetch lifestyle categories"
      )
    );
  }
}


// =========================================================
// ADD HANDLER
// =========================================================

function* handleAddLifestyleCategory(
  action
) {
  try {
    console.log(
      "SAGA RECEIVED ADD ACTION:",
      action
    );

    console.log(
      "SAGA PAYLOAD:",
      action.payload
    );

    console.log(
      "POST URL:",
      ADDLIFESTYLECATEGORIES
    );


    const response = yield call(
      addLifestyleCategoryApi,
      action.payload
    );


    console.log(
      "ADD BACKEND RESPONSE:",
      response.data
    );


    yield put(
      lifestyleCategoriesAddSuccess(
        response.data
      )
    );


    // Refresh table
    yield put(
      lifestyleCategoriesFetchRequest()
    );

  } catch (error) {

    console.error(
      "POST ERROR:",
      error
    );

    console.error(
      "BACKEND ERROR:",
      error.response?.data
    );


    yield put(
      lifestyleCategoriesAddFailure(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to add lifestyle category"
      )
    );
  }
}


// =========================================================
// EDIT HANDLER
// =========================================================

function* handleEditLifestyleCategory(
  action
) {
  try {
    console.log(
      "EDIT SAGA RECEIVED:",
      action
    );

    console.log(
      "EDIT SAGA PAYLOAD:",
      action.payload
    );


    const response = yield call(
      editLifestyleCategoryApi,
      action.payload
    );


    console.log(
      "EDIT BACKEND RESPONSE:",
      response.data
    );


    yield put(
      lifestyleCategoriesEditSuccess(
        response.data
      )
    );


    // Refresh table after edit
    yield put(
      lifestyleCategoriesFetchRequest()
    );

  } catch (error) {

    console.error(
      "EDIT ERROR:",
      error
    );

    console.error(
      "EDIT BACKEND ERROR:",
      error.response?.data
    );


    yield put(
      lifestyleCategoriesEditFailure(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to update lifestyle category"
      )
    );
  }
}


// =========================================================
// DELETE HANDLER
// =========================================================

function* handleDeleteLifestyleCategory(
  action
) {
  try {
    console.log(
      "DELETE SAGA RECEIVED:",
      action
    );

    console.log(
      "DELETE PUBLIC ID:",
      action.payload
    );


    const publicId =
      action.payload;


    const response = yield call(
      deleteLifestyleCategoryApi,
      publicId
    );


    console.log(
      "DELETE BACKEND RESPONSE:",
      response.data
    );


    yield put(
      lifestyleCategoriesDeleteSuccess(
        response.data
      )
    );


    // Refresh table after delete
    yield put(
      lifestyleCategoriesFetchRequest()
    );

  } catch (error) {

    console.error(
      "DELETE ERROR:",
      error
    );

    console.error(
      "DELETE BACKEND ERROR:",
      error.response?.data
    );


    yield put(
      lifestyleCategoriesDeleteFailure(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to delete lifestyle category"
      )
    );
  }
}


// =========================================================
// ROOT SAGA
// =========================================================

function* LifestyleCategroiesSaga() {

  // FETCH
  yield takeLatest(
    LIFESTYLE_CATEGORIES_FETCH_REQUEST,
    handleFetchLifestyleCategories
  );


  // ADD
  yield takeLatest(
    LIFESTYLE_CATEGORIES_ADD_REQUEST,
    handleAddLifestyleCategory
  );


  // EDIT
  yield takeLatest(
    LIFESTYLE_CATEGORIES_EDIT_REQUEST,
    handleEditLifestyleCategory
  );


  // DELETE
  yield takeLatest(
    LIFESTYLE_CATEGORIES_DELETE_REQUEST,
    handleDeleteLifestyleCategory
  );
}


export default LifestyleCategroiesSaga;