import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { useEffect } from "react";
import { useTheme } from "./hooks/useTheme";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SEO from "./components/SEO";
import Home from "./pages/Home";
import PrivateVault from "./pages/PrivateVault";

function ScrollToHash() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const id = location.hash.replace("#", "");
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }, 120);

    return () => window.clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <HelmetProvider>
      <BrowserRouter>
        <div className="min-h-screen">
          <SEO />
          <Navbar theme={theme} toggleTheme={toggleTheme} />
          <ScrollToHash />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/private-vault" element={<PrivateVault />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </HelmetProvider>
  );
}
