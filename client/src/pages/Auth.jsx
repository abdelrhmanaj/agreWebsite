import { LockKeyhole, UserPlus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import Section from "../components/Section.jsx";
import { api } from "../lib/api.js";
import { getPostLoginPath } from "../lib/auth.js";

const initialForm = { name: "", email: "", phone: "", location: "", password: "", role: "farmer" };

export default function Auth({ onAuth }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(initialForm);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : { ...form, locale: i18n.language === "ar" ? "ar" : "en" };
      const { data } = await api.post(`/auth/${mode}`, payload);
      localStorage.setItem("technoplant_token", data.token);
      localStorage.setItem("technoplant_user", JSON.stringify(data.user));
      onAuth(data.user);
      setMessage(t("auth.welcome", { name: data.user.name }));
      const destination = getPostLoginPath(data.user.role, location.state?.from);
      navigate(destination, { replace: true });
    } catch (error) {
      setMessage(error.response?.data?.message || t("auth.error"));
    } finally {
      setLoading(false);
    }
  };

  const update = (field) => (event) => setForm((value) => ({ ...value, [field]: event.target.value }));

  return (
    <Section eyebrow={t("sections.access")} title={t("auth.title")}>
      <div className="mx-auto max-w-xl rounded-lg border border-black/5 p-6 shadow-sm dark:border-white/10">
        <div className="mb-5 grid grid-cols-2 rounded-lg bg-gray-100 p-1 dark:bg-white/10">
          {[
            ["login", t("form.login")],
            ["register", t("form.register")]
          ].map(([item, label]) => (
            <button
              key={item}
              type="button"
              className={`focus-ring rounded-lg px-4 py-2 text-sm font-extrabold ${mode === item ? "bg-white text-primary shadow-sm dark:bg-[#1E1E1E] dark:text-secondary" : ""}`}
              onClick={() => setMode(item)}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "register" ? (
            <>
              {[
                ["name", t("form.name"), "text"],
                ["phone", t("form.phone"), "tel"],
                ["location", t("form.location"), "text"]
              ].map(([field, label, type]) => (
                <label key={field} className="block text-sm font-bold">
                  {label}
                  <input
                    required
                    type={type}
                    className="focus-ring mt-2 w-full rounded-lg border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1E1E1E]"
                    value={form[field]}
                    onChange={update(field)}
                  />
                </label>
              ))}
            </>
          ) : null}

          <label className="block text-sm font-bold">
            {t("form.email")}
            <input
              required
              type="email"
              className="focus-ring mt-2 w-full rounded-lg border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1E1E1E]"
              value={form.email}
              onChange={update("email")}
            />
          </label>

          <label className="block text-sm font-bold">
            {t("form.password")}
            <input
              required
              minLength="8"
              type="password"
              className="focus-ring mt-2 w-full rounded-lg border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1E1E1E]"
              value={form.password}
              onChange={update("password")}
            />
          </label>

          {mode === "register" ? (
            <label className="block text-sm font-bold">
              {t("form.role")}
              <select
                className="focus-ring mt-2 w-full rounded-lg border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1E1E1E]"
                value={form.role}
                onChange={update("role")}
              >
                <option value="farmer">{t("form.farmer")}</option>
                <option value="freelancer">{t("form.freelancer")}</option>
              </select>
            </label>
          ) : null}

          <Button className="w-full" icon={mode === "login" ? LockKeyhole : UserPlus} disabled={loading}>
            {loading ? t("common.sending") : mode === "login" ? t("common.signIn") : t("form.createAccount")}
          </Button>
        </form>

        {message ? <p className="mt-4 rounded-lg bg-primary/10 p-3 text-sm font-bold text-primary dark:text-secondary">{message}</p> : null}
      </div>
    </Section>
  );
}
