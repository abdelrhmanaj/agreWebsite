import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "./Button.jsx";
import Card from "./Card.jsx";

export default function EngineerCard({ engineer }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const name = isAr ? engineer.nameAr : engineer.name;
  const specialization = isAr ? engineer.specializationAr : engineer.specialization;
  return (
    <Card className="overflow-hidden p-0">
      <img src={engineer.image} alt={name} className="h-56 w-full object-cover" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold">{name}</h3>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{specialization}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${engineer.status === "available" ? "bg-accent/20 text-primary" : "bg-amber-100 text-amber-700"}`}>
            {engineer.status === "available" ? t("common.available") : t("common.busy")}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
          <span>{engineer.experience} {t("common.years")}</span>
          <span className="flex items-center gap-1 font-bold text-amber-500">
            <Star className="h-4 w-4 fill-current" /> {engineer.rating}
          </span>
        </div>
        <Button to="/consultations" className="mt-5 w-full">{t("common.requestConsultation")}</Button>
      </div>
    </Card>
  );
}
