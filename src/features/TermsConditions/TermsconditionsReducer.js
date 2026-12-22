import * as T from "./TermsconditionsType";

const initialState = {
  data: null,
  loading: false,
  error: null,

  detail: null,
  detailLoading: false,
  detailError: null,

  revisions: [],
  revisionsLoading: false,
  revisionsError: null,

  publicPage: null,
  publicLoading: false,
  publicError: null,

  addLoading: false,
  addSuccess: false,
  addError: null,
  addResponse: null,

  mutationLoading: false,
  mutationSuccess: false,
  mutationError: null,
  mutationResponse: null,

  deleteLoading: false,
  deleteSuccess: false,
  deleteError: null,
  deleteResponse: null,
};

const TermsconditionsReducer = (state = initialState, action) => {
  switch (action.type) {
    case T.TERMSCONDITIONS_FETCH_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case T.TERMSCONDITIONS_FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        data: action.payload,
      };

    case T.TERMSCONDITIONS_FETCH_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case T.TERMSCONDITIONS_ADD_REQUEST:
      return {
        ...state,
        addLoading: true,
        addSuccess: false,
        addError: null,
        addResponse: null,
      };

    case T.TERMSCONDITIONS_ADD_SUCCESS:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        addResponse: action.payload,
      };

    case T.TERMSCONDITIONS_ADD_FAILURE:
      return {
        ...state,
        addLoading: false,
        addError: action.payload,
      };

    case T.TERMSCONDITIONS_ADD_RESET:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addError: null,
        addResponse: null,
      };

    case T.TERMSCONDITIONS_DETAIL_REQUEST:
      return {
        ...state,
        detailLoading: true,
        detailError: null,
        detail: null,
      };

    case T.TERMSCONDITIONS_DETAIL_SUCCESS:
      return {
        ...state,
        detailLoading: false,
        detail: action.payload,
      };

    case T.TERMSCONDITIONS_DETAIL_FAILURE:
      return {
        ...state,
        detailLoading: false,
        detailError: action.payload,
      };

    case T.TERMSCONDITIONS_REVISIONS_REQUEST:
      return {
        ...state,
        revisionsLoading: true,
        revisionsError: null,
        revisions: [],
      };

    case T.TERMSCONDITIONS_REVISIONS_SUCCESS:
      return {
        ...state,
        revisionsLoading: false,
        revisions: action.payload,
      };

    case T.TERMSCONDITIONS_REVISIONS_FAILURE:
      return {
        ...state,
        revisionsLoading: false,
        revisionsError: action.payload,
      };

    case T.TERMSCONDITIONS_PUBLIC_REQUEST:
      return {
        ...state,
        publicLoading: true,
        publicError: null,
        publicPage: null,
      };

    case T.TERMSCONDITIONS_PUBLIC_SUCCESS:
      return {
        ...state,
        publicLoading: false,
        publicPage: action.payload,
      };

    case T.TERMSCONDITIONS_PUBLIC_FAILURE:
      return {
        ...state,
        publicLoading: false,
        publicError: action.payload,
      };

    case T.TERMSCONDITIONS_MUTATION_REQUEST:
      return {
        ...state,
        mutationLoading: true,
        mutationSuccess: false,
        mutationError: null,
        mutationResponse: null,
      };

    case T.TERMSCONDITIONS_MUTATION_SUCCESS:
      return {
        ...state,
        mutationLoading: false,
        mutationSuccess: true,
        mutationResponse: action.payload,
      };

    case T.TERMSCONDITIONS_MUTATION_FAILURE:
      return {
        ...state,
        mutationLoading: false,
        mutationError: action.payload,
      };

    case T.TERMSCONDITIONS_MUTATION_RESET:
      return {
        ...state,
        mutationLoading: false,
        mutationSuccess: false,
        mutationError: null,
        mutationResponse: null,
      };

    case T.TERMSCONDITIONS_DELETE_REQUEST:
      return {
        ...state,
        deleteLoading: true,
        deleteSuccess: false,
        deleteError: null,
        deleteResponse: null,
      };

    case T.TERMSCONDITIONS_DELETE_SUCCESS:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: true,
        deleteResponse: action.payload,
      };

    case T.TERMSCONDITIONS_DELETE_FAILURE:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteError: action.payload,
      };

    case T.TERMSCONDITIONS_DELETE_RESET:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteError: null,
        deleteResponse: null,
      };

    default:
      return state;
  }
};

export default TermsconditionsReducer;