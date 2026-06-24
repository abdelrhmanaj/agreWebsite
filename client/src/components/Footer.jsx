import { Mail, MapPin, Phone, Sprout } from "lucide-react";
import { useTranslation } from "react-i18next";
import { contactEmail, contactPhone } from "../lib/contact.js";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-black/5 bg-gray-50 dark:border-white/10 dark:bg-[#1E1E1E]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 text-primary dark:text-secondary">
            <Sprout className="h-6 w-6" />
            <span className="text-lg font-extrabold">{t("common.brand")}</span>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-300">{t("home.about")}</p>
        </div>
        <div>
          <h2 className="text-sm font-bold">{t("nav.services")}</h2>
          <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <p>{t("nav.consultations")}</p>
            <p>{t("nav.products")}</p>
            <p>{t("nav.engineers")}</p>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold">{t("nav.contact")}</h2>
          <div className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> +{contactPhone}</p>
            <p className="flex items-center gap-2 break-all"><Mail className="h-4 w-4" /> {contactEmail}</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {t("contact.office")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
