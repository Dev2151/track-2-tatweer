// A small dictionary for the main interface. The long-form content (shift
// blurbs, proof statements) stays in the language it was written in, because
// it comes from the data and from the worker.

import { useLanguage } from "./language";

type Dict = Record<string, { en: string; ar: string }>;

const D: Dict = {
  navShifts: { en: "Shifts", ar: "الورديات" },
  navPath: { en: "My path", ar: "مساري" },
  navVerify: { en: "Verify", ar: "التحقق" },
  navPassport: { en: "Passport", ar: "جواز المهارات" },
  findShift: { en: "Find a shift", ar: "ابحث عن وردية" },
  startProof: { en: "Start a proof", ar: "ابدأ إثباتاً" },
  seePassport: { en: "See a passport", ar: "عرض جواز" },
  browseShifts: { en: "Browse shifts", ar: "تصفح الورديات" },
  addProof: { en: "Add a proof", ar: "إضافة إثبات" },
  apply: { en: "Apply", ar: "تقديم" },
  markWorked: { en: "Mark as worked", ar: "تحديد كمنجز" },
  worked: { en: "Worked", ar: "منجز" },
  applied: { en: "Applied", ar: "مقدم" },
  sendToSupervisor: { en: "Send to supervisor", ar: "إرسال للمشرف" },
  speakIt: { en: "Speak it", ar: "تحدث" },
  stopRecording: { en: "Stop recording", ar: "إيقاف التسجيل" },
  clearDraft: { en: "Clear saved draft", ar: "مسح المسودة" },
  openPassport: { en: "Open passport", ar: "فتح الجواز" },
  yourShifts: { en: "your shifts", ar: "وردياتك" },
  openShifts: { en: "Open shifts", ar: "ورديات مفتوحة" },
  searchPlaceholder: { en: "Search role, event or skill", ar: "ابحث عن دور أو فعالية أو مهارة" },
  area: { en: "Area", ar: "المنطقة" },
  type: { en: "Type", ar: "النوع" },
  allAreas: { en: "All areas", ar: "كل المناطق" },
  allTypes: { en: "All types", ar: "كل الأنواع" },
  popular: { en: "Popular", ar: "الأكثر شيوعاً" },
  shown: { en: "shown", ar: "معروض" },
  noShifts: { en: "No shifts match these filters", ar: "لا توجد ورديات مطابقة" },
  clearFilters: { en: "Clear filters", ar: "مسح التصفية" },
  balance: { en: "Balance", ar: "الرصيد" },
  shiftsWord: { en: "shifts", ar: "ورديات" },
  market: { en: "Market", ar: "السوق" },
  howRecordWorks: { en: "How the record works", ar: "كيف يعمل السجل" },
  howRecordWorksBody: {
    en: "After you work a shift, the supervisor gets a request to confirm what you did. That confirmation is what appears on your passport.",
    ar: "بعد أن تعمل وردية، يحصل المشرف على طلب لتأكيد ما فعلته. هذا التأكيد هو ما يظهر في جوازك.",
  },
  myPath: { en: "My path", ar: "مساري" },
  sayWhatYouDid: { en: "Say what you did.", ar: "قل ما فعلته." },
  pickShift: { en: "Pick a shift you worked", ar: "اختر وردية عملتها" },
  skillToProve: { en: "Skill to prove", ar: "المهارة لإثباتها" },
  whatYouDid: { en: "What you did", ar: "ما فعلته" },
  yourLevel: { en: "Your level on this skill", ar: "مستواك في هذه المهارة" },
  supervisorCanChange: {
    en: "The supervisor can change this when they confirm.",
    ar: "يمكن للمشرف تغيير هذا عند التأكيد.",
  },
  newProof: { en: "New proof", ar: "إثبات جديد" },
  proofQueue: { en: "Your proof queue", ar: "قائمة إثباتاتك" },
  confirmedSkills: { en: "Confirmed skills", ar: "المهارات المؤكدة" },
  noSkillsYet: { en: "No confirmed skills yet.", ar: "لا توجد مهارات مؤكدة بعد." },
  noProofsYet: { en: "No proofs yet. Add your first one on the left.", ar: "لا توجد إثباتات بعد. أضف أول إثبات على اليسار." },
  goodStatement: { en: "A good statement", ar: "بيان جيد" },
  goodStatementBody: {
    en: "Name the task, the number and the moment you decided something. Keep it under a minute. The supervisor only needs to recognise the work.",
    ar: "اذكر المهمة والرقم واللحظة التي اتخذت فيها قراراً. ابقِه أقل من دقيقة. المشرف يحتاج فقط إلى التعرف على العمل.",
  },
  viewFullPassport: { en: "View the full passport", ar: "عرض الجواز كاملاً" },
  openPassportBtn: { en: "Open passport", ar: "فتح الجواز" },
  problem: { en: "The problem", ar: "المشكلة" },
  promise: { en: "The promise", ar: "الوعد" },
  problemBody: {
    en: "Event work creates real skills. Then the tent comes down and none of it appears on paper.",
    ar: "العمل في الفعاليات يخلق مهارات حقيقية. ثم يُزال الخيمة ولا يظهر أي شيء على الورق.",
  },
  openShiftsCount: { en: "Open shifts", ar: "ورديات مفتوحة" },
  yourPassport: { en: "Your passport", ar: "جوازك" },
  confirmedSkillsCount: { en: "confirmed skills", ar: "مهارات مؤكدة" },
  waiting: { en: "Waiting", ar: "في الانتظار" },
  proofRequests: { en: "proof requests", ar: "طلبات إثبات" },
  speakVerifyShare: { en: "Speak. Verify. Share.", ar: "تحدث. تحقق. شارك." },
  passportLabel: { en: "Proof-of-work passport", ar: "جواز إثبات العمل" },
  confirmedSkillsOnly: { en: "Confirmed skills only", ar: "المهارات المؤكدة فقط" },
  nothingFilled: {
    en: "Nothing is filled in until a supervisor confirms it",
    ar: "لا شيء يُملأ حتى يؤكد مشرف",
  },
  witnessedNotSelfRated: { en: "Witnessed, not self-rated.", ar: "مشهود، وليس تقييماً ذاتياً." },
  noSkillsYetCard: { en: "No skills yet", ar: "لا توجد مهارات بعد" },
  skillsAppear: {
    en: "Skills appear after a supervisor confirms them",
    ar: "تظهر المهارات بعد أن يؤكد مشرف",
  },
  resetDemo: { en: "Reset demo data", ar: "إعادة تعيين بيانات العرض" },
  language: { en: "Language", ar: "اللغة" },
};

export function useT() {
  const { lang } = useLanguage();
  return (key: keyof typeof D) => D[key]?.[lang] ?? D[key]?.en ?? key;
}
