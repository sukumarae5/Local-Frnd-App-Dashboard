import {
  // FETCH
  LIFESTYLE_CATEGORIES_FETCH_REQUEST,
  LIFESTYLE_CATEGORIES_FETCH_SUCCESS,
  LIFESTYLE_CATEGORIES_FETCH_FAILURE,

  // ADD
  LIFESTYLE_CATEGORIES_ADD_REQUEST,
  LIFESTYLE_CATEGORIES_ADD_SUCCESS,
  LIFESTYLE_CATEGORIES_ADD_FAILURE,
  LIFESTYLE_CATEGORIES_ADD_RESET,

  // EDIT
  LIFESTYLE_CATEGORIES_EDIT_REQUEST,
  LIFESTYLE_CATEGORIES_EDIT_SUCCESS,
  LIFESTYLE_CATEGORIES_EDIT_FAILURE,
  LIFESTYLE_CATEGORIES_EDIT_RESET,

  // DELETE
  LIFESTYLE_CATEGORIES_DELETE_REQUEST,
  LIFESTYLE_CATEGORIES_DELETE_SUCCESS,
  LIFESTYLE_CATEGORIES_DELETE_FAILURE,
  LIFESTYLE_CATEGORIES_DELETE_RESET,
} from "./LifestyleCategoriesType";


const initialState = {
  // =========================================================
  // FETCH
  // =========================================================

  loading: false,
  lifestyleCategories: [],
  error: null,


  // =========================================================
  // ADD
  // =========================================================

  addLoading: false,
  addSuccess: false,
  addMessage: null,
  addError: null,


  // =========================================================
  // EDIT
  // =========================================================

  editLoading: false,
  editSuccess: false,
  editMessage: null,
  editError: null,


  // =========================================================
  // DELETE
  // =========================================================

  deleteLoading: false,
  deleteSuccess: false,
  deleteMessage: null,
  deleteError: null,
};


const lifestyleCategoriesReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {

    // =========================================================
    // FETCH
    // =========================================================

    case LIFESTYLE_CATEGORIES_FETCH_REQUEST:
      return {
        ...state,

        loading: true,
        error: null,
      };


    case LIFESTYLE_CATEGORIES_FETCH_SUCCESS:
      return {
        ...state,

        loading: false,

        lifestyleCategories: Array.isArray(
          action.payload
        )
          ? action.payload
          : [],

        error: null,
      };


    case LIFESTYLE_CATEGORIES_FETCH_FAILURE:
      return {
        ...state,

        loading: false,

        lifestyleCategories: [],

        error: action.payload,
      };


    // =========================================================
    // ADD
    // =========================================================

    case LIFESTYLE_CATEGORIES_ADD_REQUEST:
      return {
        ...state,

        addLoading: true,
        addSuccess: false,
        addMessage: null,
        addError: null,
      };


    case LIFESTYLE_CATEGORIES_ADD_SUCCESS:
      return {
        ...state,

        addLoading: false,
        addSuccess: true,

        addMessage:
          action.payload?.message ||
          "Lifestyle category added successfully",

        addError: null,
      };


    case LIFESTYLE_CATEGORIES_ADD_FAILURE:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: null,

        addError: action.payload,
      };


    case LIFESTYLE_CATEGORIES_ADD_RESET:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: null,
        addError: null,
      };


    // =========================================================
    // EDIT
    // =========================================================

    case LIFESTYLE_CATEGORIES_EDIT_REQUEST:
      return {
        ...state,

        editLoading: true,
        editSuccess: false,
        editMessage: null,
        editError: null,
      };


    case LIFESTYLE_CATEGORIES_EDIT_SUCCESS:
      return {
        ...state,

        editLoading: false,
        editSuccess: true,

        editMessage:
          action.payload?.message ||
          "Lifestyle category updated successfully",

        editError: null,
      };


    case LIFESTYLE_CATEGORIES_EDIT_FAILURE:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: null,

        editError: action.payload,
      };


    case LIFESTYLE_CATEGORIES_EDIT_RESET:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: null,
        editError: null,
      };


    // =========================================================
    // DELETE
    // =========================================================

    case LIFESTYLE_CATEGORIES_DELETE_REQUEST:
      return {
        ...state,

        deleteLoading: true,
        deleteSuccess: false,
        deleteMessage: null,
        deleteError: null,
      };


    case LIFESTYLE_CATEGORIES_DELETE_SUCCESS:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: true,

        deleteMessage:
          action.payload?.message ||
          "Lifestyle category deleted successfully",

        deleteError: null,
      };


    case LIFESTYLE_CATEGORIES_DELETE_FAILURE:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: null,

        deleteError: action.payload,
      };


    case LIFESTYLE_CATEGORIES_DELETE_RESET:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: null,
        deleteError: null,
      };


    default:
      return state;
  }
};


export default lifestyleCategoriesReducer;