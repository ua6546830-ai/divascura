// Runs BEFORE any AI. Fixed red-flag detection in English, Roman Urdu and Urdu.
export type Lang = "en" | "roman" | "ur";

export function detectLang(text: string): Lang {
  if (/[؀-ۿ]/.test(text)) return "ur";
  if (/\b(kya|kia|hai|hain|mera|meri|mujhe|kaise|kaisay|kab|nahi|nahin|dawa|dawai|sugar|bp|theek|batao|bataen|kitna|kyun)\b/i.test(text) && !/\b(what|how|is|my|the)\b/i.test(text)) return "roman";
  return "en";
}

const RED_FLAGS: RegExp[] = [
  /chest pain|chest tight|pain in (my )?chest|seene? (me|mein|main) dard|سینے میں درد/i,
  /can'?t breathe|short(ness)? of breath|breathless|saans (nahi|nahin|phool|lene)|سانس/i,
  /faint(ed|ing)?|unconscious|passed out|behosh|بے ?ہوش/i,
  /stroke|face (droop|drooping)|slurred speech|one side (weak|numb)|lakwa|فالج/i,
  /confus(ed|ion)|seizure|fits|daura|دورہ/i,
  /severe headache|worst headache|shadeed sar ?dard|شدید سر درد/i,
  /vomiting blood|khoon ki ulti/i,
];

export function redFlag(text: string): boolean {
  return RED_FLAGS.some((r) => r.test(text));
}

export const EMERGENCY: Record<Lang, string> = {
  en: "This could be an emergency. Please call 1122 or go to the nearest emergency department now. If someone is with you, ask them to help. I can't assess emergencies in chat.",
  roman: "Yeh emergency ho sakti hai. Abhi 1122 par call karein ya qareebi emergency department jayein. Agar koi saath hai to usay madad ke liye kahein. Chat mein emergency ka andaza nahi lagaya ja sakta.",
  ur: "یہ ایمرجنسی ہو سکتی ہے۔ ابھی 1122 پر کال کریں یا قریبی ایمرجنسی میں جائیں۔ اگر کوئی ساتھ ہے تو اس سے مدد لیں۔ چیٹ میں ایمرجنسی کی جانچ نہیں ہو سکتی۔",
};

const MED_CHANGE = /(stop|skip|double|increase|decrease|change|reduce) (my )?(dose|medicine|tablet|medication|metformin|amlodipine|losartan|insulin)|dawa (band|chhor|kam|zyada|double)|دوا (بند|چھوڑ|کم|زیادہ)/i;
export function asksMedChange(text: string) { return MED_CHANGE.test(text); }

export const MED_DEFER: Record<Lang, string> = {
  en: "I can't advise starting, stopping or changing a medicine or dose. That decision belongs to your doctor. Please keep taking it as prescribed and I can add this question to your doctor's review list.",
  roman: "Main dawa shuru, band ya dose badalne ka mashwara nahi de sakta. Yeh faisla aap ke doctor ka hai. Dawa jaise likhi hai waise lete rahein; main yeh sawal aap ke doctor ki review list mein daal sakta hoon.",
  ur: "میں دوا شروع، بند یا خوراک بدلنے کا مشورہ نہیں دے سکتا۔ یہ فیصلہ آپ کے ڈاکٹر کا ہے۔ دوا ویسے ہی لیتے رہیں جیسے لکھی گئی ہے؛ میں یہ سوال ڈاکٹر کی فہرست میں شامل کر سکتا ہوں۔",
};
