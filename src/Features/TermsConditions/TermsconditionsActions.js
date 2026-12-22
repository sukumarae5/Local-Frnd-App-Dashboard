import * as T from "./TermsconditionsType";

export const termsconditionsFetchRequest = () => ({
  type: T.TERMSCONDITIONS_FETCH_REQUEST,
});

export const termsconditionsFetchSuccess = (data) => ({
  type: T.TERMSCONDITIONS_FETCH_SUCCESS,
  payload: data,
});

export const termsconditionsFetchFailure = (error) => ({
  type: T.TERMSCONDITIONS_FETCH_FAILURE,
  payload: error,
});

export const termsconditionsAddRequest = (payload) => ({
  type: T.TERMSCONDITIONS_ADD_REQUEST,
  payload,
});

export const termsconditionsAddSuccess = (data) => ({
  type: T.TERMSCONDITIONS_ADD_SUCCESS,
  payload: data,
});

export const termsconditionsAddFailure = (error) => ({
  type: T.TERMSCONDITIONS_ADD_FAILURE,
  payload: error,
});

export const termsconditionsAddReset = () => ({
  type: T.TERMSCONDITIONS_ADD_RESET,
});

export const termsconditionsDetailRequest = (language) => ({
  type: T.TERMSCONDITIONS_DETAIL_REQUEST,
  payload: language,
});

export const termsconditionsDetailSuccess = (data) => ({
  type: T.TERMSCONDITIONS_DETAIL_SUCCESS,
  payload: data,
});

export const termsconditionsDetailFailure = (error) => ({
  type: T.TERMSCONDITIONS_DETAIL_FAILURE,
  payload: error,
});

export const termsconditionsRevisionsRequest = (language) => ({
  type: T.TERMSCONDITIONS_REVISIONS_REQUEST,
  payload: language,
});

export const termsconditionsRevisionsSuccess = (data) => ({
  type: T.TERMSCONDITIONS_REVISIONS_SUCCESS,
  payload: data,
});

export const termsconditionsRevisionsFailure = (error) => ({
  type: T.TERMSCONDITIONS_REVISIONS_FAILURE,
  payload: error,
});

export const termsconditionsPublicRequest = (language) => ({
  type: T.TERMSCONDITIONS_PUBLIC_REQUEST,
  payload: language,
});

export const termsconditionsPublicSuccess = (data) => ({
  type: T.TERMSCONDITIONS_PUBLIC_SUCCESS,
  payload: data,
});

export const termsconditionsPublicFailure = (error) => ({
  type: T.TERMSCONDITIONS_PUBLIC_FAILURE,
  payload: error,
});

export const termsconditionsMutationRequest = (operation, payload) => ({
  type: T.TERMSCONDITIONS_MUTATION_REQUEST,
  payload: { operation, payload },
});

export const termsconditionsMutationSuccess = (data) => ({
  type: T.TERMSCONDITIONS_MUTATION_SUCCESS,
  payload: data,
});

export const termsconditionsMutationFailure = (error) => ({
  type: T.TERMSCONDITIONS_MUTATION_FAILURE,
  payload: error,
});

export const termsconditionsMutationReset = () => ({
  type: T.TERMSCONDITIONS_MUTATION_RESET,
});

// DELETE THE CLICKED SECTION
export const termsconditionsDeleteRequest = (language, sectionId) => ({
  type: T.TERMSCONDITIONS_DELETE_REQUEST,
  payload: {
    language,
    sectionId,
  },
});

export const termsconditionsDeleteSuccess = (data) => ({
  type: T.TERMSCONDITIONS_DELETE_SUCCESS,
  payload: data,
});

export const termsconditionsDeleteFailure = (error) => ({
  type: T.TERMSCONDITIONS_DELETE_FAILURE,
  payload: error,
});

export const termsconditionsDeleteReset = () => ({
  type: T.TERMSCONDITIONS_DELETE_RESET,
});