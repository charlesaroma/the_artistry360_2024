import { BrowserRouter, Routes, Route } from "react-router-dom";
import NavBar from "./Pages/1.Navigation/1.navbar.jsx";
import Footer from "./Pages/1.Navigation/2.footer.jsx";
import Home from "./Pages/2.Home/1.Home.jsx";
import Classes from "./Pages/4.Classes/1.Classes.jsx";
import Profile from "./Pages/5.Profiles/1.Profiling.jsx";
import Gallery from "./Pages/6.Gallery/1.Gallery.jsx";
import Contact from "./Pages/7.Contact/1.Contact.jsx";
import SliderSection from "./Pages/2.Home/3.SliderSection.jsx";

function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <NavBar />
        <main className="grow">
          <Routes>
            <Route path="/" index element={<Home />} />
            <Route path="/classes" element={<Classes />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/SliderSection" element={<SliderSection />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
