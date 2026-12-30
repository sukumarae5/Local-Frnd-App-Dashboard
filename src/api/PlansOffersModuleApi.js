//
// 💳 SUBSCRIPTION PLANS & OFFERS MODULE API ENDPOINTS
// Role: super_admin / admin
// Base: ${process.env.REACT_APP_API}/api/plans & /api/recharge-offers
//

// Subscription Plans
export const SUBSCRIPTION_PLANS = `${process.env.REACT_APP_API}/api/plans/`;
export const ADD_SUBSCRIPTION_PLAN = SUBSCRIPTION_PLANS;
export const EDIT_SUBSCRIPTION_PLAN = (id) => `${SUBSCRIPTION_PLANS}${id}/`;
export const DELETE_SUBSCRIPTION_PLAN = (id) => `${SUBSCRIPTION_PLANS}${id}/`;

// Dashboard plans overview
export const DASHBOARD_PLANS = `${process.env.REACT_APP_API}/api/plans/dashboard`;

// Recharge Offers
export const RECHARGE_OFFERS = `${process.env.REACT_APP_API}/api/recharge-offers/`;
export const ADD_RECHARGE_OFFER = RECHARGE_OFFERS;
export const EDIT_RECHARGE_OFFER = (id) => `${RECHARGE_OFFERS}${id}/`;
export const DELETE_RECHARGE_OFFER = (id) => `${RECHARGE_OFFERS}${id}/`;

// Dashboard offers overview
export const DASHBOARD_OFFERS = `${process.env.REACT_APP_API}/api/recharge-offers/dashboard`;