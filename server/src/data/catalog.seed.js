const IMG = {
  harvester: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80",
  irrigation: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=80",
  smart: "https://images.unsplash.com/photo-1574943320215-48f281ee2d7d?auto=format&fit=crop&w=900&q=80",
  home: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80",
  machinery: "https://images.unsplash.com/photo-1592982535037-42b0319a0a5a?auto=format&fit=crop&w=900&q=80"
};

export const seedProducts = [
  { name: "حصادة قصب X9", description: "حصادة عالية السعة مع فقد محصول منخفض ونظام توجيه GPS.", category: "Cane Harvesters", categoryAr: "حصادات القصب", price: "6,400,000 ج.م", specifications: ["توجيه GPS", "استهلاك وقود منخفض", "متابعة الحقل"], images: [{ url: IMG.harvester }] },
  { name: "حصادة قصب برو 500", description: "مناسبة للمزارع المتوسطة مع مقطع قوي وصيانة سهلة.", category: "Cane Harvesters", categoryAr: "حصادات القصب", price: "4,850,000 ج.م", specifications: ["مقطع صناعي", "كابينة مكيفة", "قطع نظيف"], images: [{ url: IMG.harvester }] },
  { name: "حصادة قصب مدمجة 200", description: "حل اقتصادي للمساحات الصغيرة والمتوسطة.", category: "Cane Harvesters", categoryAr: "حصادات القصب", price: "2,950,000 ج.م", specifications: ["حجم مدمج", "سهولة النقل", "تشغيل يومي"], images: [{ url: IMG.harvester }] },
  { name: "حصادة قصب جنزيرية", description: "جنزيرات للأراضي الطينية الثقيلة في delta النيل.", category: "Cane Harvesters", categoryAr: "حصادات القصب", price: "5,200,000 ج.م", specifications: ["جنزير", "ثبات عالي", "مقاومة للطين"], images: [{ url: IMG.harvester }] },
  { name: "وحدة الري بالتنقيط الذكي", description: "تحكم في الري بالحساسات لتوفير المياه وتحسين الإنتاج.", category: "Irrigation Systems", categoryAr: "أنظمة الري", price: "185,000 ج.م", specifications: ["حساسات تربة", "تحكم عن بعد", "تقارير استهلاك"], images: [{ url: IMG.irrigation }] },
  { name: "شبكة ري محورية 400", description: "نظام محوري للمساحات الكبيرة مع توزيع مياه متساوٍ.", category: "Irrigation Systems", categoryAr: "أنظمة الري", price: "920,000 ج.م", specifications: ["تغطية واسعة", "تحكم آلي", "توفير مياه"], images: [{ url: IMG.irrigation }] },
  { name: "محطة ضخ مزارع 15 حصان", description: "ضخ موثوق للآبار والترع مع حماية من الجفاف.", category: "Irrigation Systems", categoryAr: "أنظمة الري", price: "42,000 ج.م", specifications: ["15 حصان", "حماية حرارية", "تركيب سريع"], images: [{ url: IMG.irrigation }] },
  { name: "فلاتر ري أوتوماتيك", description: "فلترة مياه الري لمنع انسداد شبكات التنقيط.", category: "Irrigation Systems", categoryAr: "أنظمة الري", price: "18,500 ج.م", specifications: ["فلترة دقيقة", "تنظيف عكسي", "ضمان سنة"], images: [{ url: IMG.irrigation }] },
  { name: "محطة مراقبة المناخ", description: "متابعة الرطوبة ودرجة الحرارة والري الآلي.", category: "Smart Farming Equipment", categoryAr: "معدات الزراعة الذكية", price: "67,000 ج.م", specifications: ["حساسات إنترنت الأشياء", "تنبيهات موبايل", "تكامل أنظمة"], images: [{ url: IMG.smart }] },
  { name: "طائرة رش زراعية", description: "رش دقيق للمبيدات والمغذيات على مساحات واسعة.", category: "Smart Farming Equipment", categoryAr: "معدات الزراعة الذكية", price: "320,000 ج.م", specifications: ["20 لتر حمولة", "توجيه GPS", "خريطة حقل"], images: [{ url: IMG.smart }] },
  { name: "محلل تربة ذكي", description: "قياس عناصر التربة والرطوبة والحموضة مع توصيات فورية.", category: "Smart Farming Equipment", categoryAr: "معدات الزراعة الذكية", price: "28,000 ج.م", specifications: ["اتصال بلوتوث", "تطبيق موبايل", "تقارير PDF"], images: [{ url: IMG.smart }] },
  { name: "كاميرا مراقبة المحصول", description: "كاميرات لمراقبة الآفات والري من أي مكان.", category: "Smart Farming Equipment", categoryAr: "معدات الزراعة الذكية", price: "15,500 ج.م", specifications: ["رؤية ليلية", "تخزين سحابي", "تنبيه حركة"], images: [{ url: IMG.smart }] },
  { name: "محطة زراعة منزلية", description: "نظام زراعة داخلي للأعشاب والخضروات طوال العام.", category: "Home Growing Systems", categoryAr: "أنظمة الزراعة المنزلية", price: "8,900 ج.م", specifications: ["إضاءة LED", "ري آلي", "8 أواني"], images: [{ url: IMG.home }] },
  { name: "صوبة منزلية 12م²", description: "صوبة شفافة للشتلات والخضروات الموسمية.", category: "Home Growing Systems", categoryAr: "أنظمة الزراعة المنزلية", price: "24,000 ج.م", specifications: ["تهوية", "هيكل مجلفن", "تركيب سهل"], images: [{ url: IMG.home }] },
  { name: "طاولة زراعة مائية", description: "زراعة بدون تربة في مساحات صغيرة.", category: "Home Growing Systems", categoryAr: "أنظمة الزراعة المنزلية", price: "12,500 ج.م", specifications: ["مضخة هادئة", "36 مكان", "مجموعة مغذيات"], images: [{ url: IMG.home }] },
  { name: "عدة زراعة شرفة", description: "أواني وري وتربة للشرفات والسطح.", category: "Home Growing Systems", categoryAr: "أنظمة الزراعة المنزلية", price: "3,200 ج.م", specifications: ["12 وعاء", "ري بالتنقيط", "دليل عربي"], images: [{ url: IMG.home }] },
  { name: "جرار زراعي 75 حصان", description: "جرار متعدد الاستخدامات للحرث والزراعة والنقل.", category: "Agricultural Machinery", categoryAr: "آلات زراعية", price: "1,450,000 ج.م", specifications: ["75 حصان", "دفع رباعي", "نظام رفع قوي"], images: [{ url: IMG.machinery }] },
  { name: "محاريث دوارة 3 شفرات", description: "تجهيز التربة قبل الزراعة بعمق متساوٍ.", category: "Agricultural Machinery", categoryAr: "آلات زراعية", price: "210,000 ج.م", specifications: ["3 شفرات", "قابل للتعديل", "هيكل مقاوم"], images: [{ url: IMG.machinery }] },
  { name: "بذارة هوائية 8 صفوف", description: "زراعة دقيقة للذرة والقمح والفول.", category: "Agricultural Machinery", categoryAr: "آلات زراعية", price: "380,000 ج.م", specifications: ["8 صفوف", "تحكم بالعمق", "خزان كبير"], images: [{ url: IMG.machinery }] },
  { name: "رشاش مبيدات 600 لتر", description: "رش موحد للمحاصيل الحقلية والبساتين.", category: "Agricultural Machinery", categoryAr: "آلات زراعية", price: "165,000 ج.م", specifications: ["600 لتر", "ذراع 12 متر", "خلط آلي"], images: [{ url: IMG.machinery }] }
];

