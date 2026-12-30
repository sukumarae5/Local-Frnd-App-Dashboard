//
// 📞 CALLS MODULE API ENDPOINTS
// Role: admin / super_admin (some public)
// Base: ${process.env.REACT_APP_API}/api/calls
//

export const CALLS_HISTORY = `${process.env.REACT_APP_API}/api/calls/call-history`;
export const CALLS_ACTIVE = `${process.env.REACT_APP_API}/api/calls`;

// Call history by user ID
export const CALLS_HISTORY_BY_USER = (userId) =>
  `${process.env.REACT_APP_API}/api/calls/history/${userId}`;

// Calls today/ recent
export const CALLS_TODAY = `${process.env.REACT_APP_API}/api/calls/today`;

// Call modes (public)
export const CALLS_MODES = `${process.env.REACT_APP_API}/api/calls/modes`;

// Call statistics (admin)
export const CALLS_STATS = `${process.env.REACT_APP_API}/api/calls/stats`;

// Call details by ID (if needed)
export const CALL_DETAILS = (callId) =>
  `${process.env.REACT_APP_API}/api/calls/${callId}`;