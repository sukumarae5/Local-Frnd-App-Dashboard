import {
  MdDashboard,
  MdPeople,
  MdRecordVoiceOver,
  MdCall,
  MdAccountBalanceWallet,
  MdCardGiftcard,
  MdOutlinePayments,
  MdWorkspacePremium,
  MdImage,
  MdCategory,
  MdMonitorHeart,
  MdNotifications,
  MdArticle,
  MdReport,
  MdSettings,
} from "react-icons/md";
import routePaths from "routes/routePaths";

// Single source of truth for the sidebar. Each entry is either a direct link
// (has `path`) or a group with `children`. Icons come from react-icons/md.
const navigation = [
  { 
  label:"Dashaboard",
  icon: MdDashboard,
  children:[ 
  { label: "Overview",  path: routePaths.OVERVIEW},
   { label: "Analytics", path: routePaths.ANALYTICS },
    { label: "Reports", path: routePaths.REPORTS },
   ]
  },
  {
    label: "Users",
    icon: MdPeople,
    children: [
      { label: "All Users", path: routePaths.ALL_USERS },
      { label: "Friends, status & chats", path: routePaths.USER_SOCIAL, roles: ["super_admin", "admin"] },
      { label: "Verification", path: routePaths.USER_VERIFICATION },
      { label: "Activity", path: routePaths.USER_ACTIVITY },
      { label: "Blocked Users", path: routePaths.BLOCKED_USERS },
      { label: "Feedback & Support", path: routePaths.USER_FEEDBACK },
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
    label: "Recharge Plans",
    icon: MdCardGiftcard,
    children: [
      { label: "Plans", path: routePaths.PLANS },
      { label: "Offers & Coupons", path: routePaths.OFFERS},
    ],
  },
  {
    label: "Withdraw",
    icon: MdOutlinePayments,
    children: [
      { label: "Pending", path: routePaths.WITHDRAW_PENDING },
      { label: "Approved", path: routePaths.WITHDRAW_APPROVED },
      { label: "Rejected", path: routePaths.WITHDRAW_REJECTED },
      { label: "Bankdetails", path: routePaths.WITHDRAW_BANKDETAILS },
    ],
  },
  {
    label: "Payments",
    icon: MdOutlinePayments,
    children: [
      { label: "All Payments", path: routePaths.ALL_PAYMENTS },
      { label: "Refunds", path: routePaths.PAYMENT_REFUNDS },
      { label: "gateway", path: routePaths.PAYMENT_GATEWAY, roles: ["super_admin", "admin"] },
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
    label: "Banners",
    icon: MdImage,
    children: [
      { label: "App Banners", path: routePaths.PROMOTIONAL_BANNERS },
    ],
  },
  {
    label: "Categories",
    icon: MdCategory,
    children: [
      { label: "Avatars", path: routePaths.AVATARS },
      { label: "Interest Categories", path: routePaths.INTEREST_CATEGORIES },
      { label: "Languages", path: routePaths.LANGUAGES },
       { label: "Life Style Categories", path: routePaths.LIFESTYLE_CATEGORIES },
        { label: "Lifestyle", path: routePaths.LIFESTYLE},
    ],
  },
   {
    label: "Reports",
    icon: MdReport,
    children: [
      { label: "Revenue Reports", path: routePaths.REVENUE_REPORTS},
      { label: "Rj Reports", path: routePaths.RJ_REPORTS},
      { label: "Call Reports", path: routePaths.CALL_REPORTS },
      { label: "Transaction Reports", path: routePaths.TRANSACTION_REPORTS },
       { label: "User Reports", path: routePaths.USER_REPORTS },
    ],
  },
  {
    label: "Live Monitoring",
    icon: MdMonitorHeart,
    children: [
      { label: "Active Users", path: routePaths.ACTIVE_USERS_LIVE },
      { label: "Active Calls", path: routePaths.ACTIVE_CALLS_LIVE },
      { label: "Server Status", path: routePaths.SERVER_STATUS },
      { label: "Online Rj", path: routePaths.ONLINE_RJ_LIVE },
      { label: "Api Status", path: routePaths.API_STATUS },
    ],
  },
  {
    label: "Notifications",
    icon: MdNotifications,
    children: [
      { label: "Announcements", path: routePaths.ANNOUNCEMENTS },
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
    label: "Settings",
    icon: MdSettings,
    children: [
      { label: "Admin Roles", path: routePaths.ADMIN_ROLES, roles: ["super_admin"] },
    ],
  },
];

export default navigation;