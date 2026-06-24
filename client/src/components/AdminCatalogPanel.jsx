import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "./Button.jsx";
import { api } from "../lib/api.js";

const PRODUCT_CATEGORIES = [
  "Cane Harvesters",
  "Irrigation Systems",
  "Smart Farming Equipment",
  "Home Growing Systems",
  "Agricultural Machinery"
];

const CATEGORY_AR = {
  "Cane Harvesters": "حصادات القصب",
  "Irrigation Systems": "أنظمة الري",
  "Smart Farming Equipment": "معدات الزراعة الذكية",
  "Home Growing Systems": "أنظمة الزراعة المنزلية",
  "Agricultural Machinery": "آلات زراعية"
};

const emptyProduct = {
  name: "",
  description: "",
  price: "",
  category: PRODUCT_CATEGORIES[0],
  specifications: "",
  imageUrl: "",
  active: true
};

const emptyService = {
  name: "",
  description: "",
  icon: "",
  active: true
};

export default function AdminCatalogPanel({ isAr, t, onError, onSuccess }) {
  const [catalogTab, setCatalogTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [serviceForm, setServiceForm] = useState(emptyService);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data: productData }, { data: serviceData }] = await Promise.all([
        api.get("/admin/products"),
        api.get("/admin/services")
      ]);
      setProducts(productData);
      setServices(serviceData);
    } catch (error) {
      onError(error.response?.data?.message || t("common.failed"));
    } finally {
      setLoading(false);
    }
  }, [onError, t]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const resetProductForm = () => {
    setEditingId(null);
    setProductForm(emptyProduct);
  };

  const resetServiceForm = () => {
    setEditingId(null);
    setServiceForm(emptyService);
  };

  const editProduct = (item) => {
    setCatalogTab("products");
    setEditingId(item._id);
    setProductForm({
      name: item.name,
      description: item.description,
      price: item.price || "",
      category: item.category,
      specifications: (item.specifications || []).join(", "),
      imageUrl: item.images?.[0]?.url || "",
      active: item.active !== false
    });
  };

  const editService = (item) => {
    setCatalogTab("services");
    setEditingId(item._id);
    setServiceForm({
      name: item.name,
      description: item.description || "",
      icon: item.icon || "",
      active: item.active !== false
    });
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: productForm.price,
      category: productForm.category,
      categoryAr: CATEGORY_AR[productForm.category],
      specifications: productForm.specifications.split(",").map((item) => item.trim()).filter(Boolean),
      active: productForm.active,
      images: productForm.imageUrl ? [{ url: productForm.imageUrl }] : []
    };

    try {
      if (editingId) await api.patch(`/products/${editingId}`, payload);
      else await api.post("/products", payload);
      resetProductForm();
      await loadCatalog();
      onSuccess?.(t("dashboard.saved", { defaultValue: isAr ? "تم الحفظ." : "Saved." }));
    } catch (error) {
      onError(error.response?.data?.message || t("common.failed"));
    }
  };

  const saveService = async (event) => {
    event.preventDefault();
    const payload = {
      name: serviceForm.name,
      description: serviceForm.description,
      icon: serviceForm.icon,
      active: serviceForm.active
    };

    try {
      if (editingId) await api.patch(`/services/${editingId}`, payload);
      else await api.post("/services", payload);
      resetServiceForm();
      await loadCatalog();
      onSuccess?.(t("dashboard.saved", { defaultValue: isAr ? "تم الحفظ." : "Saved." }));
    } catch (error) {
      onError(error.response?.data?.message || t("common.failed"));
    }
  };

  const removeProduct = async (id) => {
    if (!window.confirm(t("dashboard.confirmDelete", { defaultValue: isAr ? "حذف هذا المنتج؟" : "Delete this product?" }))) return;
    try {
      await api.delete(`/products/${id}`);
      if (editingId === id) resetProductForm();
      await loadCatalog();
    } catch (error) {
      onError(error.response?.data?.message || t("common.failed"));
    }
  };

  const removeService = async (id) => {
    if (!window.confirm(t("dashboard.confirmDelete", { defaultValue: isAr ? "حذف هذه الخدمة؟" : "Delete this service?" }))) return;
    try {
      await api.delete(`/services/${id}`);
      if (editingId === id) resetServiceForm();
      await loadCatalog();
    } catch (error) {
      onError(error.response?.data?.message || t("common.failed"));
    }
  };

  const fieldClass =
    "focus-ring mt-2 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-[#141414]";

  return (
    <div>
      <div className="flex flex-wrap gap-2 rounded-lg border border-black/10 p-1 dark:border-white/10">
        {[
          ["products", t("dashboard.products", { defaultValue: isAr ? "المنتجات" : "Products" })],
          ["services", t("dashboard.services", { defaultValue: isAr ? "الخدمات" : "Services" })]
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`rounded-md px-4 py-2 text-sm font-bold ${catalogTab === key ? "bg-primary text-white dark:bg-secondary dark:text-ink" : "text-gray-600 dark:text-gray-300"}`}
            onClick={() => {
              setCatalogTab(key);
              setEditingId(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {catalogTab === "products" ? (
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <form onSubmit={saveProduct} className="rounded-2xl border border-black/5 p-5 dark:border-white/10">
            <h3 className="text-lg font-extrabold">
              {editingId
                ? t("dashboard.editProduct", { defaultValue: isAr ? "تعديل منتج" : "Edit product" })
                : t("dashboard.addProduct", { defaultValue: isAr ? "إضافة منتج" : "Add product" })}
            </h3>
            <div className="mt-4 space-y-3">
              {[
                ["name", t("form.name"), "text"],
                ["price", t("quotes.price", { defaultValue: isAr ? "السعر" : "Price" }), "text"],
                ["imageUrl", t("dashboard.imageUrl", { defaultValue: isAr ? "رابط الصورة" : "Image URL" }), "url"]
              ].map(([field, label, type]) => (
                <label key={field} className="block text-sm font-bold">
                  {label}
                  <input
                    required={field === "name"}
                    type={type}
                    className={fieldClass}
                    value={productForm[field]}
                    onChange={(event) => setProductForm((value) => ({ ...value, [field]: event.target.value }))}
                  />
                </label>
              ))}
              <label className="block text-sm font-bold">
                {t("dashboard.category", { defaultValue: isAr ? "الفئة" : "Category" })}
                <select className={fieldClass} value={productForm.category} onChange={(event) => setProductForm((value) => ({ ...value, category: event.target.value }))}>
                  {PRODUCT_CATEGORIES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-bold">
                {t("dashboard.description", { defaultValue: isAr ? "الوصف" : "Description" })}
                <textarea required rows="3" className={fieldClass} value={productForm.description} onChange={(event) => setProductForm((value) => ({ ...value, description: event.target.value }))} />
              </label>
              <label className="block text-sm font-bold">
                {t("dashboard.specs", { defaultValue: isAr ? "المواصفات (مفصولة بفاصلة)" : "Specifications (comma separated)" })}
                <input type="text" className={fieldClass} value={productForm.specifications} onChange={(event) => setProductForm((value) => ({ ...value, specifications: event.target.value }))} />
              </label>
              <label className="flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={productForm.active} onChange={(event) => setProductForm((value) => ({ ...value, active: event.target.checked }))} />
                {t("dashboard.active", { defaultValue: isAr ? "نشط" : "Active" })}
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="submit" icon={editingId ? Pencil : Plus}>{editingId ? t("dashboard.save", { defaultValue: isAr ? "حفظ" : "Save" }) : t("dashboard.add", { defaultValue: isAr ? "إضافة" : "Add" })}</Button>
              {editingId ? <Button type="button" variant="secondary" onClick={resetProductForm}>{t("dashboard.cancel", { defaultValue: isAr ? "إلغاء" : "Cancel" })}</Button> : null}
            </div>
          </form>

          <div className="space-y-3">
            {loading ? <p className="text-sm text-gray-500">{t("dashboard.loading")}</p> : null}
            {products.map((item) => (
              <article key={item._id} className="rounded-xl border border-black/5 p-4 dark:border-white/10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold">{item.name}</p>
                    <p className="mt-1 text-sm text-gray-500">{item.category} · {item.price}</p>
                    {!item.active ? <span className="mt-2 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">{t("dashboard.inactive", { defaultValue: isAr ? "غير نشط" : "Inactive" })}</span> : null}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className="focus-ring rounded-lg border border-black/10 p-2 dark:border-white/10" onClick={() => editProduct(item)}><Pencil className="h-4 w-4" /></button>
                    <button type="button" className="focus-ring rounded-lg border border-red-200 p-2 text-red-600" onClick={() => removeProduct(item._id)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <form onSubmit={saveService} className="rounded-2xl border border-black/5 p-5 dark:border-white/10">
            <h3 className="text-lg font-extrabold">
              {editingId
                ? t("dashboard.editService", { defaultValue: isAr ? "تعديل خدمة" : "Edit service" })
                : t("dashboard.addService", { defaultValue: isAr ? "إضافة خدمة" : "Add service" })}
            </h3>
            <div className="mt-4 space-y-3">
              <label className="block text-sm font-bold">
                {t("form.name")}
                <input required type="text" className={fieldClass} value={serviceForm.name} onChange={(event) => setServiceForm((value) => ({ ...value, name: event.target.value }))} />
              </label>
              <label className="block text-sm font-bold">
                {t("dashboard.description", { defaultValue: isAr ? "الوصف" : "Description" })}
                <textarea rows="3" className={fieldClass} value={serviceForm.description} onChange={(event) => setServiceForm((value) => ({ ...value, description: event.target.value }))} />
              </label>
              <label className="block text-sm font-bold">
                {t("dashboard.icon", { defaultValue: isAr ? "أيقونة (اختياري)" : "Icon (optional)" })}
                <input type="text" className={fieldClass} value={serviceForm.icon} onChange={(event) => setServiceForm((value) => ({ ...value, icon: event.target.value }))} />
              </label>
              <label className="flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={serviceForm.active} onChange={(event) => setServiceForm((value) => ({ ...value, active: event.target.checked }))} />
                {t("dashboard.active", { defaultValue: isAr ? "نشط" : "Active" })}
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="submit" icon={editingId ? Pencil : Plus}>{editingId ? t("dashboard.save") : t("dashboard.add")}</Button>
              {editingId ? <Button type="button" variant="secondary" onClick={resetServiceForm}>{t("dashboard.cancel")}</Button> : null}
            </div>
          </form>

          <div className="space-y-3">
            {loading ? <p className="text-sm text-gray-500">{t("dashboard.loading")}</p> : null}
            {services.map((item) => (
              <article key={item._id} className="rounded-xl border border-black/5 p-4 dark:border-white/10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold">{item.name}</p>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{item.description}</p>
                    {!item.active ? <span className="mt-2 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">{t("dashboard.inactive")}</span> : null}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className="focus-ring rounded-lg border border-black/10 p-2 dark:border-white/10" onClick={() => editService(item)}><Pencil className="h-4 w-4" /></button>
                    <button type="button" className="focus-ring rounded-lg border border-red-200 p-2 text-red-600" onClick={() => removeService(item._id)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
