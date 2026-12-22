import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  PLANS,
  ADDPLANSs,
  EDITPLANS,
  DELETEPLANS,
  DASHBOARDPLANS,
} from "../../Api/PlansApi";

import {
  PLANS_FETCH_REQUEST,
  PLANS_ADD_REQUEST,
  PLANS_EDIT_REQUEST,
  PLANS_DELETE_REQUEST,
  PLANS_DASHBOARD_REQUEST,
} from "./PlansType";

import {
  plansFetchSuccess,
  plansFetchFailure,

  plansAddSuccess,
  plansAddFailure,

  plansEditSuccess,
  plansEditFailure,

  plansDeleteSuccess,
  plansDeleteFailure,

  plansDashboardSuccess,
  plansDashboardFailure,
} from "./PlansAction";

/* =========================
   API
========================= */

const fetchPlansApi = () =>
  axios.get(PLANS);

const fetchPlansDashboardApi = () =>
  axios.get(DASHBOARDPLANS);

const addPlanApi = (formData) =>
  axios.post(
    ADDPLANSs,
    formData
  );

const editPlanApi = ({
  publicId,
  formData,
}) =>
  axios.put(
    `${EDITPLANS}${publicId}`,
    formData
  );

const deletePlanApi = (
  publicId
) =>
  axios.delete(
    `${DELETEPLANS}${publicId}`
  );

/* =========================
   FETCH PLANS
========================= */

function* handleFetchPlans() {
  try {
    const response = yield call(
      fetchPlansApi
    );

    console.log(
      "Fetch Plans Response:",
      response
    );

    const plans =
      response?.data?.data?.plans ||
      response?.data?.data ||
      response?.data?.plans ||
      response?.data ||
      [];

    yield put(
      plansFetchSuccess(
        Array.isArray(plans)
          ? plans
          : []
      )
    );
  } catch (error) {
    yield put(
      plansFetchFailure(
        error?.response?.data
          ?.message ||
          error?.message ||
          "Failed to fetch plans"
      )
    );
  }
}

/* =========================
   FETCH DASHBOARD
========================= */

function* handleFetchPlansDashboard() {
  try {
    const response = yield call(
      fetchPlansDashboardApi
    );

    console.log(
      "Plans Dashboard Response:",
      response?.data
    );

    const dashboard =
      response?.data?.data ||
      response?.data ||
      {};

    yield put(
      plansDashboardSuccess(
        dashboard
      )
    );
  } catch (error) {
    console.error(
      "Plans Dashboard Error:",
      error
    );

    yield put(
      plansDashboardFailure(
        error?.response?.data
          ?.message ||
          error?.message ||
          "Failed to fetch plans dashboard"
      )
    );
  }
}

/* =========================
   ADD PLAN
========================= */

function* handleAddPlan(action) {
  try {
    const response = yield call(
      addPlanApi,
      action.payload
    );

    console.log(
      "Add Plan Response:",
      response
    );

    const message =
      response?.data?.message ||
      "Plan added successfully";

    const plan =
      response?.data?.data?.plan ||
      response?.data?.data ||
      response?.data?.plan ||
      null;

    yield put(
      plansAddSuccess({
        message,
        plan,
      })
    );
  } catch (error) {
    yield put(
      plansAddFailure(
        error?.response?.data
          ?.message ||
          error?.message ||
          "Failed to add plan"
      )
    );
  }
}

/* =========================
   EDIT PLAN
========================= */

function* handleEditPlan(action) {
  try {
    const {
      publicId,
      formData,
    } = action.payload;

    console.log(
      "Edit Public ID:",
      publicId
    );

    const response = yield call(
      editPlanApi,
      {
        publicId,
        formData,
      }
    );

    console.log(
      "Edit Plan Response:",
      response
    );

    const message =
      response?.data?.message ||
      "Plan updated successfully";

    const plan =
      response?.data?.data?.plan ||
      response?.data?.data ||
      response?.data?.plan ||
      null;

    yield put(
      plansEditSuccess({
        message,
        plan,
      })
    );
  } catch (error) {
    console.error(
      "Edit Plan Error:",
      error
    );

    yield put(
      plansEditFailure(
        error?.response?.data
          ?.message ||
          error?.message ||
          "Failed to update plan"
      )
    );
  }
}

/* =========================
   DELETE PLAN
========================= */

function* handleDeletePlan(action) {
  try {
    const publicId =
      action.payload;

    console.log(
      "Delete Public ID:",
      publicId
    );

    const response = yield call(
      deletePlanApi,
      publicId
    );

    console.log(
      "Delete Plan Response:",
      response
    );

    const message =
      response?.data?.message ||
      "Plan deleted successfully";

    yield put(
      plansDeleteSuccess({
        message,
        publicId,
      })
    );
  } catch (error) {
    console.error(
      "Delete Plan Error:",
      error
    );

    yield put(
      plansDeleteFailure(
        error?.response?.data
          ?.message ||
          error?.message ||
          "Failed to delete plan"
      )
    );
  }
}

/* =========================
   SAGA
========================= */

function* PlansSaga() {
  yield takeLatest(
    PLANS_FETCH_REQUEST,
    handleFetchPlans
  );

  yield takeLatest(
    PLANS_DASHBOARD_REQUEST,
    handleFetchPlansDashboard
  );

  yield takeLatest(
    PLANS_ADD_REQUEST,
    handleAddPlan
  );

  yield takeLatest(
    PLANS_EDIT_REQUEST,
    handleEditPlan
  );

  yield takeLatest(
    PLANS_DELETE_REQUEST,
    handleDeletePlan
  );
}

export default PlansSaga;