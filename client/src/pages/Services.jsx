import { Box, Cpu, Droplets, Factory, Leaf, PenTool } from "lucide-react";
import { useEffect, useState } from "react";
import Section from "../components/Section.jsx";
import { services as fallbackServices } from "../data/content.js";
import { api } from "../lib/api.js";
import { useTranslation } from "react-i18next";

const icons = [Leaf, Droplets, Cpu, Box, Factory, PenTool];

export default function Services() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get("/services")
      .then(({ data }) => setItems(data))
      .catch(() => setItems(fallbackServices.map((service) => ({ name: service.en, description: t("data.serviceDescription") }))));
  }, [t]);

  return (
    <Section eyebrow={t("sections.services")} title={t("pages.servicesTitle")}>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((service, index) => {
          const Icon = icons[index % icons.length];
          const title = isAr && service.nameAr ? service.nameAr : service.name;
          const description = service.description || t("data.serviceDescription");
          return (
            <div key={service._id || title} className="rounded-2xl border border-black/5 p-6 shadow-sm dark:border-white/10">
              <Icon className="h-8 w-8 text-primary dark:text-secondary" />
              <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">{description}</p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
