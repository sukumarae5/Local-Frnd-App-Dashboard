import RJWallet from "pages/wallet/RJWallet";
import LiveCalls from "pages/Calls/LiveCalls";
import CallHistory from "pages/Calls/CallHistory";
import MissedCalls from "pages/Calls/MissedCalls";
import RejectedCalls from "pages/Calls/RejectedCalls";
import CallAnalytics from "pages/Calls/CallAnalytics";
import React from "react";
import UserSocial from "pages/users/UserSocial";
import Avatars from "pages/categories/Avatars";
import AdminRoles from "pages/settings/AdminRoles";
import { createBrowserRouter, Navigate } from "react-router-dom";

import AuthLayout from "layouts/AuthLayout";
import DashboardLayout from "layouts/DashboardLayout";
import ProtectedRoute from "routes/ProtectedRoute";
import PublicRoute from "routes/PublicRoute";
import routePaths from "routes/routePaths";
import navigation from "config/navigation";
import ComingSoonPage from "components/common/ComingSoonPage";

import Login from "pages/auth/Login";
import ForgotPassword from "pages/auth/ForgotPassword";
import Overview from "pages/dashboard/Overview";
import Analytics from "pages/dashboard/Analytics";
import Reports from "pages/dashboard/Reports";
import AllUsers from "pages/users/AllUsers";
import UserVerifiication from "pages/users/UserVerification";
import UserActivity from "pages/users/UserActivity";
import UserFeedback from "pages/users/UserFeedback";
import BlockedUsers from "pages/users/BlockedUsers";
import UserWallet from "pages/wallet/UserWallet";
import AllRj from "pages/rj/AllRj";
import PendingApproval from "pages/rj/PendingApproval";
import OnlineRJ from "pages/rj/OnlineRJ";
import OfflineRJ from "pages/rj/OfflineRJ";
import VerifiedRJ from "pages/rj/VerifiedRJ";
import RJEarnings from "pages/rj/RJEarnings";
import RJRatings from "pages/rj/RJRatings";
import RJPerformance from "pages/rj/RJPerformance";
import CoinPackages from "pages/Coins/CoinPackages";
import CoinPurchaseHistory from "pages/Coins/CoinPurchaseHistory";
import CoinTransactions from "pages/Coins/CoinTransactions";
import Plans from "pages/rechargePlans/Plans";
import Offers from "pages/rechargePlans/Offers";
import PendingRequests from "pages/withdraw/PendingRequests";
import Approved from "pages/withdraw/Approved";
import Rejected from "pages/withdraw/Rejected";
import BankDetails from "pages/withdraw/BankDetails";
import AllPayments from "pages/payments/AllPayments";
import Refunds from "pages/payments/Refunds";
import PaymentGateway from "pages/payments/PaymentGateway";
import PaymentLogs from "pages/payments/PaymentLogs";
import Failed from "pages/payments/Failed";
import Successful from "pages/payments/Successful";
import HomeBanners from "pages/banners/HomeBanners";
import PromotionalBanners from "pages/banners/PromotionalBanners";
import SplashScreens from "pages/banners/SplashScreens";
import VoiceCallCategories from "pages/categories/VoiceCallCategories";
import InterestCategories from "pages/categories/InterestCategories";
import Languages from "pages/categories/Languages";
import ActiveUsers from "pages/liveMonitoring/ActiveUsers";
import ActiveCalls from "pages/liveMonitoring/ActiveCalls";
import ServerStatus from "pages/liveMonitoring/ServerStatus";
import APIStatus from "pages/liveMonitoring/APIStatus";
import PushNotifications from "pages/notifications/PushNotifications";
import Announcement from "pages/notifications/Announcement";
import SMS from "pages/notifications/SMS";
import Email from "pages/notifications/Email";
import ScheduledNotifications from "pages/notifications/ScheduledNotifications";
import PrivacyPolicy from "pages/cms/PrivacyPolicy";
import TermsConditions from "pages/cms/TermsConditions";
import FAQ from "pages/cms/FAQ";
import AboutUs from "pages/cms/AboutUs";
import ContactUs from "pages/cms/ContactUs";
import RevenueReports from "pages/Reports/RevenueReports";
import RjReports from "pages/Reports/RjReports";
import CallReports from "pages/Reports/CallReports";
import TransactionReports from "pages/Reports/TransactionReports";
import UserReports from "pages/Reports/UserReports";
import SubscriptionList from "pages/subscription/SubscriptionList";
import VideoCallCategories from "pages/categories/VideoCallCategories";
import MyProfile from "pages/profile/MyProfile";
import LifestyleCategories from "pages/categories/LifestyleCategories";
import LifeStyle from "pages/categories/LifeStyle";


