import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  INTEREST,
  ADDINTEREST,
  EDITINTEREST,
  DELETEINTEREST,
  STATSINTEREST,
} from "../../Api/InterestApi";

import {
  INTEREST_FETCH_REQUEST,
  INTEREST_ADD_REQUEST,
  INTEREST_EDIT_REQUEST,
  INTEREST_DELETE_REQUEST,
  INTEREST_STATS_REQUEST,
} from "./InterestType";

import {
  interestFetchSuccess,
  interestFetchFailure,

  interestAddSuccess,
  interestAddFailure,

  interestEditSuccess,
  interestEditFailure,

  interestDeleteSuccess,
  interestDeleteFailure,

  interestStatsSuccess,
  interestStatsFailure,
} from "./InterestAction";


// ============================================================
// FETCH API
// ============================================================

const fetchInterestApi = ({
  page,
  limit,
} = {}) => {
  return axios.get(
    INTEREST,
    {
      params: {
        page,
        limit,
      },
    }
  );
};


// ============================================================
// ADD API
// ============================================================

const addInterestApi = (
  payload
) => {
  return axios.post(
    ADDINTEREST,
    payload
  );
};


// ============================================================
// EDIT API
// ============================================================

const editInterestApi = ({
  publicId,
  data,
}) => {
  console.log(
    "EDIT API PUBLIC ID:",
    publicId
  );

  console.log(
    "EDIT API URL:",
    `${EDITINTEREST}${publicId}`
  );


  return axios.patch(
    `${EDITINTEREST}${publicId}`,
    data
  );
};


// ============================================================
// DELETE API
// ============================================================

const deleteInterestApi = (
  publicId
) => {
  console.log(
    "DELETE API PUBLIC ID:",
    publicId
  );

  console.log(
    "DELETE API URL:",
    `${DELETEINTEREST}${publicId}`
  );


  return axios.delete(
    `${DELETEINTEREST}${publicId}`
  );
};


// ============================================================
// STATS API
// ============================================================

const fetchInterestStatsApi = () => {
  return axios.get(
    STATSINTEREST
  );
};


// ============================================================
// FIND ARRAY HELPER
// ============================================================

const findInterestArray = (
  value,
  depth = 0
) => {
  if (
    depth > 5 ||
    value == null
  ) {
    return null;
  }


  if (
    Array.isArray(value)
  ) {
    return value;
  }


  if (
    typeof value !== "object"
  ) {
    return null;
  }


  const preferredKeys = [
    "interestCategories",
    "interest_categories",
    "categories",
    "interests",
    "items",
    "results",
    "records",
    "rows",
    "list",
    "docs",
    "data",
  ];


  for (
    const key of preferredKeys
  ) {
    if (
      Array.isArray(
        value?.[key]
      )
    ) {
      return value[key];
    }
  }


  for (
    const key of preferredKeys
  ) {
    if (
      value?.[key] &&
      typeof value[key] ===
        "object"
    ) {
      const found =
        findInterestArray(
          value[key],
          depth + 1
        );


      if (found) {
        return found;
      }
    }
  }


  for (
    const nestedValue of
    Object.values(value)
  ) {
    if (
      nestedValue &&
      typeof nestedValue ===
        "object"
    ) {
      const found =
        findInterestArray(
          nestedValue,
          depth + 1
        );


      if (found) {
        return found;
      }
    }
  }


  return null;
};


// ============================================================
// FIND PAGINATION
// ============================================================

const findPagination = (
  responseData
) => {
  return (
    responseData?.pagination ||
    responseData?.meta ||
    responseData?.data?.pagination ||
    responseData?.data?.meta ||
    responseData?.data?.pageInfo ||
    responseData?.data?.page_info ||
    null
  );
};


// ============================================================
// NORMALIZE FETCH
// ============================================================

const normalizeInterestResponse = (
  response
) => {
  const responseData =
    response?.data;


  console.log(
    "Interest GET FULL RESPONSE:",
    responseData
  );


  const foundArray =
    findInterestArray(
      responseData
    );


  const data =
    Array.isArray(foundArray)
      ? foundArray
      : [];


  const pagination =
    findPagination(
      responseData
    );


  return {
    data,
    pagination,
  };
};


// ============================================================
// NORMALIZE ADD
// ============================================================

const normalizeAddInterestResponse = (
  response
) => {
  const responseData =
    response?.data;


  let newInterest = null;


  if (
    responseData
      ?.data
      ?.category &&
    typeof responseData
      .data
      .category ===
      "object"
  ) {
    newInterest =
      responseData
        .data
        .category;
  }

  else if (
    responseData
      ?.data
      ?.interestCategory &&
    typeof responseData
      .data
      .interestCategory ===
      "object"
  ) {
    newInterest =
      responseData
        .data
        .interestCategory;
  }

  else if (
    responseData
      ?.data
      ?.interest_category &&
    typeof responseData
      .data
      .interest_category ===
      "object"
  ) {
    newInterest =
      responseData
        .data
        .interest_category;
  }

  else if (
    responseData
      ?.data
      ?.interest &&
    typeof responseData
      .data
      .interest ===
      "object"
  ) {
    newInterest =
      responseData
        .data
        .interest;
  }

  else if (
    responseData?.category &&
    typeof responseData
      .category ===
      "object"
  ) {
    newInterest =
      responseData.category;
  }

  else if (
    responseData?.data &&
    typeof responseData.data ===
      "object" &&
    !Array.isArray(
      responseData.data
    )
  ) {
    newInterest =
      responseData.data;
  }


  return {
    message:
      responseData?.message ||
      "Interest category created",

    data:
      newInterest,
  };
};


