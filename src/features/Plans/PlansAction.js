import {
  PLANS_FETCH_REQUEST,
  PLANS_FETCH_SUCCESS,
  PLANS_FETCH_FAILURE,

  PLANS_ADD_REQUEST,
  PLANS_ADD_SUCCESS,
  PLANS_ADD_FAILURE,
  PLANS_ADD_RESET,

  PLANS_EDIT_REQUEST,
  PLANS_EDIT_SUCCESS,
  PLANS_EDIT_FAILURE,
  PLANS_EDIT_RESET,

  PLANS_DELETE_REQUEST,
  PLANS_DELETE_SUCCESS,
  PLANS_DELETE_FAILURE,
  PLANS_DELETE_RESET,

  PLANS_DASHBOARD_REQUEST,
  PLANS_DASHBOARD_SUCCESS,
  PLANS_DASHBOARD_FAILURE,
} from "./PlansType";

/* =========================
   FETCH
========================= */

export const plansFetchRequest = () => ({
  type: PLANS_FETCH_REQUEST,
});

export const plansFetchSuccess = (data) => ({
  type: PLANS_FETCH_SUCCESS,
  payload: data,
});

export const plansFetchFailure = (error) => ({
  type: PLANS_FETCH_FAILURE,
  payload: error,
});

/* =========================
   ADD PLAN
========================= */

export const plansAddRequest = (formData) => ({
  type: PLANS_ADD_REQUEST,
  payload: formData,
});

export const plansAddSuccess = (data) => ({
  type: PLANS_ADD_SUCCESS,
  payload: data,
});

export const plansAddFailure = (error) => ({
  type: PLANS_ADD_FAILURE,
  payload: error,
});

export const plansAddReset = () => ({
  type: PLANS_ADD_RESET,
});

/* =========================
   EDIT PLAN
========================= */

export const plansEditRequest = (
  publicId,
  formData
) => ({
  type: PLANS_EDIT_REQUEST,
  payload: {
    publicId,
    formData,
  },
});

export const plansEditSuccess = (data) => ({
  type: PLANS_EDIT_SUCCESS,
  payload: data,
});

export const plansEditFailure = (error) => ({
  type: PLANS_EDIT_FAILURE,
  payload: error,
});

export const plansEditReset = () => ({
  type: PLANS_EDIT_RESET,
});

/* =========================
   DELETE PLAN
========================= */

export const plansDeleteRequest = (
  publicId
) => ({
  type: PLANS_DELETE_REQUEST,
  payload: publicId,
});

export const plansDeleteSuccess = (data) => ({
  type: PLANS_DELETE_SUCCESS,
  payload: data,
});

export const plansDeleteFailure = (error) => ({
  type: PLANS_DELETE_FAILURE,
  payload: error,
});

export const plansDeleteReset = () => ({
  type: PLANS_DELETE_RESET,
});

/* =========================
   DASHBOARD
========================= */

export const plansDashboardRequest = () => ({
  type: PLANS_DASHBOARD_REQUEST,
});

export const plansDashboardSuccess = (
  data
) => ({
  type: PLANS_DASHBOARD_SUCCESS,
  payload: data,
});

export const plansDashboardFailure = (
  error
) => ({
  type: PLANS_DASHBOARD_FAILURE,
  payload: error,
});