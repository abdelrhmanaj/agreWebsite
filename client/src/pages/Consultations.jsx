import {
  CheckCircle2,
  Clock3,
  ImagePlus,
  Leaf,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  Sprout,
  UploadCloud,
  User,
  X
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import Section from "../components/Section.jsx";
import { cropTypes } from "../data/content.js";
import { api } from "../lib/api.js";
import { joinFarmerRoom, leaveFarmerRoom, socket } from "../lib/socket.js";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  location: "",
  problemDescription: ""
};

const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  Assigned: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
  "In Progress": "bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300",
  Solved: "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300"
};

const inputClass =
  "focus-ring w-full rounded-xl border border-black/10 bg-gray-50/90 px-4 py-3 text-sm font-normal text-ink transition placeholder:text-gray-400 hover:border-primary/30 focus:border-primary focus:bg-white dark:border-white/10 dark:bg-[#141414] dark:text-white dark:focus:bg-[#1a1a1a]";

const iconInputClass =
  "focus-ring w-full rounded-xl border border-black/10 bg-gray-50/90 py-3 pl-11 pr-4 text-sm font-normal text-ink transition placeholder:text-gray-400 hover:border-primary/30 focus:border-primary focus:bg-white dark:border-white/10 dark:bg-[#141414] dark:text-white dark:focus:bg-[#1a1a1a] rtl:pl-4 rtl:pr-11";

