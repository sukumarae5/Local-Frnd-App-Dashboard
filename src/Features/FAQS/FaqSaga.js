
import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  FAQ,
  ADDFAQ,
  ADDCATEGORIESFAQ,
  EDITFAQ,
  DELETEFAQ,
} from "../../Api/FaqApi";

import {
  FAQ_FETCH_REQUEST,
  FAQ_ADD_REQUEST,
  FAQ_CATEGORY_ADD_REQUEST,
  FAQ_EDIT_REQUEST,
  FAQ_DELETE_REQUEST,
} from "./FaqType";

import {
  faqFetchSuccess,
  faqFetchFailure,
  faqAddSuccess,
  faqAddFailure,
  faqCategoryAddSuccess,
  faqCategoryAddFailure,
  faqEditSuccess,
  faqEditFailure,
  faqDeleteSuccess,
  faqDeleteFailure,
} from "./FaqAction";

// GET FAQ API
const fetchFaqApi = () => axios.get(FAQ);

// COMMON AUTH HEADERS
const authConfig = () => {
  const token = localStorage.getItem("admintoken");

  return {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { admintoken: token } : {}),
    },
  };
};

// ADD FAQ API
const addFaqApi = (payload) =>
  axios.post(ADDFAQ, payload, authConfig());

// ADD FAQ CATEGORY API
const addFaqCategoryApi = (payload) =>
  axios.post(ADDCATEGORIESFAQ, payload, authConfig());

// EDIT FAQ PUT API
const editFaqApi = ({ publicId, data }) => {
  return axios.put(
    `${EDITFAQ}/${encodeURIComponent(String(publicId))}`,
    data,
    authConfig()
  );
};

// DELETE FAQ API
// Assumes backend route: DELETE /api/admin/faqs/:publicId
const deleteFaqApi = (publicId) => {
  return axios.delete(
    `${DELETEFAQ}/${encodeURIComponent(String(publicId))}`,
    authConfig()
  );
};

// GET FAQ SAGA
function* handleFetchFaq() {
  try {
    const response = yield call(fetchFaqApi);

    console.log("FAQ API Response:", response.data);

    yield put(faqFetchSuccess(response.data));
  } catch (error) {
    yield put(
      faqFetchFailure(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch FAQs"
      )
    );
  }
}

// ADD FAQ SAGA
function* handleAddFaq(action) {
  try {
    const response = yield call(
      addFaqApi,
      action.payload
    );

    console.log("ADD FAQ Response:", response.data);

    yield put(faqAddSuccess(response.data));
  } catch (error) {
    yield put(
      faqAddFailure(
        error.response?.data?.message ||
          error.message ||
          "Failed to add FAQ"
      )
    );
  }
}

// ADD FAQ CATEGORY SAGA
function* handleAddFaqCategory(action) {
  try {
    const response = yield call(
      addFaqCategoryApi,
      action.payload
    );

    console.log(
      "ADD FAQ CATEGORY Response:",
      response.data
    );

    yield put(
      faqCategoryAddSuccess(
        response.data,
        action.payload
      )
    );
  } catch (error) {
    yield put(
      faqCategoryAddFailure(
        error.response?.data?.message ||
          error.message ||
          "Failed to add FAQ category"
      )
    );
  }
}

// EDIT FAQ SAGA
function* handleEditFaq(action) {
  try {
    const response = yield call(
      editFaqApi,
      action.payload
    );

    console.log("EDIT FAQ Response:", response.data);

    yield put(
      faqEditSuccess(
        response.data,
        action.payload
      )
    );
  } catch (error) {
    yield put(
      faqEditFailure(
        error.response?.data?.message ||
          error.message ||
          "Failed to update FAQ"
      )
    );
  }
}

// DELETE FAQ SAGA
function* handleDeleteFaq(action) {
  try {
    const publicId = action.payload;

    const response = yield call(
      deleteFaqApi,
      publicId
    );

    console.log("DELETE FAQ Response:", response.data);

    yield put(
      faqDeleteSuccess(
        response.data,
        publicId
      )
    );
  } catch (error) {
    yield put(
      faqDeleteFailure(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete FAQ"
      )
    );
  }
}

// ROOT FAQ SAGA
export default function* FaqSaga() {
  yield takeLatest(
    FAQ_FETCH_REQUEST,
    handleFetchFaq
  );

  yield takeLatest(
    FAQ_ADD_REQUEST,
    handleAddFaq
  );

  yield takeLatest(
    FAQ_CATEGORY_ADD_REQUEST,
    handleAddFaqCategory
  );

  yield takeLatest(
    FAQ_EDIT_REQUEST,
    handleEditFaq
  );

  yield takeLatest(
    FAQ_DELETE_REQUEST,
    handleDeleteFaq
  );
}
