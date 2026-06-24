import { Bell, BadgeDollarSign, FileText, LineChart, MessageSquare, Package, Search, ShieldAlert, UserCheck, Wrench, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import AdminCatalogPanel from "../components/AdminCatalogPanel.jsx";
import Button from "../components/Button.jsx";
import Section from "../components/Section.jsx";
import { api } from "../lib/api.js";

const emptyFilters = { search: "", status: "", from: "", to: "" };

const CONSULTATION_STATUSES = ["Pending", "Assigned", "In Progress", "Solved"];
const MESSAGE_STATUSES = ["new", "contacted", "closed"];
const QUOTE_STATUSES = ["new", "contacted", "closed"];

function formatDate(value, isAr) {
  if (!value) return "";
  return new Date(value).toLocaleString(isAr ? "ar-EG" : "en", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function FilterBar({ filters, onChange, onApply, onReset, statusOptions, isAr, t }) {
  const update = (field) => (event) => onChange({ ...filters, [field]: event.target.value });

  return (
    <div className="rounded-lg border border-black/5 p-4 dark:border-white/10">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto_auto]">
        <label className="text-sm font-bold">
          {t("dashboard.search", { defaultValue: isAr ? "بحث" : "Search" })}
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 rtl:left-auto rtl:right-3" />
            <input
              type="search"
              className="focus-ring w-full rounded-lg border border-black/10 bg-white py-2.5 pl-9 pr-3 text-sm font-normal dark:border-white/10 dark:bg-[#1E1E1E] rtl:pl-3 rtl:pr-9"
              placeholder={t("dashboard.searchPlaceholder", { defaultValue: isAr ? "اسم، هاتف، بريد، محتوى..." : "Name, phone, email, content..." })}
              value={filters.search}
              onChange={update("search")}
            />
          </div>
        </label>

        <label className="text-sm font-bold">
          {t("common.status")}
          <select
            className="focus-ring mt-2 w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-sm font-normal dark:border-white/10 dark:bg-[#1E1E1E]"
            value={filters.status}
            onChange={update("status")}
          >
            <option value="">{t("dashboard.allStatuses", { defaultValue: isAr ? "كل الحالات" : "All statuses" })}</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>

        <label className="text-sm font-bold">
          {t("dashboard.fromDate", { defaultValue: isAr ? "من تاريخ" : "From" })}
          <input
            type="date"
            className="focus-ring mt-2 w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-sm font-normal dark:border-white/10 dark:bg-[#1E1E1E]"
            value={filters.from}
            onChange={update("from")}
          />
        </label>

        <label className="text-sm font-bold">
          {t("dashboard.toDate", { defaultValue: isAr ? "إلى تاريخ" : "To" })}
          <input
            type="date"
            className="focus-ring mt-2 w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-sm font-normal dark:border-white/10 dark:bg-[#1E1E1E]"
            value={filters.to}
            onChange={update("to")}
          />
        </label>

        <Button type="button" className="mt-6 h-11 self-end px-5" onClick={onApply}>
          {t("dashboard.applyFilters", { defaultValue: isAr ? "تطبيق" : "Apply" })}
        </Button>

        <button
          type="button"
          className="mt-6 flex h-11 items-center justify-center gap-2 self-end rounded-lg border border-black/10 px-4 text-sm font-bold text-gray-600 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
          onClick={onReset}
        >
          <X className="h-4 w-4" />
          {t("dashboard.resetFilters", { defaultValue: isAr ? "مسح" : "Reset" })}
        </button>
      </div>
    </div>
  );
}

export default function Dashboard({ user }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [analytics, setAnalytics] = useState(null);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("consultations");
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [consultations, setConsultations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;

    api.get("/admin/analytics")
      .then(({ data }) => setAnalytics(data))
      .catch((error) => setMessage(error.response?.data?.message || t("common.failed")));
  }, [t, user?.role]);

  const loadList = useCallback(async () => {
    if (user?.role !== "admin") return;

    setListLoading(true);
    setMessage("");

    const params = new URLSearchParams();
    if (appliedFilters.search.trim()) params.set("search", appliedFilters.search.trim());
    if (appliedFilters.status) params.set("status", appliedFilters.status);
    if (appliedFilters.from) params.set("from", appliedFilters.from);
    if (appliedFilters.to) params.set("to", appliedFilters.to);

    const endpoint =
      tab === "consultations" ? "/admin/consultations" : tab === "messages" ? "/admin/messages" : "/admin/quotes";
    const query = params.toString();

    try {
      const { data } = await api.get(query ? `${endpoint}?${query}` : endpoint);
      if (tab === "consultations") setConsultations(data);
      else if (tab === "messages") setMessages(data);
      else setQuotes(data);
    } catch (error) {
      setMessage(error.response?.data?.message || t("common.failed"));
    } finally {
      setListLoading(false);
    }
  }, [appliedFilters, tab, t, user?.role]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const updateConsultationStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/admin/consultations/${id}/status`, { status });
      setConsultations((items) => items.map((item) => (item._id === id ? data : item)));
    } catch (error) {
      setMessage(error.response?.data?.message || t("common.failed"));
    }
  };

  const handleApproveRequest = async (requestId) => {
    try {
      const { data } = await api.patch(`/admin/assignment-requests/${requestId}/approve`);
      setConsultations((items) =>
        items.map((item) =>
          item._id === data.consultation._id
            ? { ...item, ...data.consultation, assignmentRequests: [] }
            : item
        )
      );
      setSuccess(isAr ? "تمت الموافقة وتعيين الفريلانس بنجاح" : "Request approved and freelancer assigned.");
      setTimeout(() => setSuccess(""), 4000);
    } catch (error) {
      setMessage(error.response?.data?.message || t("common.failed"));
      setTimeout(() => setMessage(""), 4000);
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await api.patch(`/admin/assignment-requests/${requestId}/reject`);
      setConsultations((items) =>
        items.map((item) => {
          if (item.assignmentRequests) {
            return {
              ...item,
              assignmentRequests: item.assignmentRequests.filter((r) => r._id !== requestId)
            };
          }
          return item;
        })
      );
      setSuccess(isAr ? "تم رفض الطلب بنجاح" : "Request rejected successfully.");
      setTimeout(() => setSuccess(""), 4000);
    } catch (error) {
      setMessage(error.response?.data?.message || t("common.failed"));
      setTimeout(() => setMessage(""), 4000);
    }
  };

  const updateMessageStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/admin/messages/${id}/status`, { status });
      setMessages((items) => items.map((item) => (item._id === id ? data : item)));
    } catch (error) {
      setMessage(error.response?.data?.message || t("common.failed"));
    }
  };

  const updateQuoteStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/admin/quotes/${id}/status`, { status });
      setQuotes((items) => items.map((item) => (item._id === id ? data : item)));
    } catch (error) {
      setMessage(error.response?.data?.message || t("common.failed"));
    }
  };

  if (user?.role !== "admin") {
    return (
      <Section eyebrow={t("sections.dashboard")} title={t("dashboard.forbiddenTitle", { defaultValue: isAr ? "هذه الصفحة للأدمن فقط" : "Admin access only" })}>
        <div className="max-w-2xl rounded-lg bg-gray-50 p-6 dark:bg-[#1E1E1E]">
          <ShieldAlert className="h-8 w-8 text-primary dark:text-secondary" />
          <p className="mt-4 leading-7 text-gray-600 dark:text-gray-300">
            {t("dashboard.forbiddenText", { defaultValue: isAr ? "هذه المنطقة متاحة لحساب الأدمن فقط." : "This area is available only for the admin account." })}
          </p>
          <Button to="/" className="mt-5">{t("nav.home")}</Button>
        </div>
      </Section>
    );
  }

  const cards = [
    [t("dashboard.users", { defaultValue: isAr ? "المستخدمون" : "Users" }), analytics?.users ?? "...", UserCheck],
    [t("dashboard.consultations", { defaultValue: isAr ? "الاستشارات" : "Consultations" }), analytics?.consultations ?? "...", FileText],
    [t("dashboard.messages", { defaultValue: isAr ? "الرسائل" : "Messages" }), analytics?.messages ?? "...", MessageSquare],
    [t("dashboard.quotes", { defaultValue: isAr ? "عروض الأسعار" : "Quote requests" }), analytics?.quotes ?? "...", BadgeDollarSign],
    [t("dashboard.products", { defaultValue: isAr ? "المنتجات" : "Products" }), analytics?.products ?? "...", Package]
  ];

  const activeCount = tab === "consultations" ? consultations.length : tab === "messages" ? messages.length : quotes.length;
  const statusOptions =
    tab === "consultations" ? CONSULTATION_STATUSES : tab === "messages" ? MESSAGE_STATUSES : QUOTE_STATUSES;

  return (
    <Section eyebrow={t("sections.dashboard")} title={t("pages.dashboardTitle")}>
      {message ? <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700 dark:bg-red-950/40 dark:text-red-300">{message}</p> : null}
      {success ? <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm font-bold text-green-700 dark:bg-green-950/40 dark:text-green-300">{success}</p> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="rounded-lg bg-gray-50 p-5 dark:bg-[#1E1E1E]">
            <Icon className="h-6 w-6 text-primary dark:text-secondary" />
            <p className="mt-4 text-3xl font-extrabold">{value}</p>
            <p className="mt-1 text-sm font-bold text-gray-500 dark:text-gray-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-lg border border-black/5 p-6 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold">{t("dashboard.analytics")}</h2>
            <LineChart className="h-6 w-6 text-primary dark:text-secondary" />
          </div>
          <div className="mt-8 space-y-3">
            {(analytics?.byStatus || []).map((item) => (
              <div key={item._id} className="flex items-center justify-between rounded-lg bg-gray-50 p-4 dark:bg-white/10">
                <span className="font-bold">{item._id}</span>
                <span className="text-xl font-extrabold text-primary dark:text-secondary">{item.count}</span>
              </div>
            ))}
            {analytics && !analytics.byStatus?.length ? (
              <p className="text-sm text-gray-500">{t("dashboard.empty", { defaultValue: isAr ? "لا توجد طلبات حتى الآن." : "No requests yet." })}</p>
            ) : null}
          </div>
        </div>

        <div className="rounded-lg bg-gray-50 p-6 dark:bg-[#1E1E1E]">
          <div className="flex items-center gap-2">
            <Bell className="h-6 w-6 text-primary dark:text-secondary" />
            <h2 className="text-xl font-extrabold">{t("dashboard.adminTools", { defaultValue: isAr ? "أدوات الأدمن" : "Admin tools" })}</h2>
          </div>
          <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300">
            {t("dashboard.inboxHint", { defaultValue: isAr ? "راجع الاستشارات والرسائل الواردة، وفلترها حسب الحالة أو التاريخ أو البحث." : "Review incoming consultations and messages, and filter by status, date, or search." })}
          </p>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold">{t("dashboard.inbox", { defaultValue: isAr ? "الطلبات الواردة" : "Incoming requests" })}</h2>
          <div className="flex flex-wrap rounded-lg border border-black/10 p-1 dark:border-white/10">
            {[
              ["consultations", t("dashboard.consultations")],
              ["messages", t("dashboard.messages")],
              ["quotes", t("dashboard.quotes", { defaultValue: isAr ? "عروض الأسعار" : "Quote requests" })]
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`rounded-md px-4 py-2 text-sm font-bold transition ${tab === key ? "bg-primary text-white dark:bg-secondary dark:text-ink" : "text-gray-600 dark:text-gray-300"}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onApply={() => setAppliedFilters({ ...filters })}
            onReset={() => {
              setFilters(emptyFilters);
              setAppliedFilters(emptyFilters);
            }}
            statusOptions={statusOptions}
            isAr={isAr}
            t={t}
          />
        </div>

        <p className="mt-4 text-sm font-bold text-gray-500 dark:text-gray-400">
          {listLoading
            ? t("dashboard.loading", { defaultValue: isAr ? "جاري التحميل..." : "Loading..." })
            : t("dashboard.resultsCount", {
                defaultValue: isAr ? "{{count}} نتيجة" : "{{count}} results",
                count: activeCount
              })}
        </p>

        <div className="mt-4 space-y-4">
          {tab === "consultations" ? (
            consultations.length ? consultations.map((item) => (
              <article key={item._id} className="rounded-lg border border-black/5 p-5 dark:border-white/10">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold">{item.name}</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.createdAt, isAr)}</p>
                  </div>
                  <select
                    className="rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-[#1E1E1E]"
                    value={item.status}
                    onChange={(event) => updateConsultationStatus(item._id, event.target.value)}
                  >
                    {CONSULTATION_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <p><span className="font-bold">{t("form.phone")}:</span> {item.phone}</p>
                  {item.email ? <p><span className="font-bold">{t("form.email")}:</span> {item.email}</p> : null}
                  <p><span className="font-bold">{t("form.location")}:</span> {item.location}</p>
                  <p><span className="font-bold">{t("form.crop")}:</span> {item.cropType}</p>
                  {item.assignedEngineer?.name ? (
                    <p><span className="font-bold">{t("dashboard.engineer", { defaultValue: isAr ? "المهندس" : "Engineer" })}:</span> {item.assignedEngineer.name}</p>
                  ) : null}
                </div>

                <p className="mt-4 text-sm leading-7 text-gray-700 dark:text-gray-300">
                  <span className="font-bold">{t("form.problem")}:</span> {item.problemDescription}
                </p>

                {item.images?.length ? (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {item.images.map((image, index) => (
                      <a key={image.publicId || index} href={image.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border border-black/10 dark:border-white/10">
                        <img src={image.url} alt="" className="h-24 w-24 object-cover" />
                      </a>
                    ))}
                  </div>
                ) : null}

                {item.assignmentRequests && item.assignmentRequests.length > 0 && (
                  <div className="mt-5 border-t border-dashed border-black/10 pt-4 dark:border-white/10">
                    <p className="text-sm font-extrabold text-primary dark:text-secondary mb-3 flex items-center gap-1.5">
                      <UserCheck className="h-4 w-4" />
                      {isAr ? "طلبات تعيين من الفريلانسرز:" : "Freelancer assignment requests:"}
                    </p>
                    <div className="space-y-3">
                      {item.assignmentRequests.map((req) => (
                        <div key={req._id} className="flex items-center justify-between rounded-xl bg-gray-50/70 p-3 dark:bg-white/5 text-sm">
                          <div>
                            <p className="font-bold">{req.engineer?.user?.name || req.engineer?.name || "Freelancer"}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {req.engineer?.user?.phone} | {req.engineer?.specialization}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleApproveRequest(req._id)}
                              className="rounded-lg bg-green-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-green-700 transition"
                            >
                              {isAr ? "موافقة" : "Approve"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectRequest(req._id)}
                              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-700 transition"
                            >
                              {isAr ? "رفض" : "Reject"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            )) : !listLoading ? (
              <p className="rounded-lg bg-gray-50 p-6 text-sm text-gray-500 dark:bg-[#1E1E1E]">
                {t("dashboard.noConsultations", { defaultValue: isAr ? "لا توجد استشارات مطابقة للفلتر." : "No consultations match your filters." })}
              </p>
            ) : null
          ) : tab === "messages" ? (
            messages.length ? messages.map((item) => (
              <article key={item._id} className="rounded-lg border border-black/5 p-5 dark:border-white/10">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-extrabold text-blue-800 dark:bg-blue-950/50 dark:text-blue-300">
                      {t("dashboard.contactTag", { defaultValue: isAr ? "تواصل" : "Contact" })}
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold">{item.name}</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.createdAt, isAr)}</p>
                  </div>
                  <select
                    className="rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-[#1E1E1E]"
                    value={item.status}
                    onChange={(event) => updateMessageStatus(item._id, event.target.value)}
                  >
                    {MESSAGE_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <p><span className="font-bold">{t("form.phone")}:</span> {item.phone}</p>
                  {item.email ? <p><span className="font-bold">{t("form.email")}:</span> {item.email}</p> : null}
                </div>

                <p className="mt-4 text-sm leading-7 text-gray-700 dark:text-gray-300">
                  <span className="font-bold">{t("form.message")}:</span> {item.message}
                </p>
              </article>
            )) : !listLoading ? (
              <p className="rounded-lg bg-gray-50 p-6 text-sm text-gray-500 dark:bg-[#1E1E1E]">
                {t("dashboard.noMessages", { defaultValue: isAr ? "لا توجد رسائل مطابقة للفلتر." : "No messages match your filters." })}
              </p>
            ) : null
          ) : quotes.length ? quotes.map((item) => (
            <article key={item._id} className="rounded-lg border border-black/5 p-5 dark:border-white/10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                    {t("dashboard.quoteTag", { defaultValue: isAr ? "عرض سعر" : "Quote" })}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold">{item.productName}</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.createdAt, isAr)}</p>
                </div>
                <select
                  className="rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-[#1E1E1E]"
                  value={item.status}
                  onChange={(event) => updateQuoteStatus(item._id, event.target.value)}
                >
                  {QUOTE_STATUSES.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <p><span className="font-bold">{t("form.name")}:</span> {item.name}</p>
                <p><span className="font-bold">{t("form.phone")}:</span> {item.phone}</p>
                {item.email ? <p><span className="font-bold">{t("form.email")}:</span> {item.email}</p> : null}
                {item.productCategory ? <p><span className="font-bold">{t("dashboard.category")}:</span> {item.productCategory}</p> : null}
                {item.quantity ? <p><span className="font-bold">{t("quotes.quantity")}:</span> {item.quantity}</p> : null}
              </div>

              <p className="mt-4 text-sm leading-7 text-gray-700 dark:text-gray-300">
                <span className="font-bold">{t("quotes.notes")}:</span> {item.message}
              </p>
            </article>
          )) : !listLoading ? (
            <p className="rounded-lg bg-gray-50 p-6 text-sm text-gray-500 dark:bg-[#1E1E1E]">
              {t("dashboard.noQuotes", { defaultValue: isAr ? "لا توجد طلبات أسعار مطابقة للفلتر." : "No quote requests match your filters." })}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-12">
        <div className="mb-5 flex items-center gap-2">
          <Wrench className="h-6 w-6 text-primary dark:text-secondary" />
          <h2 className="text-2xl font-extrabold">{t("dashboard.catalog", { defaultValue: isAr ? "إدارة المنتجات والخدمات" : "Manage products & services" })}</h2>
        </div>
        <AdminCatalogPanel
          isAr={isAr}
          t={t}
          onError={(text) => {
            setSuccess("");
            setMessage(text);
          }}
          onSuccess={(text) => {
            setMessage("");
            setSuccess(text);
            api.get("/admin/analytics").then(({ data }) => setAnalytics(data));
          }}
        />
      </div>
    </Section>
  );
}
