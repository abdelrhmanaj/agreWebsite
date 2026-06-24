import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ProductCard from "../components/ProductCard.jsx";
import Section from "../components/Section.jsx";
import { api } from "../lib/api.js";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=85";

function normalizeProduct(product) {
  return {
    ...product,
    image: product.images?.[0]?.url || FALLBACK_IMAGE,
    specs: product.specifications || []
  };
}

export default function Products({ user }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [items, setItems] = useState([]);
  const [active, setActive] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/products")
      .then(({ data }) => setItems(data.map(normalizeProduct)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => [...new Set(items.map((product) => (isAr ? product.categoryAr || product.category : product.category)).filter(Boolean))],
    [items, isAr]
  );

  const filtered =
    active === "all"
      ? items
      : items.filter((product) => {
          const label = isAr ? product.categoryAr || product.category : product.category;
          return label === active;
        });

  return (
    <Section eyebrow={t("sections.catalog")} title={t("pages.productsTitle")}>
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          className={`focus-ring rounded-lg border px-4 py-2 text-sm font-bold dark:border-white/10 ${active === "all" ? "border-primary bg-primary text-white" : "border-black/10"}`}
          onClick={() => setActive("all")}
        >
          {isAr ? "الكل" : "All"}
        </button>
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={`focus-ring rounded-lg border px-4 py-2 text-sm font-bold dark:border-white/10 ${active === item ? "border-primary bg-primary text-white" : "border-black/10"}`}
            onClick={() => setActive(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">{t("dashboard.loading", { defaultValue: isAr ? "جاري التحميل..." : "Loading..." })}</p>
      ) : filtered.length ? (
        <div className="grid gap-6 md:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product._id} product={product} user={user} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg bg-gray-50 p-6 text-sm text-gray-500 dark:bg-[#1E1E1E]">
          {isAr ? "لا توجد منتجات حالياً." : "No products available yet."}
        </p>
      )}
    </Section>
  );
}
