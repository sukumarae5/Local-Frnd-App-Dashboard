//
// 👑 ADMIN API ENDPOINTS
// Role: super_admin / admin
// Base: ${process.env.REACT_APP_API}/api/admin
//

// ===== ADMIN MANAGEMENT =====
export const ADMINS = `${process.env.REACT_APP_API}/api/admins/`;
export const ADMIN_BY_ID = (id) => `${ADMINS}${id}`;
export const ADMIN_ME = `${process.env.REACT_APP_API}/api/admins/me`;

// Create admin (super_admin only)
export const CREATE_ADMIN = ADMINS;

// List admins with pagination (super_admin only)
export const LIST_ADMINS = ADMINS;

// Get single admin (super_admin only)
export const GET_ADMIN = (publicId) => `${ADMINS}${publicId}`;

// Update admin (super_admin only)
export const UPDATE_ADMIN = (publicId) => `${ADMINS}${publicId}`;

// Deactivate admin (super_admin only)
export const DEACTIVATE_ADMIN = (publicId) => `${ADMINS}${publicId}` /* use axios.delete */;

// Change own password (any admin)
export const CHANGE_OWN_PASSWORD = `${process.env.REACT_APP_API}/api/admins/me/password`;

// ===== USER MANAGEMENT =====
export const USERS = `${process.env.REACT_APP_API}/api/users/`;
export const USER_BY_ID = (id) => `${USERS}${id}`;

// List users with filters (admin/super_admin)
// ?page=&limit=&search=&status=&verificationStatus=&onlineOnly=&sortBy=&sortOrder=
export const LIST_USERS = USERS;

// Get user by ID (admin/super_admin)
export const GET_USER = (id) => `${USER_BY_ID(id)}`;

// Create user (admin/super_admin)
export const CREATE_USER = USERS;

// Update user profile (admin/super_admin)
export const UPDATE_USER = (id) => `${USER_BY_ID(id)}`;

// Update user status (admin/super_admin)
// ?status=active|inactive|suspended|blocked & reason (for suspend/block)
export const UPDATE_USER_STATUS = (id) => `${USER_BY_ID(id)}/status`;

// Soft delete user (super_admin only)
export const DELETE_USER = (id) => `${USER_BY_ID(id)}`;

// User verification status (admin/super_admin)
// ?verificationStatus=unverified|pending|verified
export const UPDATE_USER_VERIFICATION = (id) => `${USER_BY_ID(id)}/verification`;

// User notes (admin/super_admin)
export const USER_NOTES = (id) => `${USER_BY_ID(id)}/notes`;

// ===== LANGUAGES =====
export const LANGUAGES = `${process.env.REACT_APP_API}/api/language/`;
export const ADD_LANGUAGE = LANGUAGES;
export const EDIT_LANGUAGE = (id) => `${LANGUAGES}${id}/`;
export const DELETE_LANGUAGE = (id) => `${LANGUAGES}${id}/`;

// ===== INTEREST CATEGORIES =====
export const INTEREST_CATEGORIES = `${process.env.REACT_APP_API}/api/admin/interest-categories/`;
export const ADD_INTEREST_CATEGORY = INTEREST_CATEGORIES;
export const EDIT_INTEREST_CATEGORY = (id) => `${INTEREST_CATEGORIES}${id}/`;
export const DELETE_INTEREST_CATEGORY = (id) => `${INTEREST_CATEGORIES}${id}/`;

// ===== USER INTERESTS =====
export const USER_INTERESTS = `${process.env.REACT_APP_API}/api/user-interests/`;
export const ASSIGN_USER_INTERESTS = USER_INTERESTS;

// ===== RJ / RIVER JOCKEY =====

// RJ Profile
export const RJ_PROFILE = `${process.env.REACT_APP_API}/api/rj`;

// RJ Applications
export const RJ_APPLICATIONS = `${process.env.REACT_APP_API}/api/rj-applications`;
export const RJ_APPLICATION_BY_ID = (id) => `${RJ_APPLICATIONS}/${id}`;

// RJ Status
export const RJ_STATUS = `${process.env.REACT_APP_API}/api/rj-status`;

// RJ Performance
export const RJ_PERFORMANCE = `${process.env.REACT_APP_API}/api/rj-performance`;

// RJ Earnings
export const RJ_EARNINGS = `${process.env.REACT_APP_API}/api/rj-earnings`;

// RJ Reviews
export const RJ_REVIEWS = `${process.env.REACT_APP_API}/api/rj-review`;
export const RJ_REVIEW_BY_ID = (id) => `${RJ_REVIEWS}/${id}`;

