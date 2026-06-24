import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Consultations from "./pages/Consultations.jsx";
import Engineers from "./pages/Engineers.jsx";
import Products from "./pages/Products.jsx";
import Services from "./pages/Services.jsx";
import Stories from "./pages/Stories.jsx";
import Contact from "./pages/Contact.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Auth from "./pages/Auth.jsx";
import FloatContact from "./components/FloatContact.jsx";
import { api } from "./lib/api.js";

function RequireAdmin({ user, children }) {
  const location = useLocation();
  if (!user) return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  if (user.role !== "admin") return <Navigate to="/consultations" replace />;
  return children;
}

export default function App() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const [dark, setDark] = useState(localStorage.getItem("technoplant_theme") === "dark");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("technoplant_user"));
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const token = localStorage.getItem("technoplant_token");
    if (!token) return;

    api.get("/auth/me")
      .then(({ data }) => {
        localStorage.setItem("technoplant_user", JSON.stringify(data.user));
        setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem("technoplant_token");
        localStorage.removeItem("technoplant_user");
        setUser(null);
      });
  }, []);

  useEffect(() => {
    const isRtl = i18n.language === "ar";
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [i18n.language]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("technoplant_theme", dark ? "dark" : "light");
  }, [dark]);

  const handleAuth = (nextUser) => setUser(nextUser);

  const handleSignOut = () => {
    localStorage.removeItem("technoplant_token");
    localStorage.removeItem("technoplant_user");
    setUser(null);
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-white text-ink transition-colors dark:bg-[#121212] dark:text-white">
      <Navbar dark={dark} user={user} onSignOut={handleSignOut} onToggleDark={() => setDark((value) => !value)} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/consultations" element={<Consultations user={user} />} />
          <Route path="/engineers" element={<Engineers />} />
          <Route path="/products" element={<Products user={user} />} />
          <Route path="/services" element={<Services />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/contact" element={<Contact user={user} />} />
          <Route path="/dashboard" element={<RequireAdmin user={user}><Dashboard user={user} /></RequireAdmin>} />
          <Route path="/auth" element={<Auth onAuth={handleAuth} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <FloatContact />
    </div>
  );
}
