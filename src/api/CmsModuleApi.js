//
// 📄 CMS / CONTENT MANAGEMENT MODULE API ENDPOINTS
// Role: super_admin / admin
// Base: ${process.env.REACT_APP_API}/api/admin/cms
//

// CMS Pages (main)
export const CMS_PAGES = `${process.env.REACT_APP_API}/api/admin/cms/pages/`;
export const CMS_PAGES_LIST = CMS_PAGES;
export const ADD_CMS_PAGE = CMS_PAGES;
export const EDIT_CMS_PAGE = (id) => `${CMS_PAGES}${id}/`;
export const DELETE_CMS_PAGE = (id) => `${CMS_PAGES}${id}/`;

// Publish CMS page
export const PUBLISH_CMS_PAGE = (id) => `${CMS_PAGES}${id}/publish`;

// CMS Pages by type/slug
export const CMS_ABOUT_US = `${process.env.REACT_APP_API}/api/admin/cms/pages/about_us/`;
export const CMS_CONTACT_US = `${process.env.REACT_APP_API}/api/admin/cms/pages/contact_us/`;
export const CMS_TERMS_CONDITIONS = `${process.env.REACT_APP_API}/api/admin/cms/pages/terms_conditions`;
export const CMS_PRIVACY_POLICY = `${process.env.REACT_APP_API}/api/admin/cms/pages/privacy_policy`;

// Get page by pageKey query param
export const CMS_PAGE_BY_KEY = (pageKey) => `${CMS_PAGES}?pageKey=${pageKey}`;

// CMS Page Sections
export const CMS_PAGE_SECTIONS = (pageId) => `${CMS_PAGES}${pageId}/sections`;

// CMS Page Status
export const CMS_PAGE_STATUS = (id) => `${CMS_PAGES}${id}/status`;

// CMS Page Publish
export const CMS_PAGE_PUBLISH = (id) => `${CMS_PAGES}${id}/publish`;

// ===== FAQs =====
export const FAQS = `${process.env.REACT_APP_API}/api/admin/faqs/`;
export const ADD_FAQ = FAQS;
export const EDIT_FAQ = (id) => `${FAQS}${id}/`;
export const DELETE_FAQ = (id) => `${FAQS}${id}/`;

// FAQ Categories
export const FAQ_CATEGORIES = `${process.env.REACT_APP_API}/api/admin/faq-categories/`;
export const ADD_FAQ_CATEGORY = FAQ_CATEGORIES;
export const EDIT_FAQ_CATEGORY = (id) => `${FAQ_CATEGORIES}${id}/`;
export const DELETE_FAQ_CATEGORY = (id) => `${FAQ_CATEGORIES}${id}/`;

// ===== Terms & Conditions =====
export const TERMS_CONDITIONS = `${process.env.REACT_APP_API}/api/admin/cms/pages/terms_conditions`;
export const ADD_TERMS_CONDITIONS = TERMS_CONDITIONS;
export const EDIT_TERMS_CONDITIONS = (id) => `${TERMS_CONDITIONS}${id}/`;
export const DELETE_TERMS_CONDITIONS = (id) => `${TERMS_CONDITIONS}${id}/`;

// Publish Terms
export const PUBLISH_TERMS = `${TERMS_CONDITIONS}/publish`;

// Terms Revisions
export const TERMS_REVISIONS = `${TERMS_CONDITIONS}/revisions`;
export const RESTORE_TERMS_REVISION = (revisionId) =>
  `${TERMS_REVISIONS}/${encodeURIComponent(revisionId)}/restore`;

// Terms Status
export const TERMS_STATUS = `${TERMS_CONDITIONS}/status`;

// Terms Info
export const TERMS_INFO = `${TERMS_CONDITIONS}/info`;

// Terms Sections
export const TERMS_SECTIONS = `${TERMS_CONDITIONS}/sections`;

// Terms Publish
export const TERMS_PUBLIC = `${process.env.REACT_APP_API}/api/public/cms/pages/terms_conditions`;

// ===== Privacy Policy =====
export const PRIVACY_POLICY = `${process.env.REACT_APP_API}/api/admin/cms/pages/privacy_policy`;
export const ADD_PRIVACY_POLICY = PRIVACY_POLICY;
export const EDIT_PRIVACY_POLICY = (id) => `${PRIVACY_POLICY}${id}/`;
export const DELETE_PRIVACY_POLICY = (id) => `${PRIVACY_POLICY}${id}/`;

// Publish Privacy Policy
export const PUBLISH_PRIVACY_POLICY = `${PRIVACY_POLICY}/publish`;

// Privacy Revisions
export const PRIVACY_REVISIONS = `${PRIVACY_POLICY}/revisions`;
export const RESTORE_PRIVACY_REVISION = (revisionId) =>
  `${PRIVACY_REVISIONS}/${revisionId}/restore`;

// Privacy Status
export const PRIVACY_STATUS = `${PRIVACY_POLICY}/status`;

// Privacy Info
export const PRIVACY_INFO = `${PRIVACY_POLICY}/info`;

// Privacy Sections
export const PRIVACY_SECTIONS = `${PRIVACY_POLICY}/sections`;

// Privacy Contact
export const PRIVACY_CONTACT = `${PRIVACY_POLICY}/contact`;
export const DELETE_PRIVACY_CONTACT = `${PRIVACY_POLICY}/contact`;

// ===== CMS Dashboard =====
export const CMS_DASHBOARD = `${process.env.REACT_APP_API}/api/admin/cms/dashboard`;