//
// 🏊 RJ / RIVER JOCKEY MODULE API ENDPOINTS
// Role: admin / super_admin (some public endpoints)
// Base: ${process.env.REACT_APP_API}/api/rj
//

// RJ Profile
export const RJ_PROFILE = `${process.env.REACT_APP_API}/api/rj/profile`;

// RJ Applications
export const RJ_APPLICATIONS = `${process.env.REACT_APP_API}/api/rj/applications`;
export const ADD_RJ_APPLICATION = `${process.env.REACT_APP_API}/api/rj/applications`;
export const RJ_APPLICATION_BY_ID = (id) => `${RJ_APPLICATIONS}/${id}`;

// RJ Status
export const RJ_STATUS = `${process.env.REACT_APP_API}/api/rj/status`;

// RJ Performance
export const RJ_PERFORMANCE = `${process.env.REACT_APP_API}/api/rj/performance`;

// RJ Earnings
export const RJ_EARNINGS = `${process.env.REACT_APP_API}/api/rj/earnings`;

// RJ Reviews
export const RJ_REVIEWS = `${process.env.REACT_APP_API}/api/rj/reviews`;
export const RJ_REVIEW_BY_ID = (id) => `${RJ_REVIEWS}/${id}`;

// RJ Interests
export const RJ_INTERESTS = `${process.env.REACT_APP_API}/api/rj/interest-categories`;

// RJ Wallet Transactions
export const RJ_WALLET_TXNS = `${process.env.REACT_APP_API}/api/rj/wallet-transactions`;

// RJ Payouts
export const RJ_PAYOUTS = `${process.env.REACT_APP_API}/api/rj/payouts`;
export const RJ_PAYOUT_BY_ID = (id) => `${RJ_PAYOUTS}/${id}`;

// RJ Settings
export const RJ_SETTINGS = `${process.env.REACT_APP_API}/api/rj/settings`;