// ============================================================
// FETCH HANDLER
// ============================================================

function* handleFetchInterest(
  action
) {
  try {
    const response =
      yield call(
        fetchInterestApi,
        action.payload
      );


    const normalizedData =
      normalizeInterestResponse(
        response
      );


    yield put(
      interestFetchSuccess(
        normalizedData
      )
    );
  }

  catch (error) {
    console.error(
      "Interest GET API Error:",
      error?.response?.data ||
        error
    );


    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Failed to fetch interest categories";


    yield put(
      interestFetchFailure(
        errorMessage
      )
    );
  }
}


// ============================================================
// ADD HANDLER
// ============================================================

function* handleAddInterest(
  action
) {
  try {
    console.log(
      "Interest ADD Payload:",
      action.payload
    );


    const response =
      yield call(
        addInterestApi,
        action.payload
      );


    console.log(
      "Interest ADD API Response:",
      response?.data
    );


    const normalizedResponse =
      normalizeAddInterestResponse(
        response
      );


    yield put(
      interestAddSuccess(
        normalizedResponse
      )
    );
  }

  catch (error) {
    console.error(
      "Interest ADD API Error:",
      error?.response?.data ||
        error
    );


    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Failed to add interest category";


    yield put(
      interestAddFailure(
        errorMessage
      )
    );
  }
}


// ============================================================
// EDIT HANDLER
// ============================================================

function* handleEditInterest(
  action
) {
  try {
    const {
      publicId,
      data,
    } = action.payload;


    if (!publicId) {
      yield put(
        interestEditFailure(
          "Interest category publicId is missing"
        )
      );

      return;
    }


    console.log(
      "Interest EDIT publicId:",
      publicId
    );


    console.log(
      "Interest EDIT Payload:",
      data
    );


    const response =
      yield call(
        editInterestApi,
        {
          publicId,
          data,
        }
      );


    console.log(
      "Interest EDIT API Response:",
      response?.data
    );


    const responseData =
      response?.data;


    const updatedInterest =
      responseData?.data?.category ??
      responseData?.data?.interestCategory ??
      responseData?.data?.interest_category ??
      responseData?.data?.interest ??
      (
        responseData?.data &&
        typeof responseData.data ===
          "object" &&
        !Array.isArray(
          responseData.data
        )
          ? responseData.data
          : null
      ) ??
      {
        publicId,
        ...data,
      };


    yield put(
      interestEditSuccess({
        publicId,

        message:
          responseData?.message ||
          "Interest category updated successfully",

        data: {
          ...updatedInterest,

          publicId:
            updatedInterest?.publicId ??
            updatedInterest?.public_id ??
            updatedInterest?.publicID ??
            publicId,
        },
      })
    );
  }

  catch (error) {
    console.error(
      "Interest EDIT API Error:",
      error?.response?.data ||
        error
    );


    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Failed to update interest category";


    yield put(
      interestEditFailure(
        errorMessage
      )
    );
  }
}


// ============================================================
// DELETE HANDLER
// ============================================================

function* handleDeleteInterest(
  action
) {
  try {
    const publicId =
      action.payload;


    if (!publicId) {
      yield put(
        interestDeleteFailure(
          "Interest category publicId is missing"
        )
      );

      return;
    }


    const response =
      yield call(
        deleteInterestApi,
        publicId
      );


    const responseData =
      response?.data;


    yield put(
      interestDeleteSuccess({
        publicId,

        message:
          responseData?.message ||
          "Interest category deleted successfully",
      })
    );
  }

  catch (error) {
    console.error(
      "Interest DELETE API Error:",
      error?.response?.data ||
        error
    );


    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.details?.[0] ||
      error?.response?.data?.error ||
      error?.message ||
      "Failed to delete interest category";


    yield put(
      interestDeleteFailure(
        errorMessage
      )
    );
  }
}


// ============================================================
// STATS HANDLER
// ============================================================

function* handleFetchInterestStats() {
  try {
    const response =
      yield call(
        fetchInterestStatsApi
      );


    console.log(
      "Interest STATS API Response:",
      response?.data
    );


    const responseData =
      response?.data;


    const statsData =
      responseData?.data ??
      responseData ??
      {};


    yield put(
      interestStatsSuccess(
        statsData
      )
    );
  }

  catch (error) {
    console.error(
      "Interest STATS API Error:",
      error?.response?.data ||
        error
    );


    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Failed to fetch interest statistics";


    yield put(
      interestStatsFailure(
        errorMessage
      )
    );
  }
}


// ============================================================
// ROOT INTEREST SAGA
// ============================================================

function* InterestSaga() {
  yield takeLatest(
    INTEREST_FETCH_REQUEST,
    handleFetchInterest
  );


  yield takeLatest(
    INTEREST_ADD_REQUEST,
    handleAddInterest
  );


  yield takeLatest(
    INTEREST_EDIT_REQUEST,
    handleEditInterest
  );


  yield takeLatest(
    INTEREST_DELETE_REQUEST,
    handleDeleteInterest
  );


  yield takeLatest(
    INTEREST_STATS_REQUEST,
    handleFetchInterestStats
  );
}


export default InterestSaga;