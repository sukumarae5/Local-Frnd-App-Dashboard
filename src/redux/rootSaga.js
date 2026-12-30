import { all, fork } from "redux-saga/effects";

import LoginSaga from "../features/Login/LoginSaga";
import UsersSaga from "../features/Users/UsersSaga";
import LanguageSaga from "../features/Languages/LanguageSaga";
import InterestSaga from "../features/Interest/InterestSaga";
import PlansSaga from "../features/Plans/PlansSaga";
import OffersSaga from "../features/Offers/OffersSaga";

import LifestyleCategrorySaga from "../features/Lifestyle.categories/LifestyleCategoriesSaga";
import lifestyleSaga from "../features/LifeStyle/LifestyleSaga";
// About Us
import AboutusSaga from "../features/Aboutus/AboutusSaga";
// Contact Us
import ContactusSaga from "../features/Contactus/ContactusSaga";

// FAQ
import FaqSaga from "../features/FAQS/FaqSaga";

// Terms & Conditions
import TermsconditionsSaga from "../features/TermsConditions/TermsconditionsSaga";

// Privacy Policy
import PrivacypolicySaga from "../features/PrivacyPolicy/PrivacypolicySaga";

// Feedback
import FeedbackSaga from "../features/Feedback/FeedbackSaga";

export default function* rootSaga() {
  yield all([
    fork(LoginSaga),
    fork(UsersSaga),
    fork(LanguageSaga),
    fork(InterestSaga),
    fork(PlansSaga),
    fork(OffersSaga),
    fork(LifestyleCategrorySaga),
    fork(lifestyleSaga),
    fork(AboutusSaga),
    fork(ContactusSaga),
    fork(FaqSaga),
    fork(TermsconditionsSaga),
    fork(PrivacypolicySaga),
    fork(FeedbackSaga),
  ]);
}
