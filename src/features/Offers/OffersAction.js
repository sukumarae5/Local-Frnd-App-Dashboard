import {
  GET_OFFERS_REQUEST,
  GET_OFFERS_SUCCESS,
  GET_OFFERS_FAILURE,

  GET_OFFERS_DASHBOARD_REQUEST,
  GET_OFFERS_DASHBOARD_SUCCESS,
  GET_OFFERS_DASHBOARD_FAILURE,

  ADD_OFFER_REQUEST,
  ADD_OFFER_SUCCESS,
  ADD_OFFER_FAILURE,
  CLEAR_ADD_OFFER_STATUS,

  EDIT_OFFER_REQUEST,
  EDIT_OFFER_SUCCESS,
  EDIT_OFFER_FAILURE,
  CLEAR_EDIT_OFFER_STATUS,

  DELETE_OFFER_REQUEST,
  DELETE_OFFER_SUCCESS,
  DELETE_OFFER_FAILURE,
  CLEAR_DELETE_OFFER_STATUS,
} from "./Offers.Type";


// ======================================================
// GET OFFERS
// ======================================================

export const getOffersRequest = (params) => ({
  type: GET_OFFERS_REQUEST,
  payload: params,
});

export const getOffersSuccess = (data) => ({
  type: GET_OFFERS_SUCCESS,
  payload: data,
});

export const getOffersFailure = (error) => ({
  type: GET_OFFERS_FAILURE,
  payload: error,
});


// ======================================================
// GET OFFERS DASHBOARD
// ======================================================

export const getOffersDashboardRequest = () => ({
  type: GET_OFFERS_DASHBOARD_REQUEST,
});

export const getOffersDashboardSuccess = (data) => ({
  type: GET_OFFERS_DASHBOARD_SUCCESS,
  payload: data,
});

export const getOffersDashboardFailure = (error) => ({
  type: GET_OFFERS_DASHBOARD_FAILURE,
  payload: error,
});


// ======================================================
// ADD OFFER
// ======================================================

export const addOfferRequest = (formData) => ({
  type: ADD_OFFER_REQUEST,
  payload: formData,
});

export const addOfferSuccess = (data) => ({
  type: ADD_OFFER_SUCCESS,
  payload: data,
});

export const addOfferFailure = (error) => ({
  type: ADD_OFFER_FAILURE,
  payload: error,
});

export const clearAddOfferStatus = () => ({
  type: CLEAR_ADD_OFFER_STATUS,
});


// ======================================================
// EDIT OFFER
// ======================================================

export const editOfferRequest = (
  offersPublicId,
  formData
) => ({
  type: EDIT_OFFER_REQUEST,

  payload: {
    offersPublicId,
    formData,
  },
});

export const editOfferSuccess = (data) => ({
  type: EDIT_OFFER_SUCCESS,
  payload: data,
});

export const editOfferFailure = (error) => ({
  type: EDIT_OFFER_FAILURE,
  payload: error,
});

export const clearEditOfferStatus = () => ({
  type: CLEAR_EDIT_OFFER_STATUS,
});


// ======================================================
// DELETE OFFER
// ======================================================

export const deleteOfferRequest = (
  offersPublicId
) => ({
  type: DELETE_OFFER_REQUEST,
  payload: offersPublicId,
});

export const deleteOfferSuccess = (data) => ({
  type: DELETE_OFFER_SUCCESS,
  payload: data,
});

export const deleteOfferFailure = (error) => ({
  type: DELETE_OFFER_FAILURE,
  payload: error,
});

export const clearDeleteOfferStatus = () => ({
  type: CLEAR_DELETE_OFFER_STATUS,
});