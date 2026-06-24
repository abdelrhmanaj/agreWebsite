import Engineer from "../models/Engineer.js";

const keywordMap = [
  { specialization: "Plant Diseases", terms: ["disease", "pest", "spots", "fungus", "مرض", "آفة", "فطر"] },
  { specialization: "Soil Analysis", terms: ["soil", "salinity", "fertility", "تربة", "ملوحة"] },
  { specialization: "Irrigation Systems", terms: ["irrigation", "water", "drip", "ري", "مياه"] },
  { specialization: "Greenhouses", terms: ["greenhouse", "بيت محمي", "صوبة"] },
  { specialization: "Fruit Crops", terms: ["fruit", "citrus", "mango", "فاكهة", "موالح"] },
  { specialization: "Vegetable Crops", terms: ["vegetable", "tomato", "potato", "خضار", "طماطم"] },
  { specialization: "Smart Agriculture", terms: ["sensor", "automation", "iot", "smart", "حساس", "ذكي"] }
];

export function detectSpecialization(text) {
  const normalized = text.toLowerCase();
  return keywordMap.find((item) => item.terms.some((term) => normalized.includes(term)))?.specialization || "Smart Agriculture";
}

export async function matchEngineer({ problemDescription, cropType }) {
  const specialization = detectSpecialization(`${cropType} ${problemDescription}`);
  const engineer = await Engineer.findOne({ specialization, availabilityStatus: "available" })
    .sort({ rating: -1, yearsOfExperience: -1 })
    .populate("user", "name email phone avatar");
  return { specialization, engineer };
}