export const seedServices = [
  { name: "استشارات زراعية", description: "تشخيص مشاكل المحصول ووضع خطة علاج ومتابعة ميدانية." },
  { name: "تصميم شبكات الري", description: "دراسة المزرعة وتصميم ري بالتنقيط أو الرش أو المحوري." },
  { name: "حلول الزراعة الذكية", description: "تركيب حساسات ومنصات لمراقبة الحقل عن بعد." },
  { name: "نمذجة ثلاثية الأبعاد للمزارع", description: "نماذج ثلاثية الأبعاد للصوب والمشاريع الزراعية قبل التنفيذ." },
  { name: "تصنيع معدات مخصصة", description: "تصميم وتصنيع قطع ومعدات حسب طلب المزرعة." },
  { name: "التحول الرقمي الزراعي", description: "ربط العمليات الزراعية بأنظمة إدارة وتقارير لحظية." },
  { name: "تحليل التربة والمياه", description: "فحوصات معملية وتوصيات تسميد وري مخصصة." },
  { name: "صيانة المعدات الزراعية", description: "صيانة دورية وطوارئ للجرارات والحصادات ومحطات الضخ." },
  { name: "تدريب المزارعين", description: "ورش عمل ميدانية على الري الحديث ومكافحة الآفات المتكاملة." },
  { name: "إدارة المشاريع الزراعية", description: "إشراف كامل على التأسيس والتشغيل حتى الاستقرار." }
];
