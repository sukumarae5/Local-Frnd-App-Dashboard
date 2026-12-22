import * as T from "./PrivacypolicyType";

export const privacypolicyFetchRequest = () => ({
  type: T.PRIVACYPOLICY_FETCH_REQUEST,
});

export const privacypolicySaveRequest = (payload) => ({
  type: T.PRIVACYPOLICY_SAVE_REQUEST,
  payload,
});

export const privacypolicyPublishRequest = (changeNote) => ({
  type: T.PRIVACYPOLICY_PUBLISH_REQUEST,
  payload: { changeNote },
});

export const privacypolicyRevisionsRequest = () => ({
  type: T.PRIVACYPOLICY_REVISIONS_REQUEST,
});

export const privacypolicyRestoreRequest = (revisionId) => ({
  type: T.PRIVACYPOLICY_RESTORE_REQUEST,
  payload: { revisionId },
});

export const privacypolicyStatusRequest = (payload) => ({
  type: T.PRIVACYPOLICY_STATUS_REQUEST,
  payload,
});

export const privacypolicyInfoRequest = (payload) => ({
  type: T.PRIVACYPOLICY_INFO_REQUEST,
  payload,
});

export const privacypolicySectionsRequest = (payload) => ({
  type: T.PRIVACYPOLICY_SECTIONS_REQUEST,
  payload,
});

export const privacypolicyDeleteSectionRequest = (payload) => ({
  type: T.PRIVACYPOLICY_DELETE_SECTION_REQUEST,
  payload,
});

export const privacypolicyClearFeedback = () => ({
  type: T.PRIVACYPOLICY_CLEAR_FEEDBACK,
});