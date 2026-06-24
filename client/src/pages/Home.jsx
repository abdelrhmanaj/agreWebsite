import { motion } from "framer-motion";
import { ArrowRight, BarChart3, CheckCircle2, Factory, MessageSquareText, ShieldCheck, Tractor } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../components/Button.jsx";
import EngineerCard from "../components/EngineerCard.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Section from "../components/Section.jsx";
import { engineers, heroImage, products, services, stories } from "../data/content.js";

export default function Home() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const workflow = t("home.workflow", { returnObjects: true });
  return (
    <>
      <section className="relative min-h-[calc(100vh-72px)] overflow-hidden">
        <img src={heroImage} alt="Modern agricultural field" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/10 rtl:bg-gradient-to-l" />
        <div className="relative mx-auto flex min-h-[calc(100vh-72px)] max-w-7xl items-center px-4 py-16 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-3xl text-white">
            <p className="mb-4 inline-flex rounded-lg bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">{t("hero.badge")}</p>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">{t("hero.title")}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/88">{t("hero.subtitle")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to="/consultations" icon={MessageSquareText}>{t("hero.consultation")}</Button>
              <Button to="/products" variant="secondary" icon={Tractor}>{t("hero.products")}</Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Section eyebrow={t("sections.about")} title={t("home.aboutTitle")}>
        <div className="grid gap-6 lg:grid-cols-3">
          {[t("home.about"), t("home.how"), t("home.rollout")].map((item, index) => (
            <div key={item} className="rounded-lg bg-gray-50 p-6 dark:bg-[#1E1E1E]">
              <CheckCircle2 className="h-7 w-7 text-primary dark:text-secondary" />
              <p className="mt-4 text-lg font-semibold leading-8">{item}</p>
              <p className="mt-4 text-4xl font-extrabold text-primary/20 dark:text-secondary/20">0{index + 1}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={t("sections.workflow")} title={t("home.workflowTitle")} className="bg-gray-50 dark:bg-[#171717]">
        <div className="grid gap-4 md:grid-cols-4">
          {workflow.map(([title, text], index) => (
            <div key={title} className="rounded-lg border border-black/5 bg-white p-6 dark:border-white/10 dark:bg-[#1E1E1E]">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">{index + 1}</span>
              <h3 className="mt-5 text-lg font-extrabold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={t("sections.experts")} title={t("home.engineers")}>
        <div className="grid gap-6 md:grid-cols-3">
          {engineers.map((engineer) => <EngineerCard key={engineer.name} engineer={engineer} />)}
        </div>
      </Section>

      <Section eyebrow={t("sections.products")} title={t("home.products")} className="bg-gray-50 dark:bg-[#171717]">
        <div className="grid gap-6 md:grid-cols-3">
          {products.map((product) => <ProductCard key={product.name} product={product} />)}
        </div>
      </Section>

      <Section eyebrow={t("sections.services")} title={t("home.services")}>
        <div className="grid gap-4 md:grid-cols-3">
          {services.map((service) => (
            <div key={service.en} className="flex items-center gap-4 rounded-lg border border-black/5 p-5 dark:border-white/10">
              <Factory className="h-6 w-6 text-primary dark:text-secondary" />
              <span className="font-bold">{isAr ? service.ar : service.en}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={t("sections.impact")} title={t("home.stories")} className="bg-gray-50 dark:bg-[#171717]">
        <div className="grid gap-6 md:grid-cols-3">
          {stories.map((story) => (
            <div key={story.farm} className="rounded-lg bg-white p-6 shadow-sm dark:bg-[#1E1E1E]">
              <BarChart3 className="h-7 w-7 text-primary dark:text-secondary" />
              <h3 className="mt-4 text-lg font-extrabold">{isAr ? story.farmAr : story.farm}</h3>
              <p className="mt-2 text-2xl font-extrabold text-primary dark:text-secondary">{isAr ? story.resultAr : story.result}</p>
              <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">{isAr ? story.detailAr : story.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={t("sections.partners")} title={t("home.partners")}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {["AgriLab", "FieldOps", "GreenHub", "IrrigaTech"].map((partner) => (
            <div key={partner} className="rounded-lg bg-gray-100 px-4 py-6 text-center font-extrabold text-gray-500 dark:bg-white/10 dark:text-gray-300">{partner}</div>
          ))}
        </div>
        <div className="mt-10">
          <Button to="/contact" icon={ArrowRight}>{t("common.getStarted")}</Button>
        </div>
      </Section>
    </>
  );
}
