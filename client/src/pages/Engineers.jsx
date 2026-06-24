import EngineerCard from "../components/EngineerCard.jsx";
import Section from "../components/Section.jsx";
import { engineers } from "../data/content.js";
import { useTranslation } from "react-i18next";

export default function Engineers() {
  const { t } = useTranslation();
  const specializations = t("data.specializations", { returnObjects: true });
  return (
    <Section eyebrow={t("sections.experts")} title={t("pages.engineersTitle")}>
      <div className="mb-8 flex flex-wrap gap-2">
        {specializations.map((item) => <span key={item} className="rounded-lg bg-primary/10 px-4 py-2 text-sm font-bold text-primary dark:text-secondary">{item}</span>)}
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {engineers.map((engineer) => <EngineerCard key={engineer.name} engineer={engineer} />)}
      </div>
    </Section>
  );
}
