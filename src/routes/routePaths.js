// Central place for every route path string used in the app.
// Import this instead of hardcoding "/some/path" so renames only happen once.

const routePaths = {
  // auth
  LOGIN: "/login",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
   

  // dashboard root
  ROOT: "/",
  OVERVIEW: "/dashboard/Overview",
  ANALYTICS: "/dashboard/analytics",
  REPORTS: "/dashboard/reports",
MY_PROFILE:
    "/profile",
  // users
  ALL_USERS: "/users/all",
  USER_VERIFICATION: "/users/verification",
  USER_KYC: "/users/kyc",
  USER_ACTIVITY: "/users/activity",
  USER_WALLET: "/users/wallet",
  BLOCKED_USERS: "/users/blocked",
  USER_FEEDBACK: "/users/feedback",

  // RJ
  ALL_RJ: "/rj/all",
  PENDING_APPROVAL: "/rj/pending-approval",
  VERIFIED_RJ: "/rj/verified",
  ONLINE_RJ: "/rj/online",
  OFFLINE_RJ: "/rj/offline",
  RJ_EARNINGS: "/rj/earnings",
  RJ_RATINGS: "/rj/ratings",
  RJ_PERFORMANCE: "/rj/performance",
  RJ_CATEGORIES: "/rj/categories",

  // calls
  LIVE_CALLS: "/calls/live",
  CALL_HISTORY: "/calls/history",
  MISSED_CALLS: "/calls/missed",
  REJECTED_CALLS: "/calls/rejected",
  CALL_ANALYTICS: "/calls/analytics",
  CALL_CHARGES: "/calls/charges",

  // wallet
  WALLET_USER: "/wallet/user",
  WALLET_RJ: "/wallet/rj",
  WALLET_TRANSACTIONS: "/wallet/transactions",

  // coins
  COIN_PACKAGES: "/coins/packages",
  COIN_PURCHASE_HISTORY: "/coins/purchase-history",
  COIN_TRANSACTIONS: "/coins/transactions",

  // recharge plans
  PLANS: "/recharge-plans/plans",
  OFFERS: "/recharge-plans/offers",

  // withdraw
  WITHDRAW_PENDING: "/withdraw/pending",
  WITHDRAW_APPROVED: "/withdraw/approved",
  WITHDRAW_REJECTED: "/withdraw/rejected",
  WITHDRAW_BANKDETAILS: "/withdraw/bankdetails",

  // payments
  ALL_PAYMENTS: "/payments/all",
  PAYMENT_REFUNDS: "/payments/refunds",
  PAYMENT_GATEWAY: "/payments/gateway",
  PAYMENT_LOGS: "/payments/logs",
  PAYMENT_FAILED: "/payments/failed",
  PAYMENT_SUCCESSFUL: "/payments/successful",
 


  // subscription
  ACTIVE_PLANS: "/subscription/active-plans",
  PREMIUM_USERS: "/subscription/premium-users",

  // coupons
  CREATE_COUPON: "/coupons/create",
  ACTIVE_COUPONS: "/coupons/active",

  // referral
  REFERRAL_CODES: "/referral/codes",
  REFERRAL_REWARDS: "/referral/rewards",

  // banners
  HOME_BANNERS: "/banners/home",
  PROMOTIONAL_BANNERS: "/banners/promotional",
  SPLASH_SCREENS: "/banners/splash",

  // categories
  VOICE_CALL_CATEGORIES: "/categories/voice-call",
  VIDEO_CALL_CATEGORIES: "/categories/video-call",
  INTEREST_CATEGORIES: "/categories/interest",
  LANGUAGES: "/categories/languages",
  LIFESTYLE_CATEGORIES: "/categories/lifestylecategories",
  LIFESTYLE: "/categories/lifestyle",

  //reports
  REVENUE_REPORTS:"/reports/revenue-reports",
  RJ_REPORTS:"/reports/rj-reports",
  CALL_REPORTS:"/reports/call-reports",
  TRANSACTION_REPORTS:"/reports/transaction-reports",
  USER_REPORTS:"/reports/user-reports",

  // live monitoring
  ACTIVE_USERS_LIVE: "/live-monitoring/active-users",
  ACTIVE_CALLS_LIVE: "/live-monitoring/active-calls",
  SERVER_STATUS: "/live-monitoring/server-status",
  ONLINE_RJ_LIVE: "/live-monitoring/online-rj",
  API_STATUS: "/live-monitoring/api-status",

  // notifications
  PUSH_NOTIFICATIONS: "/notifications/push",
  ANNOUNCEMENTS: "/notifications/announcement",
  SMS: "/notifications/sms",
  EMAIL: "/notifications/email",
  SCHEDULED: "/notifications/scheduled",

  // cms
  PRIVACY_POLICY: "/cms/privacy-policy",
  TERMS_CONDITIONS: "/cms/terms-conditions",
  FAQ: "/cms/faq",
  ABOUT_US: "/cms/about-us",
  CONTACT_US: "/cms/contact-us",

  // support
  SUPPORT_TICKETS: "/support/tickets",
  COMPLAINTS: "/support/complaints",

  // settings
  GENERAL_SETTINGS: "/settings/general",
  ADMIN_ROLES: "/settings/admin-roles",
  SECURITY: "/settings/security",
};

export default routePaths;
