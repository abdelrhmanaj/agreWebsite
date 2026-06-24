import Section from "../components/Section.jsx";
import { stories } from "../data/content.js";
import { useTranslation } from "react-i18next";

export default function Stories() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  return (
    <Section eyebrow={t("sections.results")} title={t("pages.storiesTitle")}>
      <div className="grid gap-6">
        {stories.map((story) => (
          <article key={story.farm} className="grid gap-5 rounded-lg bg-gray-50 p-6 dark:bg-[#1E1E1E] md:grid-cols-[220px_1fr]">
            <div className="rounded-lg bg-primary p-6 text-white">
              <p className="text-sm font-bold uppercase tracking-[0.18em]">{t("data.beforeAfter")}</p>
              <p className="mt-4 text-3xl font-extrabold">{isAr ? story.resultAr : story.result}</p>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold">{isAr ? story.farmAr : story.farm}</h2>
              <p className="mt-3 leading-7 text-gray-600 dark:text-gray-300">{isAr ? story.detailAr : story.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
