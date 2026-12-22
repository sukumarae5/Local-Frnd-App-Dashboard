
import {
  CONTACTUS_FETCH_REQUEST,
  CONTACTUS_FETCH_SUCCESS,
  CONTACTUS_FETCH_FAILURE,

  CONTACTUS_ADD_REQUEST,
  CONTACTUS_ADD_SUCCESS,
  CONTACTUS_ADD_FAILURE,
  CONTACTUS_ADD_RESET,

  CONTACTUS_EDIT_REQUEST,
  CONTACTUS_EDIT_SUCCESS,
  CONTACTUS_EDIT_FAILURE,
  CONTACTUS_EDIT_RESET,

  CONTACTUS_SECTION_EDIT_REQUEST,
  CONTACTUS_SECTION_EDIT_SUCCESS,
  CONTACTUS_SECTION_EDIT_FAILURE,
  CONTACTUS_SECTION_EDIT_RESET,

  CONTACTUS_SECTION_DELETE_REQUEST,
  CONTACTUS_SECTION_DELETE_SUCCESS,
  CONTACTUS_SECTION_DELETE_FAILURE,
  CONTACTUS_SECTION_DELETE_RESET,

  CONTACTUS_STATUS_REQUEST,
  CONTACTUS_STATUS_SUCCESS,
  CONTACTUS_STATUS_FAILURE,
  CONTACTUS_STATUS_RESET,

  CONTACTUS_PUBLISH_REQUEST,
  CONTACTUS_PUBLISH_SUCCESS,
  CONTACTUS_PUBLISH_FAILURE,
  CONTACTUS_PUBLISH_RESET,
} from "./ContactusType";

// ======================================
// INITIAL STATE
// ======================================

const initialState = {
  contactusData: [],
  fetchLoading: false,
  fetchError: null,

  // Existing Add
  addLoading: false,
  addSuccess: false,
  addResponse: null,
  addPayload: null,
  addError: null,

  // Existing table Edit
  editLoading: false,
  editSuccess: false,
  editResponse: null,
  editError: null,

  // Existing section Edit
  sectionEditLoading: false,
  sectionEditSuccess: false,
  sectionEditResponse: null,
  sectionEditError: null,

  // Existing section Delete
  sectionDeleteLoading: false,
  sectionDeleteSuccess: false,
  sectionDeleteResponse: null,
  sectionDeleteError: null,

  // NEW: Save Draft
  statusLoading: false,
  statusSuccess: false,
  statusResponse: null,
  statusError: null,

  // NEW: Publish
  publishLoading: false,
  publishSuccess: false,
  publishResponse: null,
  publishError: null,
};

// ======================================
// REDUCER
// ======================================

