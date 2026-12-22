import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  LIFESTYLE,
  ADDLIFESTYLE,
  EDITLIFESTYLE,
  DELETELIFESTYLE,
} from "../../Api/LifeStyleApi";

import {
  LIFESTYLE_FETCH_REQUEST,
  LIFESTYLE_ADD_REQUEST,
  LIFESTYLE_UPDATE_REQUEST,
  LIFESTYLE_DELETE_REQUEST,
} from "./LifestyleType";

import {
  lifestyleFetchSuccess,
  lifestyleFetchFailure,

  lifestyleAddSuccess,
  lifestyleAddFailure,

  lifestyleUpdateSuccess,
  lifestyleUpdateFailure,

  lifestyleDeleteSuccess,
  lifestyleDeleteFailure,
} from "./LifestyleAction";

/* =========================================================
   FETCH API
========================================================= */

const fetchLifestyleApi = () => {
  return axios.get(
    LIFESTYLE
  );
};

/* =========================================================
   ADD API
========================================================= */

const addLifestyleApi = (
  payload
) => {
  return axios.post(
    ADDLIFESTYLE,
    payload
  );
};

/* =========================================================
   UPDATE API
========================================================= */

const updateLifestyleApi = (
  publicId,
  payload
) => {
  const url =
    `${EDITLIFESTYLE}/${publicId}`;

  console.log(
    "================================="
  );

  console.log(
    "UPDATE API URL:",
    url
  );

  console.log(
    "PUBLIC ID:",
    publicId
  );

  console.log(
    "UPDATE BODY:",
    payload
  );

  console.log(
    "================================="
  );

  return axios.put(
    url,
    payload
  );
};

/* =========================================================
   DELETE API
========================================================= */

const deleteLifestyleApi = (
  publicId
) => {
  const url =
    `${DELETELIFESTYLE}/${publicId}`;

  console.log(
    "================================="
  );

  console.log(
    "DELETE API URL:",
    url
  );

  console.log(
    "DELETE PUBLIC ID:",
    publicId
  );

  console.log(
    "================================="
  );

  return axios.delete(
    url
  );
};

/* =========================================================
   FETCH LIFESTYLE
========================================================= */

function* handleFetchLifestyle() {
  try {
    const response =
      yield call(
        fetchLifestyleApi
      );

    console.log(
      "================================="
    );

    console.log(
      "FETCH LIFESTYLE RESPONSE"
    );

    console.log(
      "STATUS:",
      response.status
    );

    console.log(
      "FULL RESPONSE:",
      response
    );

    console.log(
      "RESPONSE DATA:",
      response.data
    );

    console.log(
      "================================="
    );

    const data =
      response.data?.data ||
      response.data?.lifestyles ||
      response.data;

    yield put(
      lifestyleFetchSuccess(
        data
      )
    );
  } catch (error) {
    console.log(
      "================================="
    );

    console.log(
      "FETCH LIFESTYLE ERROR"
    );

    console.log(
      "STATUS:",
      error.response?.status
    );

    console.log(
      "ERROR DATA:",
      error.response?.data
    );

    console.log(
      "MESSAGE:",
      error.message
    );

    console.log(
      "================================="
    );

    yield put(
      lifestyleFetchFailure(
        error.response
          ?.data?.message ||
          error.message ||
          "Failed to fetch lifestyle data"
      )
    );
  }
}

/* =========================================================
   ADD LIFESTYLE
========================================================= */

function* handleAddLifestyle(
  action
) {
  try {
    console.log(
      "================================="
    );

    console.log(
      "ADD LIFESTYLE REQUEST"
    );

    console.log(
      "REQUEST BODY:",
      action.payload
    );

    console.log(
      "categoryPublicId:",
      action.payload
        ?.categoryPublicId
    );

    console.log(
      "name:",
      action.payload?.name
    );

    console.log(
      "sortOrder:",
      action.payload?.sortOrder
    );

    console.log(
      "status:",
      action.payload?.status
    );

    console.log(
      "================================="
    );

    const response =
      yield call(
        addLifestyleApi,
        action.payload
      );

    console.log(
      "================================="
    );

    console.log(
      "ADD LIFESTYLE SUCCESS"
    );

    console.log(
      "STATUS:",
      response.status
    );

    console.log(
      "RESPONSE:",
      response
    );

    console.log(
      "================================="
    );

    yield put(
      lifestyleAddSuccess(
        response.data
      )
    );
  } catch (error) {
    console.log(
      "================================="
    );

    console.log(
      "ADD LIFESTYLE ERROR"
    );

    console.log(
      "STATUS:",
      error.response?.status
    );

    console.log(
      "BACKEND ERROR DATA:",
      error.response?.data
    );

    console.log(
      "BACKEND MESSAGE:",
      error.response
        ?.data?.message
    );

    console.log(
      "VALIDATION ERRORS:",
      error.response
        ?.data?.errors
    );

    console.log(
      "FULL AXIOS ERROR:",
      error
    );

    console.log(
      "================================="
    );

    const backendError =
      error.response?.data;

    yield put(
      lifestyleAddFailure(
        backendError?.errors ||
          backendError?.message ||
          error.message ||
          "Failed to add lifestyle"
      )
    );
  }
}

