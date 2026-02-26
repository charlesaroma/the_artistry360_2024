// src/components/ScrollToTop.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop – ensures the window scrolls to the top whenever the route changes.
 * This component should be placed inside the BrowserRouter so it has access to the location.
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Using the native scroll API with smooth behavior (inherits from CSS scroll-behavior)
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname]);

  return null; // No UI rendered
};

export default ScrollToTop;
