
import {
  FAQ_FETCH_REQUEST,
  FAQ_FETCH_SUCCESS,
  FAQ_FETCH_FAILURE,
  FAQ_ADD_REQUEST,
  FAQ_ADD_SUCCESS,
  FAQ_ADD_FAILURE,
  FAQ_ADD_RESET,
  FAQ_CATEGORY_ADD_REQUEST,
  FAQ_CATEGORY_ADD_SUCCESS,
  FAQ_CATEGORY_ADD_FAILURE,
  FAQ_CATEGORY_ADD_RESET,
  FAQ_EDIT_REQUEST,
  FAQ_EDIT_SUCCESS,
  FAQ_EDIT_FAILURE,
  FAQ_EDIT_RESET,
  FAQ_DELETE_REQUEST,
  FAQ_DELETE_SUCCESS,
  FAQ_DELETE_FAILURE,
  FAQ_DELETE_RESET,
} from "./FaqType";

const initialState = {
  faqData: [],
  loading: false,
  error: null,

  addLoading: false,
  addSuccess: false,
  addError: null,
  addMessage: "",

  categoryAddLoading: false,
  categoryAddSuccess: false,
  categoryAddError: null,
  categoryAddMessage: "",
  categoryAddResult: null,
  addedCategories: [],

  editLoading: false,
  editSuccess: false,
  editError: null,
  editMessage: "",

  // DELETE FAQ STATE
  deleteLoading: false,
  deleteSuccess: false,
  deleteError: null,
  deleteMessage: "",
  deletedPublicId: null,
  deletingPublicId: null,
};

const FaqReducer = (state = initialState, action) => {
  switch (action.type) {
    // GET FAQ
    case FAQ_FETCH_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case FAQ_FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        faqData: action.payload,
        error: null,
      };

    case FAQ_FETCH_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // ADD FAQ
    case FAQ_ADD_REQUEST:
      return {
        ...state,
        addLoading: true,
        addSuccess: false,
        addError: null,
        addMessage: "",
      };

    case FAQ_ADD_SUCCESS:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        addError: null,
        addMessage: action.payload?.message ?? "",
      };

    case FAQ_ADD_FAILURE:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addError: action.payload,
      };

    case FAQ_ADD_RESET:
      return {
        ...state,
        addLoading: false,
        addSuccess: false,
        addError: null,
        addMessage: "",
      };

    // ADD FAQ CATEGORY
    case FAQ_CATEGORY_ADD_REQUEST:
      return {
        ...state,
        categoryAddLoading: true,
        categoryAddSuccess: false,
        categoryAddError: null,
        categoryAddMessage: "",
        categoryAddResult: null,
      };

    case FAQ_CATEGORY_ADD_SUCCESS: {
      const { response, submittedData } = action.payload;

      const returnedCategory =
        response?.data?.category ??
        response?.data ??
        response?.category ??
        {};

      const category = {
        ...submittedData,
        ...(returnedCategory &&
        typeof returnedCategory === "object" &&
        !Array.isArray(returnedCategory)
          ? returnedCategory
          : {}),
      };

      const categoryId =
        category.publicId ??
        category.id ??
        category._id ??
        null;

      const alreadyExists = state.addedCategories.some(
        (item) =>
          (categoryId &&
            (item.publicId ?? item.id ?? item._id) === categoryId) ||
          item.name?.trim().toLowerCase() ===
            category.name?.trim().toLowerCase()
      );

      return {
        ...state,
        categoryAddLoading: false,
        categoryAddSuccess: true,
        categoryAddError: null,
        categoryAddMessage: response?.message ?? "",
        categoryAddResult: category,
        addedCategories: alreadyExists
          ? state.addedCategories
          : [...state.addedCategories, category],
      };
    }

    case FAQ_CATEGORY_ADD_FAILURE:
      return {
        ...state,
        categoryAddLoading: false,
        categoryAddSuccess: false,
        categoryAddError: action.payload,
        categoryAddMessage: "",
        categoryAddResult: null,
      };

    case FAQ_CATEGORY_ADD_RESET:
      return {
        ...state,
        categoryAddLoading: false,
        categoryAddSuccess: false,
        categoryAddError: null,
        categoryAddMessage: "",
        categoryAddResult: null,
      };

    // EDIT FAQ
    case FAQ_EDIT_REQUEST:
      return {
        ...state,
        editLoading: true,
        editSuccess: false,
        editError: null,
        editMessage: "",
      };

    case FAQ_EDIT_SUCCESS:
      return {
        ...state,
        editLoading: false,
        editSuccess: true,
        editError: null,
        editMessage:
          action.payload?.response?.message ??
          action.payload?.response?.data?.message ??
          "FAQ updated successfully",
      };

    case FAQ_EDIT_FAILURE:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editError: action.payload,
        editMessage: "",
      };

    case FAQ_EDIT_RESET:
      return {
        ...state,
        editLoading: false,
        editSuccess: false,
        editError: null,
        editMessage: "",
      };

    // DELETE FAQ REQUEST
    case FAQ_DELETE_REQUEST:
      return {
        ...state,
        deleteLoading: true,
        deleteSuccess: false,
        deleteError: null,
        deleteMessage: "",
        deletedPublicId: null,
        deletingPublicId: action.payload,
      };

    // DELETE FAQ SUCCESS
    case FAQ_DELETE_SUCCESS:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: true,
        deleteError: null,
        deleteMessage:
          action.payload?.response?.message ??
          action.payload?.response?.data?.message ??
          "FAQ deleted successfully",
        deletedPublicId: action.payload.publicId,
        deletingPublicId: null,
      };

    // DELETE FAQ FAILURE
    case FAQ_DELETE_FAILURE:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteError: action.payload,
        deleteMessage: "",
        deletedPublicId: null,
        deletingPublicId: null,
      };

    // RESET DELETE STATUS
    case FAQ_DELETE_RESET:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: false,
        deleteError: null,
        deleteMessage: "",
        deletedPublicId: null,
        deletingPublicId: null,
      };

    default:
      return state;
  }
};

export default FaqReducer;
