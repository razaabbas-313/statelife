// All wording of the illustration (screen + PDF) in English and Urdu.
// NOTE: have the Urdu proofread by a native speaker before sending to clients.

const num = (n) => Math.round(n).toLocaleString("en-US");
const dateOf = (locale, d) => d.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

const en = {
  code: "en", dir: "ltr",
  money: (n) => "Rs " + num(n),
  date: (d) => dateOf("en-GB", d),
  docTitle: (takaful) => (takaful ? "Takaful Illustration" : "Policy Illustration"),
  person: (title, name) => `${title} ${name}`,
  planName: (plan) => plan.label,
  role: (role) => role,
  preparedFor: "Prepared for", preparedBy: "Prepared by",
  plan: "Plan", age: "Age", years: (n) => `${n} years`,
  sum: "Sum assured", premium: "Annual premium (approx.)",
  spread: (month, day) => `That is about ${month} a month, or ${day} a day (yearly premium divided up, for comparison only).`,
  bonusTitle: "Bonus schedule and maturity", benefits: "Benefits",
  period: "Period", perYear: "Per year x years", amount: "Amount",
  row: (b) => b.label,
  totalBonus: "Total bonuses",
  maturityValue: (year, age) => (year ? `Illustrated maturity value in ${year}, at age ${age}` : "Illustrated maturity value"),
  bonusNote: "Current bonus rates are used. Future bonuses depend on future actuarial valuation and are not guaranteed.",
  noBonus: "Bonus figures are not shown for this plan. Ask your advisor for the official benefit illustration.",
  payGetTitle: "What you pay and what you get", timelineTitle: "Your policy timeline",
  youPay: (n) => `You pay over ${n} years (approx.)`, youGet: "You could receive at maturity",
  point: (p) => p.title, pointWhen: (p) => `${p.year}, age ${p.age}`, caption: (p) => p.caption,
  protection: "Your family's protection",
  onDeath: "On death during the term", onAccident: "On accidental death",
  deathSub: (bonus) => `Sum assured${bonus ? " plus bonuses" : ""}, as per policy terms`,
  accidentSub: (bonus) => `Only with the ADB rider at extra premium${bonus ? " plus bonuses" : ""}`,
  advice: "Ask about the loan facility and automatic premium loan, and read the official policy conditions before you decide.",
  advisor: "Your insurance advisor", phone: "Phone", email: "Email", address: "Address",
};

const PLAN_UR = {
  "03/20": "انڈومنٹ (20 سال)", "03/15": "انڈومنٹ (15 سال)", "03/10": "انڈومنٹ (10 سال)",
  "81/20": "گولڈن انڈومنٹ (20 سال)", PLATINUM: "پلاٹینم (10 سال)",
};
const ROW_UR = {
  band: (b) => `سال ${b.from} سے ${b.to}`,
  terminal: () => "ٹرمینل بونس (میچورٹی پر)",
  loyalty: () => "لائلٹی ٹرمینل بونس (میچورٹی پر)",
  special: () => "ایک بار خصوصی بونس (50%)",
};

const ur = {
  code: "ur", dir: "rtl",
  money: (n) => `${num(n)} روپے`,
  date: (d) => dateOf("ur-PK", d),
  docTitle: (takaful) => (takaful ? "تکافل کا خاکہ" : "پالیسی کا خاکہ"),
  person: (title, name) => `${title === "Ms." ? "محترمہ" : "جناب"} ${name}`,
  planName: (plan) => PLAN_UR[plan.id] || plan.label,
  role: () => "لائف انشورنس اور طیب تکافل ایڈوائزر",
  preparedFor: "برائے", preparedBy: "تیار کردہ",
  plan: "پلان", age: "عمر", years: (n) => `${n} سال`,
  sum: "بیمہ رقم", premium: "سالانہ پریمیم (تقریباً)",
  spread: (month, day) => `یعنی تقریباً ${month} ماہانہ، یا ${day} روزانہ (صرف موازنے کے لیے سالانہ پریمیم کی تقسیم)۔`,
  bonusTitle: "بونس کی تفصیل اور میچورٹی", benefits: "فوائد",
  period: "مدت", perYear: "سالانہ × سال", amount: "رقم",
  row: (b) => (ROW_UR[b.kind] ? ROW_UR[b.kind](b) : b.label),
  totalBonus: "کل بونس",
  maturityValue: (year, age) => (year ? `متوقع میچورٹی رقم: سال ${year}، عمر ${age} سال` : "متوقع میچورٹی رقم"),
  bonusNote: "موجودہ بونس شرح استعمال کی گئی ہے۔ آئندہ بونس مستقبل کی ایکچوریل ویلیویشن پر منحصر ہیں اور ان کی ضمانت نہیں۔",
  noBonus: "اس پلان کے بونس یہاں نہیں دکھائے گئے۔ سرکاری تفصیل کے لیے اپنے ایڈوائزر سے رابطہ کریں۔",
  payGetTitle: "آپ کیا ادا کرتے ہیں اور کیا حاصل کرتے ہیں", timelineTitle: "آپ کی پالیسی کا سفر",
  youPay: (n) => `${n} سال میں آپ کی ادائیگی (تقریباً)`, youGet: "میچورٹی پر متوقع وصولی",
  point: (p) => (p.kind === "today" ? "آج" : p.kind === "maturity" ? "میچورٹی" : `سال ${p.atYear}`),
  pointWhen: (p) => `${p.year}، عمر ${p.age}`,
  caption: (p) => (p.kind === "today" ? "بیمہ تحفظ شروع" : p.kind === "maturity" ? "میچورٹی رقم" : "اب تک بونس"),
  protection: "آپ کے خاندان کا تحفظ",
  onDeath: "مدت کے دوران وفات کی صورت میں", onAccident: "حادثاتی وفات کی صورت میں",
  deathSub: (bonus) => (bonus ? "بیمہ رقم اور بونس، پالیسی کی شرائط کے مطابق" : "بیمہ رقم، پالیسی کی شرائط کے مطابق"),
  accidentSub: () => "صرف اضافی پریمیم پر ADB رائیڈر کے ساتھ",
  advice: "قرض کی سہولت اور آٹومیٹک پریمیم لون کے بارے میں پوچھیں، اور فیصلے سے پہلے پالیسی کی سرکاری شرائط پڑھیں۔",
  advisor: "آپ کے انشورنس ایڈوائزر", phone: "فون", email: "ای میل", address: "پتہ",
};

export const STRINGS = { en, ur };
