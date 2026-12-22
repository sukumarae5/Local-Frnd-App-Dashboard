import { all, fork } from "redux-saga/effects";

import LoginSaga from "../Features/Login/LoginSaga";
import UsersSaga from "../Features/Users/UsersSaga";
import LanguageSaga from "../Features/Languages/LanguageSaga";
import InterestSaga from "../Features/Interest/InterestSaga";
import PlansSaga from "../Features/Plans/PlansSaga";
import OffersSaga from "../Features/Offers/OffersSaga";

import LifestyleCategroiesSaga from "../Features/Lifestyle.categories/LifestyleCategoriesSaga";
import lifestyleSaga from "Features/LifeStyle/LifestyleSaga";

// About Us
import AboutusSaga from "../Features/Aboutus/AboutusSaga";

// Contact Us
import ContactusSaga from "../Features/Contactus/ContactusSaga";

// FAQ
import FaqSaga from "../Features/FAQS/FaqSaga";

// Terms & Conditions
import TermsconditionsSaga from "../Features/TermsConditions/TermsconditionsSaga";

// Privacy Policy
import PrivacypolicySaga from "../Features/PrivacyPolicy/PrivacypolicySaga";

// Feedback
import FeedbackSaga from "../Features/Feedback/FeedbackSaga";

export default function* rootSaga() {
  yield all([
    fork(LoginSaga),
    fork(UsersSaga),
    fork(LanguageSaga),
    fork(InterestSaga),
    fork(PlansSaga),
    fork(OffersSaga),
    fork(LifestyleCategroiesSaga),
    fork(lifestyleSaga),

    fork(AboutusSaga),
    fork(ContactusSaga),
    fork(FaqSaga),
    fork(TermsconditionsSaga),
    fork(PrivacypolicySaga),

    fork(FeedbackSaga),
  ]);
}