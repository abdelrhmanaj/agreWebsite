import { CheckCircle2, Mail, MapPin, MessageSquareText, Phone, Send, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import Section from "../components/Section.jsx";
import { api } from "../lib/api.js";
import { buildWhatsAppUrl, contactEmail, contactPhone } from "../lib/contact.js";

const initialForm = { name: "", email: "", phone: "", message: "" };

const inputClass =
  "focus-ring w-full rounded-xl border border-black/10 bg-gray-50/90 px-4 py-3 text-sm font-normal text-ink transition placeholder:text-gray-400 hover:border-primary/30 focus:border-primary focus:bg-white dark:border-white/10 dark:bg-[#141414] dark:text-white dark:focus:bg-[#1a1a1a]";

const iconInputClass =
  "focus-ring w-full rounded-xl border border-black/10 bg-gray-50/90 py-3 pl-11 pr-4 text-sm font-normal text-ink transition placeholder:text-gray-400 hover:border-primary/30 focus:border-primary focus:bg-white dark:border-white/10 dark:bg-[#141414] dark:text-white dark:focus:bg-[#1a1a1a] rtl:pl-4 rtl:pr-11";

function FormSection({ step, icon: Icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-black/5 bg-gray-50/60 p-5 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary dark:bg-secondary/20 dark:text-secondary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-primary dark:text-secondary">{step}</p>
          <h3 className="mt-0.5 text-base font-extrabold">{title}</h3>
          {description ? <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">{description}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function FieldLabel({ children, hint }) {
  return (
    <span className="mb-2 block">
      <span className="text-sm font-bold text-gray-800 dark:text-gray-100">{children}</span>
      {hint ? <span className="mt-0.5 block text-xs font-normal text-gray-500 dark:text-gray-400">{hint}</span> : null}
    </span>
  );
}

function IconField({ label, icon: Icon, hint, children }) {
  return (
    <label className="block">
      <FieldLabel hint={hint}>{label}</FieldLabel>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 rtl:left-auto rtl:right-3.5" />
        {children}
      </div>
    </label>
  );
}

export default function Contact({ user }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm((value) => ({
      ...value,
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || ""
    }));
  }, [user]);

  const update = (field) => (event) => setForm((value) => ({ ...value, [field]: event.target.value }));

  const readonlyField = (field) => Boolean(user?.[field]);

  const submit = async (event) => {
    event.preventDefault();
    if (!localStorage.getItem("technoplant_token")) {
      navigate("/auth", { state: { from: "/contact" } });
      return;
    }

    setLoading(true);
    setStatus("");
    setSaved(false);

    try {
      await api.post("/contact", form);
      setSaved(true);
      setStatus(isAr ? "تم إرسال رسالتك للأدمن بنجاح." : "Your message was sent to the admin successfully.");
      setForm((value) => ({ ...initialForm, name: value.name, email: value.email, phone: value.phone }));
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/auth", { state: { from: "/contact" } });
        return;
      }
      setStatus(error.response?.data?.message || t("common.failed"));
    } finally {
      setLoading(false);
    }
  };

  const contactCards = [
    {
      icon: Phone,
      label: t("contact.phoneLabel"),
      value: `+${contactPhone}`,
      href: `tel:+${contactPhone}`,
      accent: "bg-primary/10 text-primary dark:bg-secondary/20 dark:text-secondary"
    },
    {
      icon: Mail,
      label: t("contact.emailLabel"),
      value: contactEmail,
      href: `mailto:${contactEmail}`,
      accent: "bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
    },
    {
      icon: MapPin,
      label: t("contact.officeLabel"),
      value: t("contact.office"),
      href: "https://www.google.com/maps?q=Cairo,Egypt",
      accent: "bg-orange-500/10 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300"
    }
  ];

  return (
    <Section eyebrow={t("sections.contact")} title={t("pages.contactTitle")}>
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-soft dark:border-white/10 dark:bg-[#1E1E1E]">
          <div className="border-b border-black/5 bg-gradient-to-br from-primary/12 via-primary/5 to-transparent px-6 py-6 dark:border-white/10 dark:from-primary/25 dark:via-primary/10">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25">
                <MessageSquareText className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  {t("contact.formTitle", { defaultValue: isAr ? "أرسل رسالتك" : "Send your message" })}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-7 text-gray-600 dark:text-gray-300">
                  {t("contact.formSubtitle", { defaultValue: isAr ? "اكتب رسالتك وسيتم إرسالها للأدمن مباشرة من الموقع." : "Write your message and it will be sent to the admin directly from the site." })}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5 p-6">
            <FormSection
              step={t("contact.stepDetails", { defaultValue: isAr ? "الخطوة 1" : "Step 1" })}
              icon={User}
              title={t("contact.sectionDetails", { defaultValue: isAr ? "بياناتك" : "Your details" })}
              description={t("contact.sectionDetailsHint", { defaultValue: isAr ? "سنستخدمها للرد عليك." : "We will use these details to reply to you." })}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <IconField label={t("form.name")} icon={User}>
                  <input
                    required
                    type="text"
                    className={`${iconInputClass} ${readonlyField("name") ? "border-primary/20 bg-primary/5 dark:bg-primary/10" : ""}`}
                    value={form.name}
                    onChange={update("name")}
                    readOnly={readonlyField("name")}
                  />
                </IconField>

                <IconField label={t("form.phone")} icon={Phone}>
                  <input
                    required
                    type="tel"
                    className={`${iconInputClass} ${readonlyField("phone") ? "border-primary/20 bg-primary/5 dark:bg-primary/10" : ""}`}
                    value={form.phone}
                    onChange={update("phone")}
                    readOnly={readonlyField("phone")}
                  />
                </IconField>

                <div className="sm:col-span-2">
                  <IconField label={t("form.email")} icon={Mail} hint={isAr ? "اختياري" : "Optional"}>
                    <input
                      type="email"
                      className={`${iconInputClass} ${readonlyField("email") ? "border-primary/20 bg-primary/5 dark:bg-primary/10" : ""}`}
                      value={form.email}
                      onChange={update("email")}
                      readOnly={readonlyField("email")}
                    />
                  </IconField>
                </div>
              </div>
            </FormSection>

            <FormSection
              step={t("contact.stepMessage", { defaultValue: isAr ? "الخطوة 2" : "Step 2" })}
              icon={MessageSquareText}
              title={t("contact.sectionMessage", { defaultValue: isAr ? "رسالتك" : "Your message" })}
              description={t("contact.sectionMessageHint", { defaultValue: isAr ? "اشرح استفسارك أو طلبك بوضوح." : "Explain your inquiry or request clearly." })}
            >
              <label className="block">
                <FieldLabel>{t("form.message")}</FieldLabel>
                <textarea
                  required
                  rows="6"
                  className={`${inputClass} min-h-[160px] resize-y leading-7`}
                  value={form.message}
                  onChange={update("message")}
                  placeholder={t("contact.messagePlaceholder", { defaultValue: isAr ? "اكتب رسالتك هنا..." : "Write your message here..." })}
                />
              </label>
            </FormSection>

            <div className="rounded-2xl border border-black/5 bg-gradient-to-br from-gray-50 to-white p-5 dark:border-white/10 dark:from-white/[0.04] dark:to-transparent">
              <Button type="submit" className="w-full py-3.5 text-base" icon={Send} disabled={loading}>
                {loading ? t("common.sending") : t("common.submit")}
              </Button>

              {status ? (
                <p className="mt-4 rounded-xl bg-primary/10 px-4 py-3 text-sm font-bold text-primary dark:bg-secondary/15 dark:text-secondary">
                  {status}
                </p>
              ) : null}

              {saved ? (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-800 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-300">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{isAr ? "الرسالة محفوظة الآن ويمكن للأدمن مراجعتها من لوحة التحكم." : "The message is saved and available to the admin in the dashboard."}</span>
                </div>
              ) : null}
            </div>
          </form>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-black/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-[#1E1E1E]">
            <h2 className="text-xl font-extrabold">{t("contact.infoTitle", { defaultValue: isAr ? "معلومات التواصل" : "Contact information" })}</h2>
            <p className="mt-2 text-sm leading-7 text-gray-600 dark:text-gray-300">
              {t("contact.infoText", { defaultValue: isAr ? "يمكنك أيضًا التواصل مباشرة عبر الهاتف أو واتساب." : "You can also reach us directly by phone or WhatsApp." })}
            </p>

            <div className="mt-5 space-y-3">
              {contactCards.map(({ icon: Icon, label, value, href, accent }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                  className="focus-ring group flex items-start gap-4 rounded-xl border border-black/5 bg-white p-4 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md dark:border-white/10 dark:bg-white/10 dark:hover:border-secondary/40"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</span>
                    <span className="mt-1 block break-words text-base font-extrabold text-ink group-hover:text-primary dark:text-white dark:group-hover:text-secondary">
                      {value}
                    </span>
                  </span>
                </a>
              ))}
            </div>

            <a
              href={buildWhatsAppUrl(isAr ? "مرحبًا، أود التواصل مع تكنوبلانت." : "Hello, I would like to contact TechnoPlant.")}
              target="_blank"
              rel="noreferrer"
              className="focus-ring mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-extrabold text-white shadow-md shadow-[#25D366]/25 transition hover:bg-[#20bd5a]"
            >
              {t("common.whatsapp")}
            </a>
          </div>

          <div className="overflow-hidden rounded-2xl border border-black/5 shadow-sm dark:border-white/10">
            <div className="border-b border-black/5 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1E1E1E]">
              <p className="text-sm font-extrabold">{t("contact.mapTitle", { defaultValue: isAr ? "موقعنا" : "Our location" })}</p>
            </div>
            <div className="h-64 bg-gray-100 dark:bg-white/10" aria-label="Google Maps">
              <iframe
                title="TechnoPlant map"
                className="h-full w-full"
                loading="lazy"
                src="https://www.google.com/maps?q=Cairo,Egypt&output=embed"
              />
            </div>
          </div>
        </aside>
      </div>
    </Section>
  );
}
