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


const initialState = {
  // =========================
  // GET OFFERS
  // =========================

  offers: [],
  pagination: null,
  loading: false,
  error: null,


  // =========================
  // DASHBOARD
  // =========================

  dashboard: {},
  dashboardLoading: false,
  dashboardError: null,


  // =========================
  // ADD
  // =========================

  addLoading: false,
  addSuccess: false,
  addMessage: "",
  addError: null,


  // =========================
  // EDIT
  // =========================

  editLoading: false,
  editSuccess: false,
  editMessage: "",
  editError: null,


  // =========================
  // DELETE
  // =========================

  deleteLoading: false,
  deleteSuccess: false,
  deleteMessage: "",
  deleteError: null,
};


const OffersReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {

    // ==================================================
    // GET OFFERS
    // ==================================================

    case GET_OFFERS_REQUEST:
      return {
        ...state,

        loading: true,
        error: null,
      };


    case GET_OFFERS_SUCCESS:
      return {
        ...state,

        loading: false,
        offers: action.payload.offers,
        pagination: action.payload.pagination,
        error: null,
      };


    case GET_OFFERS_FAILURE:
      return {
        ...state,

        loading: false,
        error: action.payload,
      };


    // ==================================================
    // GET DASHBOARD
    // ==================================================

    case GET_OFFERS_DASHBOARD_REQUEST:
      return {
        ...state,

        dashboardLoading: true,
        dashboardError: null,
      };


    case GET_OFFERS_DASHBOARD_SUCCESS:
      return {
        ...state,

        dashboardLoading: false,
        dashboard: action.payload || {},
        dashboardError: null,
      };


    case GET_OFFERS_DASHBOARD_FAILURE:
      return {
        ...state,

        dashboardLoading: false,
        dashboardError: action.payload,
      };


    // ==================================================
    // ADD OFFER
    // ==================================================

    case ADD_OFFER_REQUEST:
      return {
        ...state,

        addLoading: true,
        addSuccess: false,
        addMessage: "",
        addError: null,
      };


    case ADD_OFFER_SUCCESS:
      return {
        ...state,

        addLoading: false,
        addSuccess: true,

        addMessage:
          action.payload?.message ||
          "Offer added successfully",

        addError: null,
      };


    case ADD_OFFER_FAILURE:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: "",
        addError: action.payload,
      };


    case CLEAR_ADD_OFFER_STATUS:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: "",
        addError: null,
      };


    // ==================================================
    // EDIT OFFER
    // ==================================================

    case EDIT_OFFER_REQUEST:
      return {
        ...state,

        editLoading: true,
        editSuccess: false,
        editMessage: "",
        editError: null,
      };


    case EDIT_OFFER_SUCCESS:
      return {
        ...state,

        editLoading: false,
        editSuccess: true,

        editMessage:
          action.payload?.message ||
          "Offer updated successfully",

        editError: null,
      };


    case EDIT_OFFER_FAILURE:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: "",
        editError: action.payload,
      };


    case CLEAR_EDIT_OFFER_STATUS:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: "",
        editError: null,
      };


    // ==================================================
    // DELETE OFFER
    // ==================================================

    case DELETE_OFFER_REQUEST:
      return {
        ...state,

        deleteLoading: true,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: null,
      };


    case DELETE_OFFER_SUCCESS:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: true,

        deleteMessage:
          action.payload?.message ||
          "Offer deleted successfully",

        deleteError: null,
      };


    case DELETE_OFFER_FAILURE:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: action.payload,
      };


    case CLEAR_DELETE_OFFER_STATUS:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: null,
      };


    default:
      return state;
  }
};

export default OffersReducer;