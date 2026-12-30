import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  OFFERS,
  ADDOFFERS,
  EDITOFFERS,
  DELETEOFFERS,
  DASHBOARDOFFERS,
} from "../../api/OffersApi";

import {
  GET_OFFERS_REQUEST,
  GET_OFFERS_DASHBOARD_REQUEST,

  ADD_OFFER_REQUEST,
  EDIT_OFFER_REQUEST,
  DELETE_OFFER_REQUEST,
} from "./Offers.Type";

import {
  getOffersSuccess,
  getOffersFailure,

  getOffersDashboardSuccess,
  getOffersDashboardFailure,

  addOfferSuccess,
  addOfferFailure,

  editOfferSuccess,
  editOfferFailure,

  deleteOfferSuccess,
  deleteOfferFailure,
} from "./OffersAction";


// ======================================================
// API
// ======================================================

const fetchOffersApi = (params) => {
  return axios.get(OFFERS, { params });
};


const fetchOffersDashboardApi = () => {
  return axios.get(DASHBOARDOFFERS);
};


const addOfferApi = (formData) => {
  return axios.post(
    ADDOFFERS,
    formData
  );
};


const editOfferApi = ({
  offersPublicId,
  formData,
}) => {
  return axios.put(
    `${EDITOFFERS}${offersPublicId}`,
    formData
  );
};


const deleteOfferApi = (
  offersPublicId
) => {
  return axios.delete(
    `${DELETEOFFERS}${offersPublicId}`
  );
};


// ======================================================
// EXTRACT OFFERS
// ======================================================

const extractOffers = (response) => {
  const body = response?.data;

  if (Array.isArray(body)) {
    return body;
  }

  if (Array.isArray(body?.results)) {
    return body.results;
  }

  if (Array.isArray(body?.offers)) {
    return body.offers;
  }

  if (Array.isArray(body?.data)) {
    return body.data;
  }

  if (
    Array.isArray(
      body?.data?.results
    )
  ) {
    return body.data.results;
  }

  if (
    Array.isArray(
      body?.data?.offers
    )
  ) {
    return body.data.offers;
  }

  if (
    Array.isArray(
      body?.data?.data
    )
  ) {
    return body.data.data;
  }

  return [];
};


// ======================================================
// EXTRACT DASHBOARD
// ======================================================

const extractDashboard = (response) => {
  const body = response?.data;

  if (!body) {
    return {};
  }

  /*
    Supported formats:

    {
      total_offers: 100
    }

    {
      data: {
        total_offers: 100
      }
    }

    {
      result: {
        total_offers: 100
      }
    }

    {
      dashboard: {
        total_offers: 100
      }
    }
  */

  if (
    body?.data &&
    typeof body.data === "object" &&
    !Array.isArray(body.data)
  ) {
    return body.data;
  }

  if (
    body?.result &&
    typeof body.result === "object"
  ) {
    return body.result;
  }

  if (
    body?.dashboard &&
    typeof body.dashboard === "object"
  ) {
    return body.dashboard;
  }

  return body;
};


// ======================================================
// ERROR MESSAGE HELPER
// ======================================================

const getErrorMessage = (
  error,
  fallbackMessage
) => {
  const details = error?.response?.data?.details;
  if (Array.isArray(details) && details.length) return details.join(", ");

  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallbackMessage
  );
};


// ======================================================
// GET OFFERS SAGA
// ======================================================

function* getOffersSaga(action) {
  try {
    const response =
      yield call(
        fetchOffersApi,
        action.payload
      );

    console.log(
      "GET OFFERS RESPONSE:",
      response?.data
    );

    const offers =
      extractOffers(response);

    console.log(
      "OFFERS SENT TO REDUX:",
      offers
    );

    yield put(
      getOffersSuccess({
        offers,
        pagination: response?.data?.data?.pagination,
      })
    );

  } catch (error) {

    console.error(
      "GET OFFERS ERROR:",
      error
    );

    const message =
      getErrorMessage(
        error,
        "Failed to fetch offers"
      );

    yield put(
      getOffersFailure(message)
    );
  }
}


