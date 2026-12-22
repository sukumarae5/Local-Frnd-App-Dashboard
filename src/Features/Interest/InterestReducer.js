import {
  INTEREST_FETCH_REQUEST,
  INTEREST_FETCH_SUCCESS,
  INTEREST_FETCH_FAILURE,

  INTEREST_ADD_REQUEST,
  INTEREST_ADD_SUCCESS,
  INTEREST_ADD_FAILURE,
  INTEREST_ADD_RESET,

  INTEREST_EDIT_REQUEST,
  INTEREST_EDIT_SUCCESS,
  INTEREST_EDIT_FAILURE,
  INTEREST_EDIT_RESET,

  INTEREST_DELETE_REQUEST,
  INTEREST_DELETE_SUCCESS,
  INTEREST_DELETE_FAILURE,
  INTEREST_DELETE_RESET,

  INTEREST_STATS_REQUEST,
  INTEREST_STATS_SUCCESS,
  INTEREST_STATS_FAILURE,
} from "./InterestType";


const initialState = {
  // FETCH
  interestData: [],
  pagination: null,
  loading: false,
  error: null,

  // ADD
  addLoading: false,
  addSuccess: false,
  addMessage: null,
  addError: null,
  addedInterest: null,

  // EDIT
  editLoading: false,
  editSuccess: false,
  editMessage: null,
  editError: null,
  editedInterest: null,

  // DELETE
  deleteLoading: false,
  deleteSuccess: false,
  deleteMessage: null,
  deleteError: null,
  deletedInterestId: null,

  // STATS
  statsData: null,
  statsLoading: false,
  statsError: null,
};


// ============================================================
// GET ID
// ============================================================

const getInterestId = (item) => {
  return (
    item?.id ??
    item?._id ??
    item?.interest_category_id ??
    item?.category_id ??
    item?.interest_id ??
    null
  );
};


// ============================================================
// GET PUBLIC ID
// ============================================================

const getPublicId = (item) => {
  return (
    item?.publicId ??
    item?.public_id ??
    item?.publicID ??
    null
  );
};


// ============================================================
// CHECK SAME INTEREST
// ============================================================

const isSameInterest = (
  existingItem,
  newItem
) => {
  const existingPublicId =
    getPublicId(existingItem);

  const newPublicId =
    getPublicId(newItem);


  if (
    existingPublicId &&
    newPublicId
  ) {
    return (
      String(existingPublicId) ===
      String(newPublicId)
    );
  }


  const existingId =
    getInterestId(existingItem);

  const newId =
    getInterestId(newItem);


  if (
    existingId != null &&
    newId != null
  ) {
    return (
      String(existingId) ===
      String(newId)
    );
  }


  const existingName =
    existingItem?.name ??
    existingItem?.category_name ??
    existingItem?.interest_name;


  const newName =
    newItem?.name ??
    newItem?.category_name ??
    newItem?.interest_name;


  if (
    existingName &&
    newName
  ) {
    return (
      String(existingName)
        .trim()
        .toLowerCase() ===
      String(newName)
        .trim()
        .toLowerCase()
    );
  }


  return false;
};


// ============================================================
// REDUCER
// ============================================================

const InterestReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {

    // ========================================================
    // FETCH
    // ========================================================

    case INTEREST_FETCH_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };


    case INTEREST_FETCH_SUCCESS:
      return {
        ...state,

        loading: false,

        interestData:
          Array.isArray(
            action.payload?.data
          )
            ? action.payload.data
            : [],

        pagination:
          action.payload?.pagination ??
          null,

        error: null,
      };


    case INTEREST_FETCH_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };


    // ========================================================
    // ADD
    // ========================================================

    case INTEREST_ADD_REQUEST:
      return {
        ...state,

        addLoading: true,
        addSuccess: false,
        addMessage: null,
        addError: null,
        addedInterest: null,
      };


    case INTEREST_ADD_SUCCESS: {
      const newInterest =
        action.payload?.data ??
        null;


      let updatedInterestData =
        state.interestData;


      if (
        newInterest &&
        typeof newInterest === "object" &&
        !Array.isArray(newInterest)
      ) {
        const alreadyExists =
          state.interestData.some(
            (item) =>
              isSameInterest(
                item,
                newInterest
              )
          );


        if (!alreadyExists) {
          updatedInterestData = [
            newInterest,
            ...state.interestData,
          ];
        }
      }


      let updatedPagination =
        state.pagination;


      if (
        state.pagination &&
        newInterest
      ) {
        updatedPagination = {
          ...state.pagination,
        };


        if (
          typeof state.pagination.total ===
          "number"
        ) {
          updatedPagination.total =
            state.pagination.total + 1;
        }


        if (
          typeof state.pagination.totalItems ===
          "number"
        ) {
          updatedPagination.totalItems =
            state.pagination.totalItems + 1;
        }


        if (
          typeof state.pagination.total_count ===
          "number"
        ) {
          updatedPagination.total_count =
            state.pagination.total_count + 1;
        }


        if (
          typeof state.pagination.count ===
          "number"
        ) {
          updatedPagination.count =
            state.pagination.count + 1;
        }
      }


      return {
        ...state,

        addLoading: false,
        addSuccess: true,

        addMessage:
          action.payload?.message ||
          "Interest category created",

        addError: null,

        addedInterest:
          newInterest,

        interestData:
          updatedInterestData,

        pagination:
          updatedPagination,
      };
    }


    case INTEREST_ADD_FAILURE:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: null,
        addError: action.payload,
        addedInterest: null,
      };


    case INTEREST_ADD_RESET:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addMessage: null,
        addError: null,
        addedInterest: null,
      };


    // ========================================================
    // EDIT
    // ========================================================

    case INTEREST_EDIT_REQUEST:
      return {
        ...state,

        editLoading: true,
        editSuccess: false,
        editMessage: null,
        editError: null,
        editedInterest: null,
      };


    case INTEREST_EDIT_SUCCESS: {
      const updatedInterest =
        action.payload?.data ??
        null;


      const updatedPublicId =
        action.payload?.publicId ??
        getPublicId(updatedInterest);


      const updatedInterestData =
        state.interestData.map(
          (item) => {
            const itemPublicId =
              getPublicId(item);


            if (
              itemPublicId &&
              updatedPublicId &&
              String(itemPublicId) ===
                String(updatedPublicId)
            ) {
              return {
                ...item,
                ...updatedInterest,
              };
            }


            const itemId =
              getInterestId(item);

            const updatedId =
              getInterestId(
                updatedInterest
              );


            if (
              itemId != null &&
              updatedId != null &&
              String(itemId) ===
                String(updatedId)
            ) {
              return {
                ...item,
                ...updatedInterest,
              };
            }


            return item;
          }
        );


      return {
        ...state,

        editLoading: false,
        editSuccess: true,

        editMessage:
          action.payload?.message ||
          "Interest category updated successfully",

        editError: null,

        editedInterest:
          updatedInterest,

        interestData:
          updatedInterestData,
      };
    }


    case INTEREST_EDIT_FAILURE:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: null,
        editError: action.payload,
        editedInterest: null,
      };


    case INTEREST_EDIT_RESET:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,
        editMessage: null,
        editError: null,
        editedInterest: null,
      };


    // ========================================================
    // DELETE
    // ========================================================

    case INTEREST_DELETE_REQUEST:
      return {
        ...state,

        deleteLoading: true,
        deleteSuccess: false,
        deleteMessage: null,
        deleteError: null,
        deletedInterestId: null,
      };


    case INTEREST_DELETE_SUCCESS:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: true,

        deleteMessage:
          action.payload?.message ||
          "Interest category deleted successfully",

        deleteError: null,

        deletedInterestId:
          action.payload?.publicId ??
          action.payload?.id ??
          null,
      };


    case INTEREST_DELETE_FAILURE:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: null,
        deleteError: action.payload,
        deletedInterestId: null,
      };


    case INTEREST_DELETE_RESET:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteMessage: null,
        deleteError: null,
        deletedInterestId: null,
      };


    // ========================================================
    // STATS
    // ========================================================

    case INTEREST_STATS_REQUEST:
      return {
        ...state,

        statsLoading: true,
        statsError: null,
      };


    case INTEREST_STATS_SUCCESS:
      return {
        ...state,

        statsLoading: false,

        statsData:
          action.payload ?? null,

        statsError: null,
      };


    case INTEREST_STATS_FAILURE:
      return {
        ...state,

        statsLoading: false,

        statsError:
          action.payload,
      };


    default:
      return state;
  }
};


export default InterestReducer;