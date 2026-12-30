//
// 🏷️ INTEREST CATEGORIES MODULE API ENDPOINTS
// Role: admin / super_admin
// Base: ${process.env.REACT_APP_API}/api/admin/interest-categories
//

export const INTEREST_CATEGORIES = `${process.env.REACT_APP_API}/api/admin/interest-categories/`;
export const ADD_INTEREST_CATEGORY = INTEREST_CATEGORIES;
export const EDIT_INTEREST_CATEGORY = (id) => `${INTEREST_CATEGORIES}${id}/`;
export const DELETE_INTEREST_CATEGORY = (id) => `${INTEREST_CATEGORIES}${id}/`;

// List interest categories
export const LIST_INTEREST_CATEGORIES = INTEREST_CATEGORIES;

// Get interest category by ID
export const GET_INTEREST_CATEGORY = (id) => `${INTEREST_CATEGORIES}${id}`;

// ===== USER INTERESTS =====
export const USER_INTERESTS = `${process.env.REACT_APP_API}/api/user-interests/`;
export const ASSIGN_USER_INTERESTS = USER_INTERESTS;

// Assign interests to user
export const ASSIGN_INTERESTS_TO_USER = USER_INTERESTS;

// Remove user interest
export const REMOVE_USER_INTEREST = (id) => `${USER_INTERESTS}${id}/`;