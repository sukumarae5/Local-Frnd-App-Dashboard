import {
  LANGUAGE_FETCH_REQUEST,
  LANGUAGE_FETCH_SUCCESS,
  LANGUAGE_FETCH_FAILURE,

  LANGUAGE_ADD_REQUEST,
  LANGUAGE_ADD_SUCCESS,
  LANGUAGE_ADD_FAILURE,
  LANGUAGE_ADD_CLEAR,

  LANGUAGE_EDIT_REQUEST,
  LANGUAGE_EDIT_SUCCESS,
  LANGUAGE_EDIT_FAILURE,
  LANGUAGE_EDIT_CLEAR,

  LANGUAGE_DELETE_REQUEST,
  LANGUAGE_DELETE_SUCCESS,
  LANGUAGE_DELETE_FAILURE,
  LANGUAGE_DELETE_CLEAR,
} from "./LanguageType";

const initialState = {
  /* Fetch */

  languages: [],
  loading: false,
  error: null,

  /* Add */

  addLoading: false,
  addSuccess: false,
  addMessage: "",
  addError: null,
  addedLanguage: null,

  /* Edit */

  editLoading: false,
  editSuccess: false,
  editMessage: "",
  editError: null,
  editedLanguage: null,

  /* Delete */

  deleteLoading: false,
  deleteSuccess: false,
  deleteMessage: "",
  deleteError: null,
  deletedLanguageId: null,
};

const LanguageReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {
    /* ============================================================ */
    /* Fetch                                                        */
    /* ============================================================ */

    case LANGUAGE_FETCH_REQUEST:
      return {
        ...state,

        loading: true,
        error: null,
      };

    case LANGUAGE_FETCH_SUCCESS:
      return {
        ...state,

        loading: false,
        languages: action.payload,
        error: null,
      };

    case LANGUAGE_FETCH_FAILURE:
      return {
        ...state,

        loading: false,
        languages: [],
        error: action.payload,
      };

    /* ============================================================ */
    /* Add                                                          */
    /* ============================================================ */

    case LANGUAGE_ADD_REQUEST:
      return {
        ...state,

        addLoading: true,
        addSuccess: false,
        addMessage: "",
        addError: null,
        addedLanguage: null,
      };

    case LANGUAGE_ADD_SUCCESS:
      return {
        ...state,

        addLoading: false,
        addSuccess: true,

        addMessage:
          action.payload?.message ||
          "Language added successfully",

        addedLanguage:
          action.payload?.data || null,

        addError: null,
      };

    case LANGUAGE_ADD_FAILURE:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: "",
        addError: action.payload,
        addedLanguage: null,
      };

    case LANGUAGE_ADD_CLEAR:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: "",
        addError: null,
        addedLanguage: null,
      };

    /* ============================================================ */
    /* Edit                                                         */
    /* ============================================================ */

    case LANGUAGE_EDIT_REQUEST:
      return {
        ...state,

        editLoading: true,
        editSuccess: false,
        editMessage: "",
        editError: null,
        editedLanguage: null,
      };

    case LANGUAGE_EDIT_SUCCESS:
      return {
        ...state,

        editLoading: false,
        editSuccess: true,

        editMessage:
          action.payload?.message ||
          "Language updated successfully",

        editedLanguage:
          action.payload?.data || null,

        editError: null,
      };

    case LANGUAGE_EDIT_FAILURE:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: "",
        editError: action.payload,
        editedLanguage: null,
      };

    case LANGUAGE_EDIT_CLEAR:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: "",
        editError: null,
        editedLanguage: null,
      };

    /* ============================================================ */
    /* Delete                                                       */
    /* ============================================================ */

    case LANGUAGE_DELETE_REQUEST:
      return {
        ...state,

        deleteLoading: true,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: null,
        deletedLanguageId: action.payload,
      };

    case LANGUAGE_DELETE_SUCCESS:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: true,

        deleteMessage:
          action.payload?.message ||
          "Language deleted successfully",

        deleteError: null,
      };

    case LANGUAGE_DELETE_FAILURE:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: action.payload,
      };

    case LANGUAGE_DELETE_CLEAR:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: "",
        deleteError: null,
        deletedLanguageId: null,
      };

    default:
      return state;
  }
};

export default LanguageReducer;