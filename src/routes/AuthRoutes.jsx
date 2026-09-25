/* Auth Routes */
import { Route } from "react-router-dom";

import SiteLayout from "./SiteLayout";
import {
  LoginPage,
  SignupPage,
  ForgotPasswordPage,
  StudioLoginPage,
} from "./SitePages";

export default function authRoutes() {
  return (
    <>
      {/* Member Auth - inside the site shell */}
      <Route element={<SiteLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Staff door - full screen, separate from the member login */}
      <Route path="studio/login" element={<StudioLoginPage />} />
    </>
  );
}
