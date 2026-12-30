import { combineReducers } from "redux";

import LoginReducer from "../features/Login/LoginReducer";
import UsersReducer from "../features/Users/UsersReducer";
import LanguageReducer from "../features/Languages/LanguageReducer";
import InterestReducer from "../features/Interest/InterestReducer";
import PlansReducer from "../features/Plans/PlansReducer";
import OffersReducer from "../features/Offers/OffersReducer";

import LifestyleCategoriesReducer from "../features/Lifestyle.categories/LifestyleCategoriesReducer";
import lifestyleReducer from "../features/LifeStyle/LifestyleReducer";

// About Us
import AboutusReducer from "../features/Aboutus/AboutusReducer";

// Contact Us
import ContactusReducer from "../features/Contactus/ContactusReducer";

// FAQ
import FaqReducer from "../features/FAQS/FaqReducer";

// Terms & Conditions
import TermsconditionsReducer from "../features/TermsConditions/TermsconditionsReducer";

// Privacy Policy
import PrivacypolicyReducer from "../features/PrivacyPolicy/PrivacypolicyReducer";

// Feedback
import FeedbackReducer from "../features/Feedback/FeedbackReducer";

const rootReducer = combineReducers({
  login: LoginReducer,
  users: UsersReducer,
  language: LanguageReducer,
  interest: InterestReducer,
  plans: PlansReducer,
  offers: OffersReducer,
  lifestyleCategories: LifestyleCategoriesReducer,
  lifestyle: lifestyleReducer,

  aboutus: AboutusReducer,
  contactus: ContactusReducer,
  faq: FaqReducer,
  termsconditions: TermsconditionsReducer,
  privacypolicy: PrivacypolicyReducer,

  feedback: FeedbackReducer,
});

export default rootReducer;