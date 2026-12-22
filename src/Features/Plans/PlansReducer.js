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

const initialState = {
  /* TABLE */
  plans: [],
  loading: false,
  error: null,

  /* DASHBOARD */
  dashboard: {},
  dashboardLoading: false,
  dashboardError: null,

  /* ADD */
  addLoading: false,
  addSuccess: false,
  addMessage: "",
  addError: null,
  addedPlan: null,

  /* EDIT */
  editLoading: false,
  editSuccess: false,
  editMessage: "",
  editError: null,
  editedPlan: null,

  /* DELETE */
  deleteLoading: false,
  deleteSuccess: false,
  deleteMessage: "",
  deleteError: null,
  deletedPublicId: null,
};

const PlansReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {
    /* =========================
       FETCH
    ========================= */

    case PLANS_FETCH_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case PLANS_FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        plans: action.payload,
        error: null,
      };

    case PLANS_FETCH_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    /* =========================
       DASHBOARD
    ========================= */

    case PLANS_DASHBOARD_REQUEST:
      return {
        ...state,
        dashboardLoading: true,
        dashboardError: null,
      };

    case PLANS_DASHBOARD_SUCCESS:
      return {
        ...state,
        dashboardLoading: false,
        dashboard: action.payload,
        dashboardError: null,
      };

    case PLANS_DASHBOARD_FAILURE:
      return {
        ...state,
        dashboardLoading: false,
        dashboardError: action.payload,
      };

    /* =========================
       ADD
    ========================= */

    case PLANS_ADD_REQUEST:
      return {
        ...state,
        addLoading: true,
        addSuccess: false,
        addMessage: "",
        addError: null,
        addedPlan: null,
      };

    case PLANS_ADD_SUCCESS:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        addMessage:
          action.payload.message,
        addedPlan:
          action.payload.plan,
        addError: null,
      };

    case PLANS_ADD_FAILURE:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addMessage: "",
        addError: action.payload,
        addedPlan: null,
      };

    case PLANS_ADD_RESET:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addMessage: "",
        addError: null,
        addedPlan: null,
      };

    /* =========================
       EDIT
    ========================= */

    case PLANS_EDIT_REQUEST:
      return {
        ...state,
        editLoading: true,
        editSuccess: false,
        editMessage: "",
        editError: null,
        editedPlan: null,
      };

    case PLANS_EDIT_SUCCESS:
      return {
        ...state,
        editLoading: false,
        editSuccess: true,
        editMessage:
          action.payload.message,
        editedPlan:
          action.payload.plan,
        editError: null,
      };

    case PLANS_EDIT_FAILURE:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editMessage: "",
        editError: action.payload,
        editedPlan: null,
      };

    case PLANS_EDIT_RESET:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editMessage: "",
        editError: null,
        editedPlan: null,
      };

    /* =========================
       DELETE
    ========================= */

    case PLANS_DELETE_REQUEST:
      return {
        ...state,
        deleteLoading: true,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: null,
        deletedPublicId: null,
      };

    case PLANS_DELETE_SUCCESS:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: true,
        deleteMessage:
          action.payload.message,
        deletedPublicId:
          action.payload.publicId,
        deleteError: null,
      };

    case PLANS_DELETE_FAILURE:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: action.payload,
        deletedPublicId: null,
      };

    case PLANS_DELETE_RESET:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: null,
        deletedPublicId: null,
      };

    default:
      return state;
  }
};

export default PlansReducer;