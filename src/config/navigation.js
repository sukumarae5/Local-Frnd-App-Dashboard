import {
  MdDashboard,
  MdPeople,
  MdRecordVoiceOver,
  MdCall,
  MdAccountBalanceWallet,
  MdMonetizationOn,
  MdCardGiftcard,
  MdOutlinePayments,
  MdWorkspacePremium,
  MdLocalOffer,
  MdShare,
  MdImage,
  MdCategory,
  MdMonitorHeart,
  MdNotifications,
  MdArticle,
  MdSupportAgent,
  MdSettings,
  MdReport,
} from "react-icons/md";
import routePaths from "routes/routePaths";

// Single source of truth for the sidebar. Each entry is either a direct link
// (has `path`) or a group with `children`. Icons come from react-icons/md.
const navigation = [
  { 
  label:"Dashaboard",
  icon: MdDashboard,
  children:[ 
  { label: "Overview",  path: routePaths. OVERVIEW},
   { label: "Analytics", path: routePaths.ANALYTICS },
    { label: "Reports", path: routePaths. REPORTS },
   ]
  },
  {
    label: "Users",
    icon: MdPeople,
    children: [
      { label: "All Users", path: routePaths.ALL_USERS },
      { label: "Verification", path: routePaths.USER_VERIFICATION },
      { label: "KYC", path: routePaths.USER_KYC },
      { label: "Activity", path: routePaths.USER_ACTIVITY },
      { label: "Blocked Users", path: routePaths.BLOCKED_USERS },
      { label: "Feedback", path: routePaths.USER_FEEDBACK },
    ],
  },
  {
    label: "RJ",
    icon: MdRecordVoiceOver,
    children: [
      { label: "All RJ", path: routePaths.ALL_RJ },
      { label: "Pending Approval", path: routePaths.PENDING_APPROVAL },
      { label: "Verified RJ", path: routePaths.VERIFIED_RJ },
      { label: "Online RJ", path: routePaths.ONLINE_RJ },
      { label: "Offline RJ", path: routePaths.OFFLINE_RJ },
      { label: "Earnings", path: routePaths.RJ_EARNINGS },
      { label: "Ratings", path: routePaths.RJ_RATINGS },
      { label: "Performance", path: routePaths.RJ_PERFORMANCE },
      { label: "Categories", path: routePaths.RJ_CATEGORIES },
    ],
  },
  {
    label: "Calls",
    icon: MdCall,
    children: [
      { label: "Live Calls", path: routePaths.LIVE_CALLS },
      { label: "Call History", path: routePaths.CALL_HISTORY },
      { label: "Missed Calls", path: routePaths.MISSED_CALLS },
      { label: "Rejected Calls", path: routePaths.REJECTED_CALLS },
      { label: "Analytics", path: routePaths.CALL_ANALYTICS },
      { label: "Charges", path: routePaths.CALL_CHARGES },
    ],
  },
  {
    label: "Wallet",
    icon: MdAccountBalanceWallet,
    children: [
      { label: "User Wallet", path: routePaths.WALLET_USER },
      { label: "RJ Wallet", path: routePaths.WALLET_RJ },
      { label: "Transactions", path: routePaths.WALLET_TRANSACTIONS },
    ],
  },
  {
    label: "Coins",
    icon: MdMonetizationOn,
    children: [
      { label: "Packages", path: routePaths.COIN_PACKAGES },
      { label: "Purchase History", path: routePaths.COIN_PURCHASE_HISTORY },
      { label: "Transactions", path: routePaths.COIN_TRANSACTIONS },
    ],
  },
  {
    label: "Recharge Plans",
    icon: MdCardGiftcard,
    children: [
      { label: "Plans", path: routePaths.PLANS },
      { label: "Offers", path: routePaths.OFFERS},
    ],
  },
  {
    label: "Withdraw",
    icon: MdOutlinePayments,
    children: [
      { label: "Pending", path: routePaths.WITHDRAW_PENDING },
      { label: "Approved", path: routePaths.WITHDRAW_APPROVED },
      { label: "Rejected", path: routePaths.WITHDRAW_REJECTED },
      { label: "Bankdetails", path: routePaths. WITHDRAW_BANKDETAILS },
    ],
  },
  {
    label: "Payments",
    icon: MdOutlinePayments,
    children: [
      { label: "All Payments", path: routePaths.ALL_PAYMENTS },
      { label: "Refunds", path: routePaths.PAYMENT_REFUNDS },
      { label: "gateway", path: routePaths.PAYMENT_GATEWAY},
      { label: "logs", path: routePaths.PAYMENT_LOGS},
      { label: "failed", path: routePaths.PAYMENT_FAILED},
      { label: "successful", path: routePaths.PAYMENT_SUCCESSFUL},
      
    ],
  },
  {
    label: "Subscription",
    icon: MdWorkspacePremium,
    children: [
      { label: "Active Plans", path: routePaths.ACTIVE_PLANS },
      { label: "Premium Users", path: routePaths.PREMIUM_USERS },
    ],
  },
  {
    label: "Coupons",
    icon: MdLocalOffer,
    children: [
      { label: "Create Coupon", path: routePaths.CREATE_COUPON },
      { label: "Active Coupons", path: routePaths.ACTIVE_COUPONS },
    ],
  },
  {
    label: "Referral",
    icon: MdShare,
    children: [
      { label: "Referral Codes", path: routePaths.REFERRAL_CODES },
      { label: "Referral Rewards", path: routePaths.REFERRAL_REWARDS },
    ],
  },
  {
    label: "Banners",
    icon: MdImage,
    children: [
      { label: "Home Banners", path: routePaths.HOME_BANNERS },
      { label: "Promotional", path: routePaths.PROMOTIONAL_BANNERS },
      { label: "Splash Screens", path: routePaths.SPLASH_SCREENS },
    ],
  },
  {
    label: "Categories",
    icon: MdCategory,
    children: [
      { label: "Voice Call Categories", path: routePaths.VOICE_CALL_CATEGORIES },
      { label: "Video Call Categories", path: routePaths.VIDEO_CALL_CATEGORIES },
      { label: "Interest Categories", path: routePaths.INTEREST_CATEGORIES },
      { label: "Languages", path: routePaths.LANGUAGES },
       { label: "Life Style Categories", path: routePaths. LIFESTYLE_CATEGORIES },
        { label: "Lifestyle", path: routePaths. LIFESTYLE},
    ],
  },
   {
    label: "Reports",
    icon: MdReport,
    children: [
      { label: "Revenue Reports", path: routePaths.REVENUE_REPORTS},
      { label: "Rj Reports", path: routePaths. RJ_REPORTS},
      { label: "Call Reports", path: routePaths. CALL_REPORTS },
      { label: "Transaction Reports", path: routePaths. TRANSACTION_REPORTS },
       { label: "User Reports", path: routePaths. USER_REPORTS },
    ],
  },
  {
    label: "Live Monitoring",
    icon: MdMonitorHeart,
    children: [
      { label: "Active Users", path: routePaths.ACTIVE_USERS_LIVE },
      { label: "Active Calls", path: routePaths.ACTIVE_CALLS_LIVE },
      { label: "Server Status", path: routePaths.SERVER_STATUS },
      { label: "Online Rj", path: routePaths.ONLINE_RJ },
      { label: "Api Status", path: routePaths.API_STATUS },
    ],
  },
  {
    label: "Notifications",
    icon: MdNotifications,
    children: [
      { label: "Push Notifications", path: routePaths.PUSH_NOTIFICATIONS },
      { label: "Announcements", path: routePaths.ANNOUNCEMENTS },
      { label: "Sms", path: routePaths.SMS},
      { label: "Email", path: routePaths.EMAIL},
       { label: "Scheduled", path: routePaths.SCHEDULED},
    ],
  },
  {
    label: "CMS",
    icon: MdArticle,
    children: [
      { label: "Privacy Policy", path: routePaths.PRIVACY_POLICY },
      { label: "Terms & Conditions", path: routePaths.TERMS_CONDITIONS },
      { label: "FAQ", path: routePaths.FAQ },
      { label: "About Us", path: routePaths.ABOUT_US},
      { label: "Contact Us", path: routePaths.CONTACT_US},
    ],
  },
  {
    label: "Support",
    icon: MdSupportAgent,
    children: [
      { label: "Support Tickets", path: routePaths.SUPPORT_TICKETS },
      { label: "Complaints", path: routePaths.COMPLAINTS },
    ],
  },
  {
    label: "Settings",
    icon: MdSettings,
    children: [
      { label: "General", path: routePaths.GENERAL_SETTINGS },
      { label: "Admin Roles", path: routePaths.ADMIN_ROLES },
      { label: "Security", path: routePaths.SECURITY },
    ],
  },
];

export default navigation;
