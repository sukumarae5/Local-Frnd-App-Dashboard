import {
  LIFESTYLE_FETCH_REQUEST,
  LIFESTYLE_FETCH_SUCCESS,
  LIFESTYLE_FETCH_FAILURE,

  LIFESTYLE_ADD_REQUEST,
  LIFESTYLE_ADD_SUCCESS,
  LIFESTYLE_ADD_FAILURE,

  LIFESTYLE_UPDATE_REQUEST,
  LIFESTYLE_UPDATE_SUCCESS,
  LIFESTYLE_UPDATE_FAILURE,
  LIFESTYLE_UPDATE_RESET,

  LIFESTYLE_DELETE_REQUEST,
  LIFESTYLE_DELETE_SUCCESS,
  LIFESTYLE_DELETE_FAILURE,
  LIFESTYLE_DELETE_RESET,
} from "./LifestyleType";

const initialState = {
  lifestyles: {
    items: [],

    meta: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
  },

  // FETCH
  loading: false,
  error: null,

  // ADD
  addLoading: false,
  addSuccess: false,
  addError: null,

  // UPDATE
  updateLoading: false,
  updateSuccess: false,
  updateError: null,
  updateMessage: null,
  updatedLifestyle: null,

  // DELETE
  deleteLoading: false,
  deleteSuccess: false,
  deleteError: null,
  deleteMessage: null,
  deletedPublicId: null,
};

const lifestyleReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {

    // =========================================================
    // FETCH
    // =========================================================

    case LIFESTYLE_FETCH_REQUEST:
      return {
        ...state,

        loading: true,
        error: null,
      };

    case LIFESTYLE_FETCH_SUCCESS:
      return {
        ...state,

        loading: false,

        lifestyles:
          action.payload,

        error: null,
      };

    case LIFESTYLE_FETCH_FAILURE:
      return {
        ...state,

        loading: false,

        error:
          action.payload,
      };

    // =========================================================
    // ADD
    // =========================================================

    case LIFESTYLE_ADD_REQUEST:
      return {
        ...state,

        addLoading: true,

        addSuccess: false,

        addError: null,
      };

    case LIFESTYLE_ADD_SUCCESS: {
      const currentItems =
        Array.isArray(
          state.lifestyles?.items
        )
          ? state.lifestyles.items
          : [];

      const newLifestyle =
        action.payload?.data ||
        action.payload;

      return {
        ...state,

        addLoading: false,

        addSuccess: true,

        addError: null,

        lifestyles: {
          ...state.lifestyles,

          items:
            newLifestyle
              ? [
                  ...currentItems,
                  newLifestyle,
                ]
              : currentItems,

          meta: {
            ...(
              state.lifestyles?.meta ||
              {}
            ),

            total:
              Number(
                state.lifestyles
                  ?.meta?.total || 0
              ) + 1,
          },
        },
      };
    }

    case LIFESTYLE_ADD_FAILURE:
      return {
        ...state,

        addLoading: false,

        addSuccess: false,

        addError:
          action.payload,
      };

    // =========================================================
    // UPDATE
    // =========================================================

    case LIFESTYLE_UPDATE_REQUEST:
      return {
        ...state,

        updateLoading: true,

        updateSuccess: false,

        updateError: null,

        updateMessage: null,

        updatedLifestyle: null,
      };

    case LIFESTYLE_UPDATE_SUCCESS:
      return {
        ...state,

        updateLoading: false,

        updateSuccess: true,

        updateError: null,

        updateMessage:
          action.payload?.message ||
          "Lifestyle updated successfully",

        updatedLifestyle:
          action.payload?.data ||
          null,
      };

    case LIFESTYLE_UPDATE_FAILURE:
      return {
        ...state,

        updateLoading: false,

        updateSuccess: false,

        updateError:
          action.payload,

        updateMessage: null,
      };

    case LIFESTYLE_UPDATE_RESET:
      return {
        ...state,

        updateLoading: false,

        updateSuccess: false,

        updateError: null,

        updateMessage: null,

        updatedLifestyle: null,
      };

    // =========================================================
    // DELETE
    // =========================================================

    case LIFESTYLE_DELETE_REQUEST:
      return {
        ...state,

        deleteLoading: true,

        deleteSuccess: false,

        deleteError: null,

        deleteMessage: null,

        deletedPublicId:
          action.payload,
      };

    case LIFESTYLE_DELETE_SUCCESS:
      return {
        ...state,

        deleteLoading: false,

        deleteSuccess: true,

        deleteError: null,

        deleteMessage:
          action.payload?.message ||
          "Lifestyle deleted successfully",
      };

    case LIFESTYLE_DELETE_FAILURE:
      return {
        ...state,

        deleteLoading: false,

        deleteSuccess: false,

        deleteError:
          action.payload,

        deleteMessage: null,
      };

    case LIFESTYLE_DELETE_RESET:
      return {
        ...state,

        deleteLoading: false,

        deleteSuccess: false,

        deleteError: null,

        deleteMessage: null,

        deletedPublicId: null,
      };

    default:
      return state;
  }
};

export default lifestyleReducer;