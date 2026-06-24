import { Languages, Menu, Moon, Sprout, Sun, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router-dom";
import Button from "./Button.jsx";

const navKeys = ["home", "about", "consultations", "engineers", "products", "services", "stories", "contact"];
const paths = {
  home: "/",
  about: "/about",
  consultations: "/consultations",
  engineers: "/engineers",
  products: "/products",
  services: "/services",
  stories: "/stories",
  contact: "/contact"
};

export default function Navbar({ dark, user, onSignOut, onToggleDark }) {
  const [open, setOpen] = useState(false);
  const { t, i18n } = useTranslation();

  const switchLanguage = () => {
    const next = i18n.language === "ar" ? "en" : "ar";
    localStorage.setItem("technoplant_lang", next);
    i18n.changeLanguage(next);
  };

  const signOut = () => {
    onSignOut();
    setOpen(false);
  };

  const accountActions = (
    <>
      {user ? (
        <>
          <span className="max-w-36 truncate px-2 text-sm font-bold text-gray-700 dark:text-gray-200">{user.name}</span>
          <Button variant="secondary" onClick={signOut}>{t("common.signOut")}</Button>
          {user.role === "admin" ? <Button to="/dashboard" onClick={() => setOpen(false)}>{t("nav.dashboard")}</Button> : null}
        </>
      ) : (
        <Button to="/auth" variant="secondary" onClick={() => setOpen(false)}>{t("common.signIn")}</Button>
      )}
    </>
  );

  const links = (
    <>
      {navKeys.map((key) => (
        <NavLink
          key={key}
          to={paths[key]}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-primary/10 hover:text-primary ${
              isActive ? "bg-primary/10 text-primary dark:text-secondary" : "text-gray-700 dark:text-gray-200"
            }`
          }
        >
          {t(`nav.${key}`)}
        </NavLink>
      ))}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 glass dark:border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <Link to="/" className="focus-ring flex items-center gap-2 rounded-lg font-extrabold text-primary dark:text-secondary">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
            <Sprout className="h-5 w-5" />
          </span>
          <span className="text-lg">{t("common.brand")}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {links}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button className="focus-ring rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={switchLanguage} aria-label="Switch language">
            <Languages className="h-5 w-5" />
          </button>
          <button className="focus-ring rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={onToggleDark} aria-label="Toggle theme">
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          {accountActions}
        </div>

        <button className="focus-ring rounded-lg p-2 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-black/5 px-4 pb-4 dark:border-white/10 lg:hidden">
          <nav className="flex flex-col py-2">{links}</nav>
          <div className="grid gap-2 pt-2 sm:grid-cols-2">
            <Button variant="secondary" icon={Languages} onClick={switchLanguage}>
              {i18n.language === "ar" ? "English" : "العربية"}
            </Button>
            <Button variant="secondary" icon={dark ? Sun : Moon} onClick={onToggleDark}>
              {dark ? "Light" : "Dark"}
            </Button>
            {accountActions}
          </div>
        </div>
      ) : null}
    </header>
  );
}
