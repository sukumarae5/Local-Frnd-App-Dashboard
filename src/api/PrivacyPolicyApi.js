
const API_ROOT = `${process.env.REACT_APP_API}/api`;

// Main Privacy Policy API
export const PRIVACYPOLICY =
  `${API_ROOT}/admin/cms/pages/privacy_policy`;

// Publish Privacy Policy
export const PRIVACYPOLICY_PUBLISH =
  `${PRIVACYPOLICY}/publish`;

// Get Privacy Policy Revisions
export const PRIVACYPOLICY_REVISIONS =
  `${PRIVACYPOLICY}/revisions`;

// Restore Privacy Policy Revision
export const PRIVACYPOLICY_RESTORE = (revisionId) =>
  `${PRIVACYPOLICY}/revisions/${revisionId}/restore`;

// Privacy Policy Status
export const PRIVACYPOLICY_STATUS =
  `${PRIVACYPOLICY}/status`;

// Privacy Policy Information
export const PRIVACYPOLICY_INFO =
  `${PRIVACYPOLICY}/info`;

// Privacy Policy Sections
export const PRIVACYPOLICY_SECTIONS =
  `${PRIVACYPOLICY}/sections`;

// Privacy Policy Contact
export const PRIVACYPOLICY_CONTACT =
  `${PRIVACYPOLICY}/contact`;

// DELETE Privacy Policy Contact
export const PRIVACYPOLICY_DELETE_CONTACT =
  `${PRIVACYPOLICY}/contact`;

// Public Privacy Policy API
export const PRIVACYPOLICY_PUBLIC =
  `${API_ROOT}/cms/pages/privacy_policy`;
