
import {
  ABOUTUS_FETCH_REQUEST,
  ABOUTUS_FETCH_SUCCESS,
  ABOUTUS_FETCH_FAILURE,
  ABOUTUS_ADD_REQUEST,
  ABOUTUS_ADD_SUCCESS,
  ABOUTUS_ADD_FAILURE,
  ABOUTUS_EDIT_REQUEST,
  ABOUTUS_EDIT_SUCCESS,
  ABOUTUS_EDIT_FAILURE,
  ABOUTUS_EDIT_RESET,
  ABOUTUS_DELETE_REQUEST,
  ABOUTUS_DELETE_SUCCESS,
  ABOUTUS_DELETE_FAILURE,
  ABOUTUS_DELETE_RESET,
  ABOUTUS_PUBLISH_REQUEST,
  ABOUTUS_PUBLISH_SUCCESS,
  ABOUTUS_PUBLISH_FAILURE,
  ABOUTUS_PUBLISH_RESET,
  ABOUTUS_DRAFT_REQUEST,
  ABOUTUS_DRAFT_SUCCESS,
  ABOUTUS_DRAFT_FAILURE,
  ABOUTUS_DRAFT_RESET,
} from "./AboutusType";

const initialState = {
  aboutus: null,
  loading: false,
  error: null,

  addLoading: false,
  addSuccess: false,
  addResponse: null,
  addError: null,

  editLoading: false,
  editSuccess: false,
  editResponse: null,
  editError: null,

  deleteLoading: false,
  deleteSuccess: false,
  deleteResponse: null,
  deleteError: null,

  publishLoading: false,
  publishSuccess: false,
  publishResponse: null,
  publishError: null,

  draftLoading: false,
  draftSuccess: false,
  draftResponse: null,
  draftError: null,
};

const AboutusReducer = (state = initialState, action) => {
  switch (action.type) {
    // GET
    case ABOUTUS_FETCH_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case ABOUTUS_FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        aboutus: action.payload,
        error: null,
      };

    case ABOUTUS_FETCH_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // ADD
    case ABOUTUS_ADD_REQUEST:
      return {
        ...state,
        addLoading: true,
        addSuccess: false,
        addResponse: null,
        addError: null,
      };

    case ABOUTUS_ADD_SUCCESS:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        addResponse: action.payload,
        addError: null,
      };

    case ABOUTUS_ADD_FAILURE:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addError: action.payload,
      };

    // EDIT
    case ABOUTUS_EDIT_REQUEST:
      return {
        ...state,
        editLoading: true,
        editSuccess: false,
        editResponse: null,
        editError: null,
      };

    case ABOUTUS_EDIT_SUCCESS:
      return {
        ...state,
        editLoading: false,
        editSuccess: true,
        editResponse: action.payload,
        editError: null,
      };

    case ABOUTUS_EDIT_FAILURE:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editError: action.payload,
      };

    case ABOUTUS_EDIT_RESET:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editResponse: null,
        editError: null,
      };

    // DELETE
    case ABOUTUS_DELETE_REQUEST:
      return {
        ...state,
        deleteLoading: true,
        deleteSuccess: false,
        deleteResponse: null,
        deleteError: null,
      };

    case ABOUTUS_DELETE_SUCCESS:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: true,
        deleteResponse: action.payload,
        deleteError: null,
      };

    case ABOUTUS_DELETE_FAILURE:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteResponse: null,
        deleteError: action.payload,
      };

    case ABOUTUS_DELETE_RESET:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteResponse: null,
        deleteError: null,
      };

    // PUBLISH
    case ABOUTUS_PUBLISH_REQUEST:
      return {
        ...state,
        publishLoading: true,
        publishSuccess: false,
        publishResponse: null,
        publishError: null,
      };

    case ABOUTUS_PUBLISH_SUCCESS:
      return {
        ...state,
        publishLoading: false,
        publishSuccess: true,
        publishResponse: action.payload,
        publishError: null,
      };

    case ABOUTUS_PUBLISH_FAILURE:
      return {
        ...state,
        publishLoading: false,
        publishSuccess: false,
        publishResponse: null,
        publishError: action.payload,
      };

    case ABOUTUS_PUBLISH_RESET:
      return {
        ...state,
        publishLoading: false,
        publishSuccess: false,
        publishResponse: null,
        publishError: null,
      };

    // SAVE DRAFT
    case ABOUTUS_DRAFT_REQUEST:
      return {
        ...state,
        draftLoading: true,
        draftSuccess: false,
        draftResponse: null,
        draftError: null,
      };

    case ABOUTUS_DRAFT_SUCCESS:
      return {
        ...state,
        draftLoading: false,
        draftSuccess: true,
        draftResponse: action.payload,
        draftError: null,
      };

    case ABOUTUS_DRAFT_FAILURE:
      return {
        ...state,
        draftLoading: false,
        draftSuccess: false,
        draftResponse: null,
        draftError: action.payload,
      };

    case ABOUTUS_DRAFT_RESET:
      return {
        ...state,
        draftLoading: false,
        draftSuccess: false,
        draftResponse: null,
        draftError: null,
      };

    default:
      return state;
  }
};

export default AboutusReducer;
