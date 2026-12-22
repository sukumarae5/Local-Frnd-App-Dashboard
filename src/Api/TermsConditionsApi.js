
const BASE = `${process.env.REACT_APP_API}/api/admin/cms/pages/terms_conditions`;

export const TERMSCONDITIONS = BASE;

export const ADDTERMSCONDITIONS = BASE;

export const TERMSCONDITIONS_LIST =
  `${process.env.REACT_APP_API}/api/admin/cms/pages?pageKey=terms_conditions`;

export const TERMSCONDITIONS_PUBLISH = `${BASE}/publish`;

export const TERMSCONDITIONS_REVISIONS = `${BASE}/revisions`;

export const TERMSCONDITIONS_RESTORE = (revisionId) =>
  `${BASE}/revisions/${encodeURIComponent(revisionId)}/restore`;

export const TERMSCONDITIONS_STATUS = `${BASE}/status`;

export const TERMSCONDITIONS_INFO = `${BASE}/info`;

export const TERMSCONDITIONS_SECTIONS = `${BASE}/sections/sections`;

export const TERMSCONDITIONS_PUBLIC =
  `${process.env.REACT_APP_API}/api/public/cms/pages/terms_conditions`;

// DELETE PARTICULAR SECTION
export const TERMSCONDITIONS_DELETE_SECTION = (sectionId) =>
  `${BASE}/sections/${encodeURIComponent(sectionId)}`;