// ======================================================
// GET OFFERS DASHBOARD SAGA
// ======================================================

function* getOffersDashboardSaga() {
  try {
    const response =
      yield call(
        fetchOffersDashboardApi
      );

    console.log(
      "OFFERS DASHBOARD RESPONSE:",
      response?.data
    );

    const dashboard =
      extractDashboard(response);

    console.log(
      "DASHBOARD SENT TO REDUX:",
      dashboard
    );

    yield put(
      getOffersDashboardSuccess(
        dashboard
      )
    );

  } catch (error) {

    console.error(
      "OFFERS DASHBOARD ERROR:",
      error
    );

    const message =
      getErrorMessage(
        error,
        "Failed to fetch offers dashboard"
      );

    yield put(
      getOffersDashboardFailure(
        message
      )
    );
  }
}


// ======================================================
// ADD OFFER SAGA
// ======================================================

function* addOfferSaga(action) {
  try {
    const response =
      yield call(
        addOfferApi,
        action.payload
      );

    console.log(
      "ADD OFFER RESPONSE:",
      response?.data
    );

    const responseData =
      response?.data || {};

    const message =
      responseData?.message ||
      responseData?.data?.message ||
      responseData?.result?.message ||
      "Offer added successfully";

    yield put(
      addOfferSuccess({
        ...responseData,
        message,
      })
    );

  } catch (error) {

    console.error(
      "ADD OFFER ERROR:",
      error
    );

    const message =
      getErrorMessage(
        error,
        "Failed to add offer"
      );

    yield put(
      addOfferFailure(message)
    );
  }
}


// ======================================================
// EDIT OFFER SAGA
// ======================================================

function* editOfferSaga(action) {
  try {
    const {
      offersPublicId,
      formData,
    } = action.payload;

    console.log(
      "EDIT OFFER PUBLIC ID:",
      offersPublicId
    );

    const response =
      yield call(
        editOfferApi,
        {
          offersPublicId,
          formData,
        }
      );

    console.log(
      "EDIT OFFER RESPONSE:",
      response?.data
    );

    const responseData =
      response?.data || {};

    const message =
      responseData?.message ||
      responseData?.data?.message ||
      responseData?.result?.message ||
      "Offer updated successfully";

    yield put(
      editOfferSuccess({
        ...responseData,
        message,
      })
    );

  } catch (error) {

    console.error(
      "EDIT OFFER ERROR:",
      error
    );

    const message =
      getErrorMessage(
        error,
        "Failed to update offer"
      );

    yield put(
      editOfferFailure(message)
    );
  }
}


// ======================================================
// DELETE OFFER SAGA
// ======================================================

function* deleteOfferSaga(action) {
  try {
    const offersPublicId =
      action.payload;

    console.log(
      "DELETE OFFER PUBLIC ID:",
      offersPublicId
    );

    const response =
      yield call(
        deleteOfferApi,
        offersPublicId
      );

    console.log(
      "DELETE OFFER RESPONSE:",
      response?.data
    );

    const responseData =
      response?.data || {};

    const message =
      responseData?.message ||
      responseData?.data?.message ||
      responseData?.result?.message ||
      "Offer deleted successfully";

    yield put(
      deleteOfferSuccess({
        ...responseData,
        message,
      })
    );

  } catch (error) {

    console.error(
      "DELETE OFFER ERROR:",
      error
    );

    const message =
      getErrorMessage(
        error,
        "Failed to delete offer"
      );

    yield put(
      deleteOfferFailure(message)
    );
  }
}


// ======================================================
// ROOT OFFERS SAGA
// ======================================================

export default function* OffersSaga() {

  yield takeLatest(
    GET_OFFERS_REQUEST,
    getOffersSaga
  );

  yield takeLatest(
    GET_OFFERS_DASHBOARD_REQUEST,
    getOffersDashboardSaga
  );

  yield takeLatest(
    ADD_OFFER_REQUEST,
    addOfferSaga
  );

  yield takeLatest(
    EDIT_OFFER_REQUEST,
    editOfferSaga
  );

  yield takeLatest(
    DELETE_OFFER_REQUEST,
    deleteOfferSaga
  );
}