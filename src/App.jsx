import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop.jsx";
import NavBar from "./Pages/1.Navigation/1.navbar.jsx";
import Footer from "./Pages/1.Navigation/2.footer.jsx";
import Home from "./Pages/2.Home/1.Home.jsx";
import Classes from "./Pages/4.Classes/1.Classes.jsx";
import Profile from "./Pages/5.Profiles/1.Profiling.jsx";
import Gallery from "./Pages/6.Gallery/1.Gallery.jsx";
import Contact from "./Pages/7.Contact/1.Contact.jsx";
import SliderSection from "./Pages/2.Home/3.SliderSection.jsx";

import ProfileDetail from "./Pages/5.Profiles/2.ProfileDetail.jsx";
import LoginPage from "./Pages/0.Auth/0.AuthPages/1.loginPage.jsx";
import SignUp from "./Pages/0.Auth/0.AuthPages/2.signUp.jsx";
import ForgotPassword from "./Pages/0.Auth/0.AuthPages/3.forgotPassword.jsx";

// Voting Imports
import VotingEventsList from "./Pages/8.Voting/1.VotingEventsList.jsx";
import VotingCampaignDetail from "./Pages/8.Voting/2.VotingCampaignDetail.jsx";

// Admin Imports (organized subfolders)
import AdminLayout from "./Pages/0.Auth/AdminDashboard/_shared/AdminLayout.jsx";
import DashboardHome from "./Pages/0.Auth/AdminDashboard/Home/1.DashboardHome.jsx";
import ManageTalent from "./Pages/0.Auth/AdminDashboard/Talent/1.ManageTalent.jsx";
import ManageVoting from "./Pages/0.Auth/AdminDashboard/Voting/1.ManageVoting.jsx";
import ManageNews from "./Pages/0.Auth/AdminDashboard/News/1.ManageNews.jsx";
import ManageGallery from "./Pages/0.Auth/AdminDashboard/Gallery/1.ManageGallery.jsx";
import AdminSettings from "./Pages/0.Auth/AdminDashboard/Settings/1.AdminSettings.jsx";

const PublicLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar />
      <main className="grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public Routes Wrapped in PublicLayout */}
        <Route element={<PublicLayout />}>
          <Route path="/" index element={<Home />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:id" element={<ProfileDetail />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/SliderSection" element={<SliderSection />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/voting" element={<VotingEventsList />} />
          <Route
            path="/voting/:campaignId"
            element={<VotingCampaignDetail />}
          />
        </Route>

        {/* Standalone Admin Authentication */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Admin Routes Wrapped in AdminLayout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="talent" element={<ManageTalent />} />
          <Route path="voting" element={<ManageVoting />} />
          <Route path="news" element={<ManageNews />} />
          <Route path="gallery" element={<ManageGallery />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
