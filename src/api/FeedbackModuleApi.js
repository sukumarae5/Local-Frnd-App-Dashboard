//
// 💬 FEEDBACK MODULE API ENDPOINTS
// Role: admin / super_admin
// Base: ${process.env.REACT_APP_API}/api/feedback
//

export const FEEDBACK = `${process.env.REACT_APP_API}/api/feedback/`;
export const FEEDBACK_GET_ALL = FEEDBACK;
export const FEEDBACK_GET_BY_ID = (id) => `${FEEDBACK}${id}`;
export const FEEDBACK_CREATE = FEEDBACK;
export const FEEDBACK_UPDATE_STATUS = (id) => `${FEEDBACK}${id}/status`;
export const FEEDBACK_ASSIGN = (id) => `${FEEDBACK}${id}/assign`;
export const FEEDBACK_PRIORITY = (id) => `${FEEDBACK}${id}/priority`;

// Dashboard feedback stats (if needed)
export const FEEDBACK_DASHBOARD = `${process.env.REACT_APP_API}/api/feedback/dashboard`;