import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import NavBar from "./Pages/1.Navigation/1.navbar.jsx";
import Footer from "./Pages/1.Navigation/2.footer.jsx";
import Home from "./Pages/2.Home/1.Home.jsx";
import Classes from "./Pages/4.Classes/1.Classes.jsx";
import Profile from "./Pages/5.Profiles/1.Profiling.jsx";
import Gallery from "./Pages/6.Gallery/1.Gallery.jsx";
import Contact from "./Pages/7.Contact/1.Contact.jsx";
import SliderSection from "./Pages/2.Home/3.SliderSection.jsx";

import ProfileDetail from "./Pages/5.Profiles/ProfileDetail.jsx";
import LoginPage from "./Pages/0.Auth/0.AuthPages/1.loginPage.jsx";
import SignUp from "./Pages/0.Auth/0.AuthPages/2.signUp.jsx";
import ForgotPassword from "./Pages/0.Auth/0.AuthPages/forgotPassword.jsx";

// Admin Imports
import AdminLayout from "./Pages/0.Auth/AdminDashboard/AdminLayout.jsx";
import DashboardHome from "./Pages/0.Auth/AdminDashboard/DashboardHome.jsx";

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
        </Route>

        {/* Admin Routes Wrapped in AdminLayout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardHome />} />
          {/* We will add /classes and /users later when requested */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