/* =========================================================
   UPDATE LIFESTYLE
========================================================= */

function* handleUpdateLifestyle(
  action
) {
  try {
    const {
      publicId,
      data,
    } = action.payload;

    console.log(
      "================================="
    );

    console.log(
      "UPDATE LIFESTYLE REQUEST"
    );

    console.log(
      "PUBLIC ID:",
      publicId
    );

    console.log(
      "REQUEST BODY:",
      data
    );

    console.log(
      "================================="
    );

    if (!publicId) {
      throw new Error(
        "Lifestyle Public ID is missing"
      );
    }

    const response =
      yield call(
        updateLifestyleApi,
        publicId,
        data
      );

    console.log(
      "================================="
    );

    console.log(
      "UPDATE LIFESTYLE SUCCESS"
    );

    console.log(
      "STATUS:",
      response.status
    );

    console.log(
      "FULL RESPONSE:",
      response
    );

    console.log(
      "RESPONSE DATA:",
      response.data
    );

    console.log(
      "BACKEND MESSAGE:",
      response.data?.message
    );

    console.log(
      "================================="
    );

    yield put(
      lifestyleUpdateSuccess(
        response.data
      )
    );
  } catch (error) {
    console.log(
      "================================="
    );

    console.log(
      "UPDATE LIFESTYLE ERROR"
    );

    console.log(
      "STATUS:",
      error.response?.status
    );

    console.log(
      "BACKEND ERROR DATA:",
      error.response?.data
    );

    console.log(
      "BACKEND MESSAGE:",
      error.response
        ?.data?.message
    );

    console.log(
      "VALIDATION ERRORS:",
      error.response
        ?.data?.errors
    );

    console.log(
      "AXIOS MESSAGE:",
      error.message
    );

    console.log(
      "================================="
    );

    const backendError =
      error.response?.data;

    yield put(
      lifestyleUpdateFailure(
        backendError?.errors ||
          backendError?.message ||
          error.message ||
          "Failed to update lifestyle"
      )
    );
  }
}

/* =========================================================
   DELETE LIFESTYLE
========================================================= */

function* handleDeleteLifestyle(
  action
) {
  try {
    const publicId =
      action.payload;

    console.log(
      "================================="
    );

    console.log(
      "DELETE LIFESTYLE REQUEST"
    );

    console.log(
      "PUBLIC ID:",
      publicId
    );

    console.log(
      "================================="
    );

    if (!publicId) {
      throw new Error(
        "Lifestyle Public ID is missing"
      );
    }

    const response =
      yield call(
        deleteLifestyleApi,
        publicId
      );

    console.log(
      "================================="
    );

    console.log(
      "DELETE LIFESTYLE SUCCESS"
    );

    console.log(
      "STATUS:",
      response.status
    );

    console.log(
      "FULL RESPONSE:",
      response
    );

    console.log(
      "RESPONSE DATA:",
      response.data
    );

    console.log(
      "BACKEND MESSAGE:",
      response.data?.message
    );

    console.log(
      "================================="
    );

    yield put(
      lifestyleDeleteSuccess(
        response.data
      )
    );
  } catch (error) {
    console.log(
      "================================="
    );

    console.log(
      "DELETE LIFESTYLE ERROR"
    );

    console.log(
      "STATUS:",
      error.response?.status
    );

    console.log(
      "BACKEND ERROR DATA:",
      error.response?.data
    );

    console.log(
      "BACKEND MESSAGE:",
      error.response
        ?.data?.message
    );

    console.log(
      "AXIOS MESSAGE:",
      error.message
    );

    console.log(
      "================================="
    );

    const backendError =
      error.response?.data;

    yield put(
      lifestyleDeleteFailure(
        backendError?.errors ||
          backendError?.message ||
          error.message ||
          "Failed to delete lifestyle"
      )
    );
  }
}

/* =========================================================
   ROOT SAGA
========================================================= */

function* lifestyleSaga() {
  yield takeLatest(
    LIFESTYLE_FETCH_REQUEST,
    handleFetchLifestyle
  );

  yield takeLatest(
    LIFESTYLE_ADD_REQUEST,
    handleAddLifestyle
  );

  yield takeLatest(
    LIFESTYLE_UPDATE_REQUEST,
    handleUpdateLifestyle
  );

  yield takeLatest(
    LIFESTYLE_DELETE_REQUEST,
    handleDeleteLifestyle
  );
}

export default lifestyleSaga;