const ContactusReducer = (state = initialState, action) => {
  switch (action.type) {
    // ==================================
    // GET
    // ==================================

    case CONTACTUS_FETCH_REQUEST:
      return {
        ...state,
        fetchLoading: true,
        fetchError: null,
      };

    case CONTACTUS_FETCH_SUCCESS:
      return {
        ...state,
        fetchLoading: false,
        contactusData: Array.isArray(action.payload)
          ? action.payload
          : [],
        fetchError: null,
      };

    case CONTACTUS_FETCH_FAILURE:
      return {
        ...state,
        fetchLoading: false,
        fetchError: action.payload,
      };

    // ==================================
    // ADD
    // ==================================

    case CONTACTUS_ADD_REQUEST:
      return {
        ...state,
        addLoading: true,
        addSuccess: false,
        addResponse: null,
        addPayload: action.payload,
        addError: null,
      };

    case CONTACTUS_ADD_SUCCESS:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        addResponse: action.payload.response,
        addPayload: action.payload.submitted,
        addError: null,
      };

    case CONTACTUS_ADD_FAILURE:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addResponse: null,
        addError: action.payload,
      };

    case CONTACTUS_ADD_RESET:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addResponse: null,
        addPayload: null,
        addError: null,
      };

    // ==================================
    // EXISTING TABLE EDIT
    // ==================================

    case CONTACTUS_EDIT_REQUEST:
      return {
        ...state,
        editLoading: true,
        editSuccess: false,
        editResponse: null,
        editError: null,
      };

    case CONTACTUS_EDIT_SUCCESS:
      return {
        ...state,
        editLoading: false,
        editSuccess: true,
        editResponse: action.payload,
        editError: null,
      };

    case CONTACTUS_EDIT_FAILURE:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editResponse: null,
        editError: action.payload,
      };

    case CONTACTUS_EDIT_RESET:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editResponse: null,
        editError: null,
      };

    // ==================================
    // SECTION PATCH
    // ==================================

    case CONTACTUS_SECTION_EDIT_REQUEST:
      return {
        ...state,
        sectionEditLoading: true,
        sectionEditSuccess: false,
        sectionEditResponse: null,
        sectionEditError: null,
      };

    case CONTACTUS_SECTION_EDIT_SUCCESS:
      return {
        ...state,
        sectionEditLoading: false,
        sectionEditSuccess: true,
        sectionEditResponse: action.payload,
        sectionEditError: null,
      };

    case CONTACTUS_SECTION_EDIT_FAILURE:
      return {
        ...state,
        sectionEditLoading: false,
        sectionEditSuccess: false,
        sectionEditResponse: null,
        sectionEditError: action.payload,
      };

    case CONTACTUS_SECTION_EDIT_RESET:
      return {
        ...state,
        sectionEditLoading: false,
        sectionEditSuccess: false,
        sectionEditResponse: null,
        sectionEditError: null,
      };

    // ==================================
    // SECTION DELETE
    // ==================================

    case CONTACTUS_SECTION_DELETE_REQUEST:
      return {
        ...state,
        sectionDeleteLoading: true,
        sectionDeleteSuccess: false,
        sectionDeleteResponse: null,
        sectionDeleteError: null,
      };

    case CONTACTUS_SECTION_DELETE_SUCCESS:
      return {
        ...state,
        sectionDeleteLoading: false,
        sectionDeleteSuccess: true,
        sectionDeleteResponse: action.payload,
        sectionDeleteError: null,
      };

    case CONTACTUS_SECTION_DELETE_FAILURE:
      return {
        ...state,
        sectionDeleteLoading: false,
        sectionDeleteSuccess: false,
        sectionDeleteResponse: null,
        sectionDeleteError: action.payload,
      };

    case CONTACTUS_SECTION_DELETE_RESET:
      return {
        ...state,
        sectionDeleteLoading: false,
        sectionDeleteSuccess: false,
        sectionDeleteResponse: null,
        sectionDeleteError: null,
      };

    // ==================================
    // NEW STATUS PATCH
    // ==================================

    case CONTACTUS_STATUS_REQUEST:
      return {
        ...state,
        statusLoading: true,
        statusSuccess: false,
        statusResponse: null,
        statusError: null,
      };

    case CONTACTUS_STATUS_SUCCESS:
      return {
        ...state,
        statusLoading: false,
        statusSuccess: true,
        statusResponse: action.payload,
        statusError: null,
      };

    case CONTACTUS_STATUS_FAILURE:
      return {
        ...state,
        statusLoading: false,
        statusSuccess: false,
        statusResponse: null,
        statusError: action.payload,
      };

    case CONTACTUS_STATUS_RESET:
      return {
        ...state,
        statusLoading: false,
        statusSuccess: false,
        statusResponse: null,
        statusError: null,
      };

    // ==================================
    // NEW PUBLISH POST
    // ==================================

    case CONTACTUS_PUBLISH_REQUEST:
      return {
        ...state,
        publishLoading: true,
        publishSuccess: false,
        publishResponse: null,
        publishError: null,
      };

    case CONTACTUS_PUBLISH_SUCCESS:
      return {
        ...state,
        publishLoading: false,
        publishSuccess: true,
        publishResponse: action.payload,
        publishError: null,
      };

    case CONTACTUS_PUBLISH_FAILURE:
      return {
        ...state,
        publishLoading: false,
        publishSuccess: false,
        publishResponse: null,
        publishError: action.payload,
      };

    case CONTACTUS_PUBLISH_RESET:
      return {
        ...state,
        publishLoading: false,
        publishSuccess: false,
        publishResponse: null,
        publishError: null,
      };

    default:
      return state;
  }
};

export default ContactusReducer;
