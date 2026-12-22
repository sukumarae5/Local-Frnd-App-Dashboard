import { combineReducers } from "redux";

import LoginReducer from "../Features/Login/LoginReducer";
import UsersReducer from "../Features/Users/UsersReducer";
import LanguageReducer from "../Features/Languages/LanguageReducer";
import InterestReducer from "../Features/Interest/InterestReducer";
import PlansReducer from "../Features/Plans/PlansReducer";
import OffersReducer from "../Features/Offers/OffersReducer";

import LifestyleCategoriesReducer from "../Features/Lifestyle.categories/LifestyleCategoriesReducer";
import lifestyleReducer from "Features/LifeStyle/LifestyleReducer";

// About Us
import AboutusReducer from "../Features/Aboutus/AboutusReducer";

// Contact Us
import ContactusReducer from "../Features/Contactus/ContactusReducer";

// FAQ
import FaqReducer from "../Features/FAQS/FaqReducer";

// Terms & Conditions
import TermsconditionsReducer from "../Features/TermsConditions/TermsconditionsReducer";

// Privacy Policy
import PrivacypolicyReducer from "../Features/PrivacyPolicy/PrivacypolicyReducer";

// Feedback
import FeedbackReducer from "../Features/Feedback/FeedbackReducer";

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