function formatDate(value, isAr) {
  if (!value) return "";
  return new Date(value).toLocaleString(isAr ? "ar-EG" : "en", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function cropLabel(cropType, isAr) {
  const match = cropTypes.find((item) => item.value === cropType);
  if (match) return isAr ? match.ar : match.en;
  return cropType;
}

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

export default function Consultations({ user }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [cropSelection, setCropSelection] = useState("");
  const [customCropType, setCustomCropType] = useState("");
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [myConsultations, setMyConsultations] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [freelancerTab, setFreelancerTab] = useState("available");
  const [selectedConsultation, setSelectedConsultation] = useState(null);

  useEffect(() => {
    if (!user) return;
    setForm((value) => ({
      ...value,
      name: user.name || "",
      phone: user.phone || "",
      email: user.email || "",
      location: user.location || ""
    }));
  }, [user]);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const loadMyConsultations = useCallback(async () => {
    if (!user || user.role === "admin") return;

    setListLoading(true);
    try {
      const { data } = await api.get("/consultations");
      setMyConsultations(data);
    } catch {
      setMyConsultations([]);
    } finally {
      setListLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyConsultations();
  }, [loadMyConsultations]);

  useEffect(() => {
    if (!user || user.role === "admin") return;

    const userId = user.id || user._id;
    joinFarmerRoom(userId);

    const onCreated = (item) => setMyConsultations((items) => [item, ...items.filter((row) => row._id !== item._id)]);
    const onStatus = (item) =>
      setMyConsultations((items) => items.map((row) => (row._id === item._id ? { ...row, ...item } : row)));

    socket.on("consultation:created", onCreated);
    socket.on("consultation:status", onStatus);

    return () => {
      socket.off("consultation:created", onCreated);
      socket.off("consultation:status", onStatus);
      leaveFarmerRoom(userId);
    };
  }, [user]);

  const update = (field) => (event) => setForm((value) => ({ ...value, [field]: event.target.value }));

  const resolvedCropType = cropSelection === "other" ? customCropType.trim() : cropSelection;

  const handleFiles = (event) => {
    const picked = Array.from(event.target.files || []);
    if (!picked.length) return;
    setFiles((current) => [...current, ...picked]);
    event.target.value = "";
  };

  const removeFile = (index) => setFiles((current) => current.filter((_, i) => i !== index));

  const submit = async (event) => {
    event.preventDefault();
    if (!localStorage.getItem("technoplant_token")) {
      navigate("/auth", { state: { from: "/consultations" } });
      return;
    }

    if (!cropSelection) {
      setStatus(t("form.cropRequired", { defaultValue: isAr ? "اختر نوع المحصول." : "Select a crop type." }));
      return;
    }

    if (cropSelection === "other" && customCropType.trim().length < 2) {
      setStatus(t("form.customCropRequired", { defaultValue: isAr ? "اكتب نوع المحصول." : "Enter your crop type." }));
      return;
    }

    setLoading(true);
    setStatus("");
    setResult(null);

    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      payload.append("cropType", resolvedCropType);
      files.forEach((file) => payload.append("images", file));

      const { data } = await api.post("/consultations", payload);

      setResult(data);
      setMyConsultations((items) => [data, ...items.filter((row) => row._id !== data._id)]);
      setStatus(isAr ? "تم إرسال الاستشارة للأدمن بنجاح." : "Consultation sent to the admin successfully.");
      setCropSelection("");
      setCustomCropType("");
      setForm((value) => ({ ...initialForm, name: value.name, phone: value.phone, email: value.email, location: value.location }));
      setFiles([]);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/auth", { state: { from: "/consultations" } });
        return;
      }
      setStatus(error.response?.data?.message || t("common.failed"));
    } finally {
      setLoading(false);
    }
  };

  const readonlyField = (field) => ["name", "phone", "email", "location"].includes(field) && Boolean(user?.[field]);

  if (user?.role === "freelancer") {
    const availableItems = myConsultations.filter((c) => !c.assignedEngineer);
    const assignedItems = myConsultations.filter(
      (c) =>
        c.assignedEngineer &&
        (c.assignedEngineer.user?._id === user.id ||
          c.assignedEngineer.user?._id === user._id ||
          c.assignmentRequestStatus === "Approved")
    );

    const activeItems = freelancerTab === "available" ? availableItems : assignedItems;

    const handleRequestAssignment = async (id) => {
      try {
        await api.post(`/consultations/${id}/request-assignment`);
        setMyConsultations((items) =>
          items.map((item) =>
            item._id === id ? { ...item, assignmentRequestStatus: "Pending" } : item
          )
        );
        if (selectedConsultation?._id === id) {
          setSelectedConsultation((prev) => ({ ...prev, assignmentRequestStatus: "Pending" }));
        }
        setStatus(t("consultations.requestSuccess", { defaultValue: "تم إرسال طلب التعيين بنجاح." }));
        setTimeout(() => setStatus(""), 4000);
      } catch (error) {
        setStatus(error.response?.data?.message || t("common.failed"));
        setTimeout(() => setStatus(""), 4000);
      }
    };

    return (
      <Section eyebrow={t("sections.tickets")} title={t("pages.consultationsTitle")}>
        {status ? (
          <div className="mb-5 rounded-xl bg-primary/10 px-4 py-3 text-sm font-bold text-primary dark:bg-secondary/15 dark:text-secondary">
            {status}
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left Column: Tabs & List */}
          <aside className="rounded-2xl border border-black/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-[#1E1E1E] flex flex-col h-[700px]">
            <div className="flex rounded-lg bg-gray-200/60 p-1 dark:bg-white/5 mb-5 shrink-0">
              <button
                type="button"
                className={`flex-1 rounded-md py-2.5 text-sm font-bold transition flex items-center justify-center gap-2 ${
                  freelancerTab === "available"
                    ? "bg-white text-primary shadow-sm dark:bg-[#2A2A2A] dark:text-secondary"
                    : "text-gray-600 dark:text-gray-400"
                }`}
                onClick={() => {
                  setFreelancerTab("available");
                  setSelectedConsultation(null);
                }}
              >
                {t("consultations.availableConsultations", { defaultValue: "الاستشارات المتاحة" })}
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary dark:bg-secondary/20 dark:text-secondary">
                  {availableItems.length}
                </span>
              </button>
              <button
                type="button"
                className={`flex-1 rounded-md py-2.5 text-sm font-bold transition flex items-center justify-center gap-2 ${
                  freelancerTab === "assigned"
                    ? "bg-white text-primary shadow-sm dark:bg-[#2A2A2A] dark:text-secondary"
                    : "text-gray-600 dark:text-gray-400"
                }`}
                onClick={() => {
                  setFreelancerTab("assigned");
                  setSelectedConsultation(null);
                }}
              >
                {t("consultations.myAssigned", { defaultValue: "الاستشارات المعينة لي" })}
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary dark:bg-secondary/20 dark:text-secondary">
                  {assignedItems.length}
                </span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {listLoading ? (
                <p className="text-sm text-gray-500">{t("dashboard.loading", { defaultValue: "جاري التحميل..." })}</p>
              ) : activeItems.length ? (
                activeItems.map((item) => (
                  <article
                    key={item._id}
                    className={`rounded-xl border p-4 shadow-sm transition cursor-pointer hover:border-primary/50 dark:hover:border-secondary/50 ${
                      selectedConsultation?._id === item._id
                        ? "border-primary bg-primary/5 dark:border-secondary dark:bg-secondary/15"
                        : "border-black/5 bg-white dark:border-white/10 dark:bg-white/5"
                    }`}
                    onClick={() => setSelectedConsultation(item)}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-extrabold">{cropLabel(item.cropType, isAr)}</p>
                        <p className="mt-1 text-xs text-gray-400">{formatDate(item.createdAt, isAr)}</p>
                      </div>
                      {freelancerTab === "available" ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            item.assignmentRequestStatus === "Pending"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                              : item.assignmentRequestStatus === "Rejected"
                              ? "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300"
                              : "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300"
                          }`}
                        >
                          {item.assignmentRequestStatus === "Pending"
                            ? t("consultations.pendingApproval", { defaultValue: "في انتظار الموافقة" })
                            : item.assignmentRequestStatus === "Rejected"
                            ? t("consultations.rejectedByAdmin", { defaultValue: "مرفوض" })
                            : t("consultations.requestAssignment", { defaultValue: "طلب التعيين" })}
                        </span>
                      ) : (
                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300">
                          {item.status}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-300 line-clamp-2">
                      {item.problemDescription}
                    </p>
                  </article>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-black/10 bg-white p-5 text-sm text-gray-500 dark:border-white/10 dark:bg-white/5 text-center">
                  <Clock3 className="mx-auto mb-2 h-5 w-5 text-gray-400" />
                  {freelancerTab === "available"
                    ? t("consultations.noAvailable", { defaultValue: "لا توجد استشارات متاحة للتعيين حالياً." })
                    : t("consultations.noAssigned", { defaultValue: "لم يتم تعيين أي استشارات لك بعد." })}
                </div>
              )}
            </div>
          </aside>

          {/* Right Column: Detailed View */}
          <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-soft dark:border-white/10 dark:bg-[#1E1E1E] flex flex-col h-[700px]">
            {selectedConsultation ? (
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="border-b border-black/5 bg-gradient-to-br from-primary/12 via-primary/5 to-transparent px-6 py-5 dark:border-white/10 dark:from-primary/25 dark:via-primary/10 shrink-0">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-lg">
                      <Leaf className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight">
                        {cropLabel(selectedConsultation.cropType, isAr)}
                      </h2>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(selectedConsultation.createdAt, isAr)} | {selectedConsultation.location}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Problem Description */}
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                      {t("consultations.sectionProblem", { defaultValue: "وصف المشكلة" })}
                    </h3>
                    <p className="text-sm leading-7 text-gray-700 dark:text-gray-300 whitespace-pre-line bg-gray-50/80 p-4 rounded-xl dark:bg-white/[0.02]">
                      {selectedConsultation.problemDescription}
                    </p>
                  </div>

                  {/* Images */}
                  {selectedConsultation.images?.length ? (
                    <div>
                      <h3 className="text-sm font-extrabold text-gray-400 uppercase tracking-wider mb-3">
                        {t("consultations.sectionImages", { defaultValue: "صور الحقل" })}
                      </h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {selectedConsultation.images.map((image, index) => (
                          <a
                            key={image.publicId || index}
                            href={image.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block overflow-hidden rounded-xl border border-black/10 hover:opacity-90 transition dark:border-white/10"
                          >
                            <img src={image.url} alt="" className="h-28 w-full object-cover" />
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Farmer details - only visible if Assigned */}
                  {freelancerTab === "assigned" ? (
                    <div className="rounded-xl border border-primary/10 bg-primary/[0.02] p-5 dark:border-secondary/15 dark:bg-secondary/[0.02] space-y-4">
                      <h3 className="text-sm font-extrabold text-primary dark:text-secondary uppercase tracking-wider">
                        {t("consultations.sectionContact", { defaultValue: "بيانات التواصل مع المزارع" })}
                      </h3>
                      <div className="grid gap-3 text-sm sm:grid-cols-2">
                        <p className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400 shrink-0" />
                          <span className="font-bold">{selectedConsultation.name}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                          <span>{selectedConsultation.phone}</span>
                        </p>
                        {selectedConsultation.email ? (
                          <p className="flex items-center gap-2 col-span-2">
                            <Mail className="h-4 w-4 text-gray-400 shrink-0" />
                            <span>{selectedConsultation.email}</span>
                          </p>
                        ) : null}
                        <p className="flex items-center gap-2 col-span-2">
                          <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                          <span>{selectedConsultation.location}</span>
                        </p>
                      </div>

                      {/* WhatsApp Quick link */}
                      <div className="pt-2">
                        <a
                          href={`https://wa.me/${selectedConsultation.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 bg-[#25D366] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#20ba59] transition shadow-sm text-white"
                        >
                          <MessageSquareText className="h-4 w-4" />
                          {isAr ? "تواصل عبر واتساب" : "Contact on WhatsApp"}
                        </a>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Footer Actions */}
                <div className="border-t border-black/5 p-5 bg-gray-50 dark:border-white/10 dark:bg-white/[0.01] shrink-0">
                  {freelancerTab === "available" ? (
                    <div>
                      {selectedConsultation.assignmentRequestStatus === "Pending" ? (
                        <div className="w-full bg-amber-500/10 text-amber-600 border border-amber-500/20 py-3 rounded-xl text-center font-bold text-sm dark:bg-amber-500/5 dark:text-amber-400">
                          {t("consultations.pendingApproval", { defaultValue: "طلبك قيد المراجعة لدى الأدمن" })}
                        </div>
                      ) : selectedConsultation.assignmentRequestStatus === "Rejected" ? (
                        <Button
                          onClick={() => handleRequestAssignment(selectedConsultation._id)}
                          className="w-full py-3"
                          icon={Send}
                        >
                          {isAr ? "إعادة إرسال طلب التعيين (مرفوض سابقاً)" : "Resubmit Assignment Request"}
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleRequestAssignment(selectedConsultation._id)}
                          className="w-full py-3"
                          icon={Send}
                        >
                          {t("consultations.requestAssignment", { defaultValue: "طلب تعيين هذه الاستشارة" })}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="w-full bg-green-500/10 text-green-600 border border-green-500/20 py-3 rounded-xl text-center font-bold text-sm dark:bg-green-500/5 dark:text-green-400">
                      {t("consultations.assignedToMe", { defaultValue: "هذه الاستشارة معينة لك" })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 p-6 text-center">
                <Leaf className="h-12 w-12 mb-3 text-gray-300" />
                <p className="text-sm font-bold">
                  {isAr ? "اختر استشارة من القائمة لعرض تفاصيلها" : "Select a consultation from the list to view details"}
                </p>
              </div>
            )}
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section eyebrow={t("sections.tickets")} title={t("pages.consultationsTitle")}>
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="rounded-2xl border border-black/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-[#1E1E1E]">
          <h2 className="text-xl font-extrabold">
            {user && user.role !== "admin"
              ? t("consultations.myRequests", { defaultValue: isAr ? "استشاراتي" : "My consultations" })
              : t("consultations.panelTitle")}
          </h2>
          <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
            {user && user.role !== "admin"
              ? t("consultations.myRequestsText", { defaultValue: isAr ? "تابع حالة كل استشارة. عند تغيير الأدمن للحالة تظهر هنا مباشرة." : "Track each request. Status updates from the admin appear here instantly." })
              : t("consultations.panelText")}
          </p>

          {user && user.role !== "admin" ? (
            <div className="mt-6 space-y-3">
              {listLoading ? (
                <p className="text-sm text-gray-500">{t("dashboard.loading", { defaultValue: isAr ? "جاري التحميل..." : "Loading..." })}</p>
              ) : myConsultations.length ? (
                myConsultations.map((item) => (
                  <article key={item._id} className="rounded-xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-extrabold">{cropLabel(item.cropType, isAr)}</p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{formatDate(item.createdAt, isAr)}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_STYLES[item.status] || STATUS_STYLES.Pending}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300 line-clamp-3">{item.problemDescription}</p>
                    {item.assignedEngineer?.name ? (
                      <p className="mt-2 text-xs font-bold text-gray-500 dark:text-gray-400">
                        {t("dashboard.engineer", { defaultValue: isAr ? "المهندس" : "Engineer" })}: {item.assignedEngineer.name}
                      </p>
                    ) : null}
                  </article>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-black/10 bg-white p-5 text-sm text-gray-500 dark:border-white/10 dark:bg-white/5">
                  <Clock3 className="mb-2 h-5 w-5 text-primary dark:text-secondary" />
                  {t("consultations.noRequests", { defaultValue: isAr ? "لم تُرسل أي استشارة بعد." : "You have not submitted any consultations yet." })}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 space-y-2">
              {t("consultations.statuses", { returnObjects: true }).map((item, index) => (
                <div key={item} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 dark:bg-white/10">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-extrabold text-primary dark:bg-secondary/20 dark:text-secondary">
                    {index + 1}
                  </span>
                  <span className="font-bold">{item}</span>
                </div>
              ))}
            </div>
          )}
        </aside>

        <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-soft dark:border-white/10 dark:bg-[#1E1E1E]">
          <div className="border-b border-black/5 bg-gradient-to-br from-primary/12 via-primary/5 to-transparent px-6 py-6 dark:border-white/10 dark:from-primary/25 dark:via-primary/10">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25">
                <Leaf className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  {t("consultations.formTitle", { defaultValue: isAr ? "طلب استشارة جديد" : "New consultation request" })}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-7 text-gray-600 dark:text-gray-300">
                  {t("form.consultationHelp")}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5 p-6">
            <FormSection
              step={t("consultations.stepContact", { defaultValue: isAr ? "الخطوة 1" : "Step 1" })}
              icon={User}
              title={t("consultations.sectionContact", { defaultValue: isAr ? "بيانات التواصل" : "Contact details" })}
              description={t("consultations.sectionContactHint", { defaultValue: isAr ? "تأكد من صحة بياناتك للمتابعة." : "Make sure your contact details are correct." })}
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

                <IconField label={t("form.email")} icon={Mail} hint={isAr ? "اختياري" : "Optional"}>
                  <input
                    type="email"
                    className={`${iconInputClass} ${readonlyField("email") ? "border-primary/20 bg-primary/5 dark:bg-primary/10" : ""}`}
                    value={form.email}
                    onChange={update("email")}
                    readOnly={readonlyField("email")}
                  />
                </IconField>

                <IconField label={t("form.location")} icon={MapPin}>
                  <input
                    required
                    type="text"
                    className={`${iconInputClass} ${readonlyField("location") ? "border-primary/20 bg-primary/5 dark:bg-primary/10" : ""}`}
                    value={form.location}
                    onChange={update("location")}
                    readOnly={readonlyField("location")}
                  />
                </IconField>
              </div>
            </FormSection>

            <FormSection
              step={t("consultations.stepCrop", { defaultValue: isAr ? "الخطوة 2" : "Step 2" })}
              icon={Sprout}
              title={t("consultations.sectionCrop", { defaultValue: isAr ? "المحصول" : "Crop information" })}
              description={t("consultations.sectionCropHint", { defaultValue: isAr ? "اختر المحصول من القائمة أو اكتب نوعًا آخر." : "Pick a crop from the list or enter a custom type." })}
            >
              <div className="space-y-4">
                <label className="block">
                  <FieldLabel>{t("form.crop")}</FieldLabel>
                  <div className="relative">
                    <Sprout className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 rtl:left-auto rtl:right-3.5" />
                    <select
                      required
                      className={iconInputClass}
                      value={cropSelection}
                      onChange={(event) => {
                        setCropSelection(event.target.value);
                        if (event.target.value !== "other") setCustomCropType("");
                      }}
                    >
                      <option value="">{t("form.selectCrop", { defaultValue: isAr ? "اختر نوع المحصول" : "Select crop type" })}</option>
                      {cropTypes.map((crop) => (
                        <option key={crop.value} value={crop.value}>
                          {isAr ? crop.ar : crop.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                {cropSelection === "other" ? (
                  <label className="block">
                    <FieldLabel>{t("form.customCrop", { defaultValue: isAr ? "اكتب نوع المحصول" : "Enter your crop type" })}</FieldLabel>
                    <input
                      required
                      type="text"
                      className={inputClass}
                      value={customCropType}
                      onChange={(event) => setCustomCropType(event.target.value)}
                      placeholder={t("form.customCropPlaceholder", { defaultValue: isAr ? "مثال: مانجو، فول سوداني..." : "e.g. Mango, peanuts..." })}
                    />
                  </label>
                ) : null}
              </div>
            </FormSection>

            <FormSection
              step={t("consultations.stepProblem", { defaultValue: isAr ? "الخطوة 3" : "Step 3" })}
              icon={MessageSquareText}
              title={t("consultations.sectionProblem", { defaultValue: isAr ? "وصف المشكلة" : "Problem description" })}
              description={t("consultations.sectionProblemHint", { defaultValue: isAr ? "اشرح المشكلة بالتفصيل لمساعدة الخبير." : "Describe the issue in detail to help the expert." })}
            >
              <label className="block">
                <FieldLabel>{t("form.problem")}</FieldLabel>
                <textarea
                  required
                  rows="5"
                  className={`${inputClass} min-h-[140px] resize-y leading-7`}
                  value={form.problemDescription}
                  onChange={update("problemDescription")}
                  placeholder={t("consultations.problemPlaceholder", { defaultValue: isAr ? "اكتب تفاصيل المشكلة، الأعراض، وما تم تجربته..." : "Describe symptoms, timing, and what you tried..." })}
                />
              </label>
            </FormSection>

            <FormSection
              step={t("consultations.stepImages", { defaultValue: isAr ? "الخطوة 4" : "Step 4" })}
              icon={ImagePlus}
              title={t("consultations.sectionImages", { defaultValue: isAr ? "صور الحقل" : "Field photos" })}
              description={t("consultations.uploadHint", { defaultValue: isAr ? "ارفع صورًا واضحة للمحصول أو المشكلة (حتى 6 صور)." : "Upload clear photos of the crop or issue (up to 6 images)." })}
            >
              <label
                className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/35 bg-primary/[0.04] px-6 py-8 text-center transition hover:border-primary hover:bg-primary/10 dark:border-secondary/40 dark:bg-secondary/5 dark:hover:border-secondary dark:hover:bg-secondary/10"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-primary shadow-sm transition group-hover:scale-105 dark:bg-[#1E1E1E] dark:text-secondary">
                  <UploadCloud className="h-7 w-7" />
                </div>
                <p className="mt-4 text-sm font-extrabold text-primary dark:text-secondary">{t("form.images")}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {t("consultations.uploadSubhint", { defaultValue: isAr ? "انقر أو اسحب الصور هنا" : "Click or drag images here" })}
                </p>
                <input type="file" multiple accept="image/*" className="sr-only" onChange={handleFiles} />
              </label>

              {files.length ? (
                <div className="mt-4">
                  <p className="mb-3 text-xs font-bold text-gray-500 dark:text-gray-400">
                    {files.length} {t("form.imagesSelected")}
                  </p>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {files.map((file, index) => (
                      <div key={`${file.name}-${index}`} className="group relative overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#141414]">
                        <img src={previews[index]} alt="" className="h-24 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100 rtl:left-2 rtl:right-auto"
                          aria-label="Remove image"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <p className="truncate px-2 py-1 text-[10px] font-bold text-gray-500">{file.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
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

              {result ? (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-800 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-300">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{isAr ? "طلبك ظاهر الآن للأدمن في لوحة التحكم، ومعه كل الصور المرفوعة." : "Your request is now visible to the admin with all uploaded images."}</span>
                </div>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </Section>
  );
}
