const T = {
  overview: { en: "Overview", ur: "تعارف" },
  patient: { en: "Patient", ur: "مریض" },
  caregiver: { en: "Caregiver", ur: "نگہبان" },
  doctor: { en: "Doctor", ur: "ڈاکٹر" },
  demo: { en: "60-sec demo", ur: "ڈیمو" },
  assistant: { en: "AI assistant", ur: "اے آئی معاون" },
  today: { en: "Today", ur: "آج" },
  logReading: { en: "Log a reading", ur: "ریڈنگ درج کریں" },
  bloodPressure: { en: "Blood pressure", ur: "بلڈ پریشر" },
  glucose: { en: "Blood sugar", ur: "بلڈ شوگر" },
  save: { en: "Save reading", ur: "محفوظ کریں" },
  medicines: { en: "Medicines", ur: "دوائیں" },
  appointments: { en: "Appointments", ur: "ملاقاتیں" },
  sharing: { en: "Sharing & consent", ur: "شیئرنگ اور اجازت" },
  alerts: { en: "Alerts", ur: "الرٹس" },
  report: { en: "Report", ur: "رپورٹ" },
  taken: { en: "Taken", ur: "لے لی" },
  markTaken: { en: "Mark taken", ur: "لے لی" },
  ask: { en: "Ask about your BP, sugar or medicines…", ur: "اپنی بی پی، شوگر یا دواؤں کے بارے میں پوچھیں…" },
  simulated: { en: "Concept MVP · simulated data · not a medical device", ur: "تصوراتی ایم وی پی · فرضی ڈیٹا · طبی آلہ نہیں" },
} as const;

export type TKey = keyof typeof T;
export const t = (k: TKey, lang: "en" | "ur") => T[k][lang];