// Flatten the nav config (groups + direct links) into { path, label } entries,
// skipping any path we already wire up explicitly below.
const explicitPaths = [
  routePaths.OVERVIEW,
  routePaths.ANALYTICS,
  routePaths.REPORTS,
  routePaths.ALL_USERS,
];

const flattenedNavRoutes = navigation
  .flatMap((item) => (item.children ? item.children : [item]))
  .filter((item) => item.path && !explicitPaths.includes(item.path));

const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: routePaths.LOGIN, element: <Login /> },
          { path: routePaths.FORGOT_PASSWORD, element: <ForgotPassword /> },

        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: routePaths.ROOT, element: <Navigate to={routePaths.OVERVIEW} replace /> },
          { path: routePaths.OVERVIEW, element: <Overview /> },
          { path: routePaths.ANALYTICS, element: <Analytics /> },
          { path: routePaths.REPORTS, element: <Reports /> },
            { path: routePaths.MY_PROFILE, element: <MyProfile /> },


          { path: routePaths.ALL_USERS, element: <AllUsers /> },
          { path: routePaths.USER_SOCIAL, element: <UserSocial /> },
          { path: routePaths.AVATARS, element: <Avatars /> },
          { path: routePaths.ADMIN_ROLES, element: <AdminRoles /> },
          {path:routePaths.USER_VERIFICATION,element:<UserVerifiication/>},
          {path:routePaths.USER_ACTIVITY,element:<UserActivity/>},
           {path:routePaths.USER_FEEDBACK,element:<UserFeedback/>},
           {path:routePaths.BLOCKED_USERS,element:<BlockedUsers/>},
           {path:routePaths.WALLET_TRANSACTIONS,element:<CoinTransactions/>},
           {path:routePaths.WALLET_RJ,element:<RJWallet/>},
           {path:routePaths.WALLET_USER,element:<UserWallet/>},
           // old address goes to the same page
           {path:routePaths.USER_WALLET,element:<Navigate to={routePaths.WALLET_USER} replace />},


           {path:routePaths.ALL_RJ,element:<AllRj/>},
           {path: routePaths.PENDING_APPROVAL,element:<PendingApproval/>},
           {path:routePaths.ONLINE_RJ_LIVE,element:<OnlineRJ/>},
           {path:routePaths.OFFLINE_RJ,element:<OfflineRJ/>},
            {path:routePaths.VERIFIED_RJ,element:<VerifiedRJ/>},
             {path:routePaths.RJ_EARNINGS,element:<RJEarnings/>},
             {path:routePaths.RJ_RATINGS,element:<RJRatings/>},
             {path:routePaths.RJ_PERFORMANCE,element:<RJPerformance/>},


            {path:routePaths.COIN_PACKAGES,element:<CoinPackages/>},
            {path:routePaths.COIN_PURCHASE_HISTORY,element:<CoinPurchaseHistory/>},
            {path:routePaths.COIN_TRANSACTIONS,element:<Navigate to={routePaths.WALLET_TRANSACTIONS} replace />},


            {path:routePaths.PLANS,element:<Plans/>},
            {path:routePaths.OFFERS,element:<Offers/>},

            {path:routePaths.WITHDRAW_PENDING,element:<PendingRequests/>},
            {path:routePaths.WITHDRAW_APPROVED,element:<Approved/>},
            {path:routePaths.WITHDRAW_REJECTED,element:<Rejected/>},
            {path:routePaths.WITHDRAW_BANKDETAILS,element:<BankDetails/>},

            {path:routePaths.ALL_PAYMENTS,element:<AllPayments/>},
            {path:routePaths.PAYMENT_REFUNDS,element:<Refunds/>},
            {path:routePaths.PAYMENT_GATEWAY,element:<PaymentGateway/>},
            {path:routePaths.PAYMENT_LOGS,element:<PaymentLogs/>},
            {path:routePaths.PAYMENT_FAILED,element:<Failed/>},
            {path:routePaths.PAYMENT_SUCCESSFUL,element:<Successful/>},

            //..Banners
            {path:routePaths.HOME_BANNERS,element:<HomeBanners/>},
            {path:routePaths.PROMOTIONAL_BANNERS,element:<PromotionalBanners/>},
            {path:routePaths.SPLASH_SCREENS,element:<SplashScreens/>},

            // ..categories
            {path:routePaths.VOICE_CALL_CATEGORIES,element:<VoiceCallCategories/>},
            {path:routePaths.VIDEO_CALL_CATEGORIES,element:<VideoCallCategories/>},
            {path:routePaths.INTEREST_CATEGORIES,element:<InterestCategories/>},
            {path:routePaths.LANGUAGES,element:<Languages/>},
            {path:routePaths.LIFESTYLE_CATEGORIES,element:<LifestyleCategories/>},
            {path:routePaths.LIFESTYLE,element:<LifeStyle/>},

            // liveMonitoring

            {path:routePaths.ACTIVE_USERS_LIVE,element:<ActiveUsers/>},
           {path:routePaths.LIVE_CALLS,element:<LiveCalls/>},
           {path:routePaths.CALL_HISTORY,element:<CallHistory/>},
           {path:routePaths.MISSED_CALLS,element:<MissedCalls/>},
           {path:routePaths.REJECTED_CALLS,element:<RejectedCalls/>},
           {path:routePaths.CALL_ANALYTICS,element:<CallAnalytics/>},
            {path:routePaths.ACTIVE_CALLS_LIVE ,element:<ActiveCalls/>},
            {path:routePaths.SERVER_STATUS ,element:<ServerStatus/>},
            {path:routePaths.ONLINE_RJ ,element:<OnlineRJ/>},
            {path:routePaths.API_STATUS ,element:<APIStatus/>},

          //notifications
          {path:routePaths.PUSH_NOTIFICATIONS,element:<PushNotifications/>},
          {path:routePaths.ANNOUNCEMENTS,element:<Announcement/>},
          {path:routePaths.SMS,element:<SMS/>},
            {path:routePaths.EMAIL,element:<Email/>},
            {path:routePaths.SCHEDULED,element:<ScheduledNotifications/>},

            //CMS
              {path:routePaths.PRIVACY_POLICY,element:<PrivacyPolicy/>},
              {path:routePaths.TERMS_CONDITIONS,element:<TermsConditions/>},
              {path:routePaths.FAQ,element:<FAQ/>},
              {path:routePaths.ABOUT_US ,element:<AboutUs/>},
              {path:routePaths.CONTACT_US ,element:<ContactUs/>},

              //Reports
              {path:routePaths.REVENUE_REPORTS ,element:<RevenueReports/>},
              {path:routePaths.RJ_REPORTS ,element:<RjReports/>},
              {path:routePaths.CALL_REPORTS ,element:<CallReports/>},
              {path:routePaths.TRANSACTION_REPORTS ,element:<TransactionReports/>},
              {path:routePaths.USER_REPORTS ,element:<UserReports/>},
              {path:routePaths.ACTIVE_PLANS ,element:<SubscriptionList key="active" title="Active Plans" subtitle="Each user's current plan" filters={{ isCurrent: true }}/>},
              {path:routePaths.PREMIUM_USERS ,element:<SubscriptionList key="premium" title="Premium Users" subtitle="Users currently on a premium plan" filters={{ isCurrent: true, planType: "premium" }}/>},


          ...flattenedNavRoutes.map((item) => ({
            path: item.path,
            element: <ComingSoonPage title={item.label} />,
          })),
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to={routePaths.ROOT} replace />,
  },
]);

export default router;