// ===== SUBSCRIPTION PLANS =====
export const SUBSCRIPTION_PLANS = `${process.env.REACT_APP_API}/api/plans/`;
export const ADD_SUBSCRIPTION_PLAN = SUBSCRIPTION_PLANS;
export const EDIT_SUBSCRIPTION_PLAN = (id) => `${SUBSCRIPTION_PLANS}${id}/`;
export const DELETE_SUBSCRIPTION_PLAN = (id) => `${SUBSCRIPTION_PLANS}${id}/`;

// Dashboard plans overview
export const DASHBOARD_PLANS = `${process.env.REACT_APP_API}/api/plans/dashboard`;

// ===== OFFERS / RECHARGE OFFERS =====
export const RECHARGE_OFFERS = `${process.env.REACT_APP_API}/api/recharge-offers/`;
export const ADD_RECHARGE_OFFER = RECHARGE_OFFERS;
export const EDIT_RECHARGE_OFFER = (id) => `${RECHARGE_OFFERS}${id}/`;
export const DELETE_RECHARGE_OFFER = (id) => `${RECHARGE_OFFERS}${id}/`;

export const DASHBOARD_OFFERS = `${process.env.REACT_APP_API}/api/recharge-offers/dashboard`;

// ===== CMS / CONTENT MANAGEMENT =====
export const CMS_PAGES = `${process.env.REACT_APP_API}/api/admin/cms/pages/`;
export const CMS_PAGE_BY_SLUG = (slug) => `${CMS_PAGES}?pageKey=${slug}`;

// CMS Pages CRUD
export const CMS_PAGES_LIST = CMS_PAGES;
export const ADD_CMS_PAGE = CMS_PAGES;
export const EDIT_CMS_PAGE = (id) => `${CMS_PAGES}${id}/`;
export const DELETE_CMS_PAGE = (id) => `${CMS_PAGES}${id}/`;

// Publish CMS page
export const PUBLISH_CMS_PAGE = (id) => `${CMS_PAGES}${id}/publish`;

// CMS Pages by type
export const CMS_ABOUT_US = `${process.env.REACT_APP_API}/api/admin/cms/pages/about_us/`;
export const CMS_CONTACT_US = `${process.env.REACT_APP_API}/api/admin/cms/pages/contact_us/`;
export const CMS_TERMS_CONDITIONS = `${process.env.REACT_APP_API}/api/admin/cms/pages/terms_conditions`;
export const CMS_PRIVACY_POLICY = `${process.env.REACT_APP_API}/api/admin/cms/pages/privacy_policy`;

// CMS Page Sections
export const CMS_PAGE_SECTIONS = (pageId) => `${CMS_PAGES}${pageId}/sections`;

// CMS Page Status
export const CMS_PAGE_STATUS = (id) => `${CMS_PAGES}${id}/status`;

// CMS Page Publish
export const CMS_PAGE_PUBLISH = (id) => `${CMS_PAGES}${id}/publish`;

// ===== FEEDBACK =====
export const FEEDBACK = `${process.env.REACT_APP_API}/api/feedback/`;
export const FEEDBACK_GET_ALL = FEEDBACK;
export const FEEDBACK_GET_BY_ID = (id) => `${FEEDBACK}${id}`;
export const FEEDBACK_CREATE = FEEDBACK;
export const FEEDBACK_UPDATE_STATUS = (id) => `${FEEDBACK}${id}/status`;
export const FEEDBACK_ASSIGN = (id) => `${FEEDBACK}${id}/assign`;
export const FEEDBACK_PRIORITY = (id) => `${FEEDBACK}${id}/priority`;

// ===== CALLS =====
export const CALLS_HISTORY = `${process.env.REACT_APP_API}/api/admin/calls`;
export const CALLS_ACTIVE = `${process.env.REACT_APP_API}/api/admin/calls`;

// Call history by user
export const CALLS_HISTORY_BY_USER = (userId) => `${process.env.REACT_APP_API}/api/admin/calls?userId=${userId}`;

// ===== AVATARS =====
export const AVATARS = `${process.env.REACT_APP_API}/api/avatars/`;
export const UPLOAD_AVATAR = AVATARS;

// User avatars
export const USER_AVATARS = `${process.env.REACT_APP_API}/api/user-avatars/`;

// ===== ADMIN STATISTICS =====
export const ADMIN_STATS = `${process.env.REACT_APP_API}/api/admins/stats`;
export const USER_STATS = `${process.env.REACT_APP_API}/api/users/stats`;

// ===== SEARCH & UTILITIES =====
export const SEARCH_USERS = `${process.env.REACT_APP_API}/api/users/search`;
export const AVAILABLE_RJ = `${process.env.REACT_APP_API}/api/rj/available`;

// ===== WALLET / SUBSCRIPTIONS =====
export const USER_SUBSCRIPTIONS = (userId) => `${USERS}${userId}/subscriptions`;