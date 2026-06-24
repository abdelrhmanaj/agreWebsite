import { BadgeDollarSign, Mail, Phone, Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Button from "./Button.jsx";
import { api } from "../lib/api.js";

const inputClass =
  "focus-ring w-full rounded-xl border border-black/10 bg-gray-50/90 px-4 py-3 text-sm font-normal transition hover:border-primary/30 focus:border-primary focus:bg-white dark:border-white/10 dark:bg-[#141414] dark:text-white dark:focus:bg-[#1a1a1a]";

export default function QuoteRequestModal({ open, product, user, onClose, onSuccess }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const navigate = useNavigate();
  const [form, setForm] = useState({ quantity: "", message: "", phone: "" });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      quantity: "1",
      message: "",
      phone: user?.phone || ""
    });
    setStatus("");
    setDone(false);
  }, [open, user?.phone, product?._id]);

  if (!open || !product) return null;

  const productName = product.name;
  const productCategory = product.category;
  const productPrice = product.price;

  const submit = async (event) => {
    event.preventDefault();

    if (!localStorage.getItem("technoplant_token")) {
      navigate("/auth", { state: { from: "/products" } });
      return;
    }

    setLoading(true);
    setStatus("");

    try {
      await api.post("/quotes", {
        productId: product._id,
        productName,
        productCategory,
        quantity: form.quantity.trim() || "1",
        message: form.message,
        phone: form.phone
      });
      setDone(true);
      setStatus(t("quotes.sent", { defaultValue: isAr ? "تم إرسال طلب السعر للأدمن." : "Quote request sent to the admin." }));
      onSuccess?.();
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/auth", { state: { from: "/products" } });
        return;
      }
      setStatus(error.response?.data?.message || t("common.failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />

      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-black/10 bg-white shadow-soft dark:border-white/10 dark:bg-[#1E1E1E]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-black/5 bg-gradient-to-br from-primary/12 to-transparent px-6 py-5 dark:border-white/10 dark:from-primary/20">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-primary dark:text-secondary">
              {t("quotes.title", { defaultValue: isAr ? "طلب عرض سعر" : "Price quote request" })}
            </p>
            <h2 className="mt-1 text-xl font-extrabold">{productName}</h2>
            {productPrice ? (
              <p className="mt-1 flex items-center gap-1 text-sm font-bold text-gray-500 dark:text-gray-400">
                <BadgeDollarSign className="h-4 w-4" /> {productPrice}
              </p>
            ) : null}
          </div>
          <button type="button" className="focus-ring rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-6">
          <p className="text-sm leading-7 text-gray-600 dark:text-gray-300">
            {t("quotes.help", { defaultValue: isAr ? "هذا الطلب يُرسل للأدمن منفصلًا عن رسائل التواصل العامة." : "This request is sent to the admin separately from general contact messages." })}
          </p>

          <div className="rounded-xl border border-primary/15 bg-primary/5 p-4 dark:border-secondary/20 dark:bg-secondary/10">
            <p className="text-xs font-bold uppercase text-primary dark:text-secondary">{t("quotes.productLabel", { defaultValue: isAr ? "المنتج" : "Product" })}</p>
            <p className="mt-1 font-extrabold">{productName}</p>
            {productCategory ? <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{productCategory}</p> : null}
          </div>

          {user ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-bold">
                {t("form.name")}
                <input readOnly value={user.name || ""} className={`${inputClass} mt-2 border-primary/20 bg-primary/5 dark:bg-primary/10`} />
              </label>
              <label className="block text-sm font-bold">
                {t("form.phone")}
                <div className="relative mt-2">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 rtl:left-auto rtl:right-3" />
                  <input
                    required
                    type="tel"
                    className={`${inputClass} pl-10 rtl:pl-4 rtl:pr-10`}
                    value={form.phone}
                    onChange={(event) => setForm((value) => ({ ...value, phone: event.target.value }))}
                    readOnly={Boolean(user.phone)}
                  />
                </div>
              </label>
              {user.email ? (
                <label className="block text-sm font-bold sm:col-span-2">
                  {t("form.email")}
                  <div className="relative mt-2">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 rtl:left-auto rtl:right-3" />
                    <input readOnly type="email" value={user.email} className={`${inputClass} pl-10 rtl:pl-4 rtl:pr-10 border-primary/20 bg-primary/5 dark:bg-primary/10`} />
                  </div>
                </label>
              ) : null}
            </div>
          ) : null}

          <label className="block text-sm font-bold">
            {t("quotes.quantity", { defaultValue: isAr ? "الكمية" : "Quantity" })}
            <input
              type="number"
              min="1"
              step="1"
              className={`${inputClass} mt-2`}
              value={form.quantity}
              onChange={(event) => setForm((value) => ({ ...value, quantity: event.target.value }))}
              placeholder="1"
            />
            <span className="mt-1 block text-xs font-normal text-gray-500 dark:text-gray-400">
              {t("quotes.quantityHint", { defaultValue: isAr ? "اتركها 1 إذا لم تحدد كمية." : "Leave as 1 if you do not need a specific quantity." })}
            </span>
          </label>

          <label className="block text-sm font-bold">
            {t("quotes.notes", { defaultValue: isAr ? "تفاصيل الطلب" : "Request details" })}
            <textarea
              required
              rows="4"
              className={`${inputClass} mt-2 min-h-[110px] resize-y leading-7`}
              value={form.message}
              onChange={(event) => setForm((value) => ({ ...value, message: event.target.value }))}
              placeholder={t("quotes.notesPlaceholder", { defaultValue: isAr ? "اكتب احتياجك، موقع التسليم، أو أي تفاصيل..." : "Delivery location, specs, or any details..." })}
            />
          </label>

          <Button type="submit" className="w-full py-3" icon={Send} disabled={loading || done}>
            {loading ? t("common.sending") : t("common.requestQuote")}
          </Button>

          {status ? (
            <p className={`rounded-xl px-4 py-3 text-sm font-bold ${done ? "bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300" : "bg-primary/10 text-primary dark:text-secondary"}`}>
              {status}
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}
