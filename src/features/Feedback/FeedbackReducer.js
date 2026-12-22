
import * as types from "./FeedbackType";

const initialState = {
  feedbackList: [],
  selectedFeedback: null,
  loading: false,
  actionLoading: false,
  error: null,
  success: null,
  statusResponseMessage: null,
};

// GET FEEDBACK ID
const getFeedbackId = (item) =>
  item?.feedbackId ??
  item?.feedback_id ??
  item?.id;

// NORMALIZE GET ALL RESPONSE
const normalizeFeedbackList = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  const candidates = [
    payload?.data?.feedbacks,
    payload?.data?.feedback,
    payload?.data?.items,
    payload?.data?.results,
    payload?.data?.rows,
    payload?.data?.data,
    payload?.data,
    payload?.feedbacks,
    payload?.feedback,
    payload?.items,
    payload?.results,
    payload?.rows,
  ];

  return candidates.find(Array.isArray) ?? [];
};

// NORMALIZE GET BY ID RESPONSE
const normalizeFeedbackItem = (payload) => {
  const candidates = [
    payload?.data?.feedback,
    payload?.data?.feedbackData,
    payload?.data?.data,
    payload?.feedback,
    payload?.data,
    payload,
  ];

  return (
    candidates.find(
      (item) =>
        item &&
        typeof item === "object" &&
        !Array.isArray(item) &&
        getFeedbackId(item) != null
    ) ?? null
  );
};

// UPDATE PARTICULAR FEEDBACK RECORD
const updateFeedbackRecord = (
  state,
  payload,
  successType
) => {
  const {
    feedbackId,
    data = {},
    response,
  } = payload;

  const responseRecord =
    normalizeFeedbackItem(response);

  const updatedFields = {
    ...data,
    ...(responseRecord || {}),
  };

  const matches = (item) =>
    item &&
    String(getFeedbackId(item)) ===
      String(feedbackId);

  return {
    ...state,

    actionLoading: false,
    error: null,
    success: successType,

    // UPDATE PARTICULAR ROW
    feedbackList: state.feedbackList.map((item) =>
      matches(item)
        ? {
            ...item,
            ...updatedFields,
          }
        : item
    ),

    // UPDATE SELECTED FEEDBACK
    selectedFeedback: matches(
      state.selectedFeedback
    )
      ? {
          ...state.selectedFeedback,
          ...updatedFields,
        }
      : state.selectedFeedback,
  };
};

// FEEDBACK REDUCER
const FeedbackReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {
    // ==============================
    // GET ALL FEEDBACK
    // ==============================

    case types.FEEDBACK_FETCH_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case types.FEEDBACK_FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        feedbackList: normalizeFeedbackList(
          action.payload
        ),
        error: null,
      };

    case types.FEEDBACK_FETCH_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // ==============================
    // GET FEEDBACK BY ID
    // ==============================

    case types.FEEDBACK_GET_BY_ID_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,

        // Do not clear selectedFeedback here.
        // Keeps the Edit modal mounted.
      };

    case types.FEEDBACK_GET_BY_ID_SUCCESS:
      return {
        ...state,
        loading: false,
        selectedFeedback:
          normalizeFeedbackItem(
            action.payload
          ),
        error: null,
      };

    case types.FEEDBACK_GET_BY_ID_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // ==============================
    // CREATE FEEDBACK
    // ==============================

    case types.FEEDBACK_CREATE_REQUEST:
      return {
        ...state,
        actionLoading: true,
        error: null,
        success: null,
      };

    case types.FEEDBACK_CREATE_SUCCESS:
      return {
        ...state,
        actionLoading: false,
        error: null,
        success: "created",
      };

    case types.FEEDBACK_CREATE_FAILURE:
      return {
        ...state,
        actionLoading: false,
        error: action.payload,
        success: null,
      };

    // ==============================
    // UPDATE FEEDBACK STATUS
    // ==============================

    case types.FEEDBACK_STATUS_REQUEST:
      return {
        ...state,
        actionLoading: true,
        error: null,
        success: null,
        statusResponseMessage: null,
      };

    case types.FEEDBACK_STATUS_SUCCESS:
      return {
        ...updateFeedbackRecord(
          state,
          action.payload,
          "status"
        ),

        // Store the actual backend message.
        statusResponseMessage:
          action.payload?.response?.message ??
          action.payload?.response?.data
            ?.message ??
          null,
      };

    case types.FEEDBACK_STATUS_FAILURE:
      return {
        ...state,
        actionLoading: false,
        error: action.payload,
        success: null,
        statusResponseMessage: null,
      };

    // ==============================
    // ASSIGN FEEDBACK TO ADMIN
    // ==============================

    case types.FEEDBACK_ASSIGN_REQUEST:
      return {
        ...state,
        actionLoading: true,
        error: null,
        success: null,
      };

    case types.FEEDBACK_ASSIGN_SUCCESS:
      return updateFeedbackRecord(
        state,
        action.payload,
        "assigned"
      );

    case types.FEEDBACK_ASSIGN_FAILURE:
      return {
        ...state,
        actionLoading: false,
        error: action.payload,
        success: null,
      };

    // ==============================
    // UPDATE FEEDBACK PRIORITY
    // ==============================

    case types.FEEDBACK_PRIORITY_REQUEST:
      return {
        ...state,
        actionLoading: true,
        error: null,
        success: null,
      };

    case types.FEEDBACK_PRIORITY_SUCCESS:
      return updateFeedbackRecord(
        state,
        action.payload,
        "priority"
      );

    case types.FEEDBACK_PRIORITY_FAILURE:
      return {
        ...state,
        actionLoading: false,
        error: action.payload,
        success: null,
      };

    // ==============================
    // CLEAR ERROR
    // ==============================

    case types.FEEDBACK_CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    // ==============================
    // CLEAR SUCCESS
    // ==============================

    case types.FEEDBACK_CLEAR_SUCCESS:
      return {
        ...state,
        success: null,
        statusResponseMessage: null,
      };

    default:
      return state;
  }
};

export default FeedbackReducer;
