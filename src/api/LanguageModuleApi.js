//
// 🌐 LANGUAGE MODULE API ENDPOINTS
// Role: admin / super_admin
// Base: ${process.env.REACT_APP_API}/api/language
//

export const LANGUAGES = `${process.env.REACT_APP_API}/api/language/`;
export const ADD_LANGUAGE = LANGUAGES;
export const EDIT_LANGUAGE = (id) => `${LANGUAGES}${id}/`;
export const DELETE_LANGUAGE = (id) => `${LANGUAGES}${id}/`;

// List languages
export const LIST_LANGUAGES = LANGUAGES;

// Get language by ID (if needed)
export const GET_LANGUAGE = (id) => `${LANGUAGES}${id}`;