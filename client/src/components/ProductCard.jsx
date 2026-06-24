import { BadgeDollarSign } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "./Button.jsx";
import Card from "./Card.jsx";
import QuoteRequestModal from "./QuoteRequestModal.jsx";

export default function ProductCard({ product, user }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [open, setOpen] = useState(false);

  const name = isAr && product.nameAr ? product.nameAr : product.name;
  const category = isAr && product.categoryAr ? product.categoryAr : product.category;
  const description = isAr && product.descriptionAr ? product.descriptionAr : product.description;
  const specs = isAr && product.specsAr ? product.specsAr : product.specs || product.specifications || [];
  const image = product.image || product.images?.[0]?.url;

  return (
    <>
      <Card className="overflow-hidden p-0">
        <img src={image} alt={name} className="h-56 w-full object-cover" />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary dark:text-secondary">{category}</p>
              <h3 className="mt-2 text-xl font-extrabold">{name}</h3>
            </div>
            {product.price ? (
              <span className="flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-2 text-sm font-extrabold text-primary dark:text-secondary">
                <BadgeDollarSign className="h-4 w-4" /> {product.price}
              </span>
            ) : null}
          </div>
          <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">{description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {specs.map((spec) => (
              <span key={spec} className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-bold text-gray-700 dark:bg-white/10 dark:text-gray-200">{spec}</span>
            ))}
          </div>
          <Button type="button" variant="secondary" className="mt-5 w-full" onClick={() => setOpen(true)}>
            {t("common.requestQuote")}
          </Button>
        </div>
      </Card>

      <QuoteRequestModal open={open} product={{ ...product, name, category }} user={user} onClose={() => setOpen(false)} />
    </>
  );
}
