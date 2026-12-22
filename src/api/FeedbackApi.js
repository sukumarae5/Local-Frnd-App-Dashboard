
const FEEDBACK_BASE = `${process.env.REACT_APP_API}/api/feedback`;

export const FEEDBACK = `${FEEDBACK_BASE}/`;

// 1. GET - All Feedback
export const FEEDBACK_GET_ALL = FEEDBACK;

// 2. GET - Feedback by ID
export const FEEDBACK_GET_BY_ID = (feedbackId) =>
  `${FEEDBACK_BASE}/${feedbackId}`;

// 3. POST - Create Feedback
export const FEEDBACK_CREATE = FEEDBACK;

// 4. PATCH - Update Feedback Status
export const FEEDBACK_UPDATE_STATUS = (feedbackId) =>
  `${FEEDBACK_BASE}/${feedbackId}/status`;

// 5. PATCH - Assign Feedback to Admin
export const FEEDBACK_ASSIGN = (feedbackId) =>
  `${FEEDBACK_BASE}/${feedbackId}/assign`;

// 6. PATCH - Set Feedback Priority
export const FEEDBACK_PRIORITY = (feedbackId) =>
  `${FEEDBACK_BASE}/${feedbackId}/priority`;
