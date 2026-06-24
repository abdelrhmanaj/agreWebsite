export const contactPhone = "201020187889";
export const contactEmail = "abdelrhmanaja@gmail.com";

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${contactPhone}?text=${encodeURIComponent(message)}`;
}

export function buildMailUrl(subject, message) {
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

export function buildConsultationMessage(form, images = [], language = "en") {
  const isArabic = language === "ar";
  const labels = isArabic
    ? { name: "الاسم", phone: "رقم الهاتف", email: "البريد الإلكتروني", location: "الموقع", crop: "المحصول", problem: "المشكلة", images: "الصور" }
    : { name: "Name", phone: "Phone", email: "Email", location: "Location", crop: "Crop", problem: "Problem", images: "Images" };

  return [
    `${labels.name}: ${form.name}`,
    `${labels.phone}: ${form.phone}`,
    form.email ? `${labels.email}: ${form.email}` : null,
    `${labels.location}: ${form.location}`,
    `${labels.crop}: ${form.cropType}`,
    `${labels.problem}: ${form.problemDescription}`,
    images.length ? `${labels.images}:\n${images.join("\n")}` : null
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildContactMessage(form, language = "en") {
  const isArabic = language === "ar";
  const labels = isArabic
    ? { name: "الاسم", phone: "رقم الهاتف", email: "البريد الإلكتروني", message: "الرسالة" }
    : { name: "Name", phone: "Phone", email: "Email", message: "Message" };

  return [
    `${labels.name}: ${form.name}`,
    `${labels.phone}: ${form.phone}`,
    form.email ? `${labels.email}: ${form.email}` : null,
    `${labels.message}: ${form.message}`
  ]
    .filter(Boolean)
    .join("\n");
}
