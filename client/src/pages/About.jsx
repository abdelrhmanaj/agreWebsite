import { Award, Eye, Leaf, Target } from "lucide-react";
import { useTranslation } from "react-i18next";
import Section from "../components/Section.jsx";

export default function About() {
  const { t } = useTranslation();
  const cards = t("about.cards", { returnObjects: true });
  const reasons = t("about.reasons", { returnObjects: true });
  return (
    <Section eyebrow={t("sections.about")} title={t("pages.aboutTitle")}>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xl leading-9 text-gray-600 dark:text-gray-300">{t("pages.aboutText")}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {cards.map(([label, text], index) => {
              const Icon = [Target, Eye, Leaf][index];
              return (
              <div key={label} className="rounded-lg bg-gray-50 p-5 dark:bg-[#1E1E1E]">
                <Icon className="h-7 w-7 text-primary dark:text-secondary" />
                <h3 className="mt-4 font-extrabold">{label}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{text}</p>
              </div>
            );})}
          </div>
        </div>
        <div className="rounded-lg bg-primary p-8 text-white">
          <Award className="h-10 w-10" />
          <h3 className="mt-6 text-2xl font-extrabold">{t("about.why")}</h3>
          <ul className="mt-5 space-y-3 text-sm leading-6 text-white/90">
            {reasons.map((reason) => <li key={reason}>{reason}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  );
}
