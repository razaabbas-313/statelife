// Static content. Product facts are from the official State Life product pages (read 2026-11-30).
const P = "https://www.statelife.com.pk/en/product/takaful-products/";

export const takafulPlans = [
  {
    id: "savings", name: "Takaful Savings Plan", goal: "Save for the future",
    type: "Shariah-compliant unit-linked",
    desc: "A level-contribution plan that builds a fund over time, with a death benefit based on the participant investment fund or the sum cover, whichever is higher.",
    points: ["Entry age 18–56", "Tenure 10–48 years", "Monthly, quarterly, semi-annual or annual contributions", "Optional riders and 6% indexation option (see official page)"],
    url: P + "takaful-savings-plan",
  },
  {
    id: "child", name: "Takaful Child Education & Marriage Plan", goal: "Plan for children's education",
    type: "Shariah-compliant unit-linked",
    desc: "Designed for accumulating a lump sum for a child's future; future contributions are waived on the participant's death, per plan terms.",
    points: ["Payer entry age 18–57; child age 1–15", "Tenure 10–30 years", "Options if the insured child passes away (see official page)", "Optional riders available"],
    url: P + "takaful-child-education-marriage-plan",
  },
  {
    id: "endowment", name: "Takaful Endowment Plan", goal: "Protection with long-term savings",
    type: "Shariah-compliant bonus-based & unit-linked",
    desc: "Combines protection, savings and investment under Shariah principles, positioned by State Life for goals such as retirement, education, marriage or family protection.",
    points: ["Entry age 18–65", "Tenure 10–57 years", "Death and maturity benefits include declared bonuses, per plan terms", "Optional riders available"],
    url: P + "takaful-endowment-plan",
  },
  {
    id: "golden", name: "Takaful Golden Endowment Plan", goal: "Short payment period",
    type: "Shariah-compliant bonus-based unit-linked family Takaful",
    desc: "State Life describes it as a saving and protection scheme with Takaful coverage of 20 years while contributions are paid for the first 7 years.",
    points: ["Entry age 1–60", "Annual contribution mode", "Term Takaful Rider included; optional Accidental Death Benefit", "Minimum contribution applies (see official page)"],
    url: P + "takaful-golden-endowment-plan",
  },
  {
    id: "platinum", name: "Takaful Platinum Plus", goal: "Short payment period",
    type: "Shariah-compliant family Takaful",
    desc: "A family Takaful plan that combines long-term protection with disciplined saving through a short contribution period: 10 years of coverage, contributions for the first 3 years.",
    points: ["Entry age 1–60", "Annual contribution mode", "Death coverage terms are set out in the official brochure", "Brochure contains the benefit illustrations"],
    url: P + "takaful-platinum-plus-plan",
  },
];

export const articles = [
  {
    id: "a1", tag: "Fundamentals", read: "3 min read",
    title: "Why Family Financial Protection Matters",
    summary: "Household income supports rent, school fees, food and healthcare. Life insurance is one way families plan for the possibility that this income stops unexpectedly.",
    body: [
      "Most households rely on one or two incomes. If that income is interrupted, regular expenses such as rent, utilities, school fees and food do not pause.",
      "Life insurance is a contract in which a policyholder pays contributions or premiums and, if the covered event occurs under the policy terms, a defined benefit is paid to the nominee. It is one tool among others, such as emergency savings.",
      "Before choosing, many people list their dependants, regular monthly expenses and any loans, then ask what they would want protected and for how long.",
    ],
    source: { label: "State Life — Insurance 101 & products", url: "https://www.statelife.com.pk/en" },
  },
  {
    id: "a2", tag: "Education", read: "3 min read",
    title: "Planning for Children's Future Expenses",
    summary: "Education and milestone costs tend to arrive on a known timeline. Starting a regular contribution early is a common way to prepare.",
    body: [
      "Education and marriage expenses usually come at predictable ages, which allows families to plan backwards from a target year.",
      "State Life's Takaful Child Education & Marriage Plan is built around a long-term contribution schedule for a minor, with options on the participant's death, as described on the official product page.",
      "Benefits depend on the plan terms, contribution and fund performance where applicable. Ask for an official illustration to see how a specific plan is structured.",
    ],
    source: { label: "Official product page", url: "https://www.statelife.com.pk/en/product/takaful-products/takaful-child-education-marriage-plan" },
  },
  {
    id: "a3", tag: "Takaful", read: "4 min read",
    title: "Understanding Tayyab Takaful",
    summary: "Takaful is a cooperative arrangement where participants contribute to a common fund to support one another in times of difficulty.",
    body: [
      "State Life describes Takaful as a community-pooling system in which participants contribute their savings into a common fund to help those who need it most in times of financial difficulty.",
      "State Life's Window Takaful Operation is licensed by the Securities and Exchange Commission of Pakistan and uses the trademark “Tayyab”.",
      "The official explanation adds that Takaful operators are mutual or cooperative entities whose goal is community well-being and self-sustaining operations, not high profits.",
    ],
    source: { label: "State Life — Takaful products", url: "https://www.statelife.com.pk/en/productcategory/takaful-products" },
  },
  {
    id: "a4", tag: "Checklist", read: "3 min read",
    title: "Questions to Ask Before Choosing Insurance",
    summary: "A short list of questions that help you compare plans calmly and ask for the right documents.",
    body: [
      "What exactly is covered, for how long, and what are the exclusions?",
      "How long do I need to pay, how much, and what happens if I miss a payment?",
      "Which benefits are guaranteed under the contract and which depend on declared bonuses or fund values?",
      "Can I receive the official brochure and a benefit illustration in writing before I decide?",
      "Is the person advising me clear about who they are and what they are authorised to do?",
    ],
    source: { label: "State Life — official website", url: "https://www.statelife.com.pk/en" },
  },
];

export const faqCategories = ["Basics", "Takaful", "Plans & premiums", "Working together"];

export const faqs = (agentName, official) => [
  // ---- Basics ----
  { cat: "Basics", q: "What is life insurance?", a: "Life insurance is a contract between you and an insurer. You pay premiums, and if the insured event occurs under the policy terms, the insurer pays a defined benefit to your nominee. Different plans add savings or investment features, so the policy document is what defines your cover." },
  { cat: "Basics", q: "Who is a nominee, and why does it matter?", a: "A nominee is the person you name to receive the policy benefit if the insured event occurs. Keeping the nominee's details accurate and up to date helps avoid delays later. Ask for the exact nomination rules in the policy documents." },
  { cat: "Basics", q: "What does “sum assured” mean?", a: "It is the benefit amount a policy is designed to pay under its terms. How it is calculated, and what extra benefits or deductions apply, differs by plan, so always check the official brochure and illustration." },
  { cat: "Basics", q: "What documents are usually needed to apply?", a: "Requirements depend on the plan and the insurer, and can change. Typically an insurer asks for identity details and a completed application, and may ask for medical or financial information for some plans. Confirm the current list with State Life before you start." },
  // ---- Takaful ----
  { cat: "Takaful", q: "What is Tayyab Takaful?", a: `Takaful is described by State Life as a community-pooling system in which participants contribute into a common fund to help those who need it in times of financial difficulty. “Tayyab” is the trademark of State Life's Window Takaful Operation, licensed by the SECP. <a href="${official.takafulCategory}" target="_blank" rel="noopener">Read the official explanation</a>.` },
  { cat: "Takaful", q: "How is Takaful different from conventional insurance?", a: `In broad terms, conventional insurance is a contract between you and the insurer, while Takaful is presented as a cooperative, risk-sharing arrangement where participants contribute to a fund. The exact structure, fund management and surplus treatment are set out in the official Takaful documents, so please read those on <a href="${official.takafulCategory}" target="_blank" rel="noopener">State Life's Takaful pages</a>.` },
  { cat: "Takaful", q: "Which Takaful plans does State Life list?", a: `State Life's Takaful category lists plans such as Takaful Platinum Plus, Takaful Savings, Takaful Child Education & Marriage and Takaful Endowment. Entry ages, tenures and benefits differ, so check each plan on the <a href="${official.takafulCategory}" target="_blank" rel="noopener">official Takaful page</a>.` },
  // ---- Plans & premiums ----
  { cat: "Plans & premiums", q: "How do I request a plan illustration?", a: `Choose a plan you are interested in, then ask ${agentName} (or State Life directly) for the official brochure and benefit illustration. For example, the Takaful Platinum Plus brochure states that its benefit illustrations are inside the brochure. You can also call State Life on <a href="tel:${official.helpline.tel}">${official.helpline.display}</a>.` },
  { cat: "Plans & premiums", q: "How are insurance premiums determined?", a: `Premiums depend on the product and on applicant information such as age, term and sum assured, as set by the insurer. This website does not calculate premiums. Use the <a href="${official.premiumCalculator}" target="_blank" rel="noopener">official State Life premium calculator</a> or request an official illustration.` },
  { cat: "Plans & premiums", q: "What happens if I miss a premium payment?", a: "The consequences depend on the plan: some provide a grace period or options to revive a lapsed policy, others differ. This is set out in the policy terms, so ask for the grace-period and lapse rules for the specific plan before you commit." },
  { cat: "Plans & premiums", q: "Is there a period to review the policy after I receive it?", a: "Many insurers allow a review (sometimes called a “free-look”) period, but the length and conditions are set by the insurer and the plan. Ask State Life or your advisor to point you to this clause in the official documents." },
  { cat: "Plans & premiums", q: "How do I make a claim?", a: `Claim steps and required documents are published by the insurer and depend on the type of claim. Use the official channels: <a href="${official.support}" target="_blank" rel="noopener">State Life support</a> or the helpline <a href="tel:${official.helpline.tel}">${official.helpline.display}</a>.` },
  // ---- Working together ----
  { cat: "Working together", q: "Can I discuss options before deciding?", a: "Yes. A consultation here is a conversation about your goals and questions, not an application. You are never obliged to buy, and you should read the official documents before making any decision." },
  { cat: "Working together", q: `How do I contact ${agentName}?`, a: "Use the consultation form on this page, or the WhatsApp, call and email buttons where contact details are shown. Details marked as placeholders in this demo will be replaced with confirmed ones on the real website." },
  { cat: "Working together", q: "What happens to the details I type into the forms?", a: "On this website the forms only prepare a message that you choose to send yourself, for example on WhatsApp. Nothing you type into them is stored on a server." },
  { cat: "Working together", q: "Where can I verify official State Life information?", a: `On State Life's own website: <a href="${official.site}" target="_blank" rel="noopener">statelife.com.pk</a>. Product pages, brochures, the premium calculator and the helpline <a href="${official.helpline.tel ? "tel:" + official.helpline.tel : "#"}">${official.helpline.display}</a> are listed there.` },
];

export const finder = {
  goals: [
    { id: "protect", label: "Protect My Family", icon: "shield", topic: "Family protection", hint: "Ask how a plan's death benefit and any riders would support your dependants, and for how long." },
    { id: "education", label: "Plan for Children's Education", icon: "cap", topic: "Child education & marriage planning", hint: "Ask about the Takaful Child Education & Marriage Plan: the child entry age, tenure and what happens on the payer's death.", plan: "takaful-child-education-marriage-plan" },
    { id: "save", label: "Save for the Future", icon: "coins", topic: "Long-term savings", hint: "Ask how contributions are allocated, which benefits are fixed and which depend on bonuses or fund values.", plan: "takaful-savings-plan" },
    { id: "retire", label: "Plan for Retirement", icon: "sunset", topic: "Retirement planning", hint: "Ask for long-term plan options and what flexibility exists if your income changes.", plan: "takaful-endowment-plan" },
    { id: "takaful", label: "Explore Takaful", icon: "handshake", topic: "Tayyab Takaful", hint: "Ask how the cooperative model works, who manages the fund and how surplus is treated.", plan: "takaful-platinum-plus-plan" },
  ],
  ages: ["18–25", "26–35", "36–45", "46–55", "56+"],
  budgets: ["Under Rs. 50,000 / year", "Rs. 50,000 – 100,000 / year", "Rs. 100,000 – 250,000 / year", "Over Rs. 250,000 / year", "Not sure yet"],
  contact: ["WhatsApp message", "Phone call", "Email"],
};

// State Life's published stat tiles (www.statelife.com.pk/en, checked 30 Nov 2026). Currency/period not stated on the tiles.
export const stats = [
  { icon: "users", n: 181, suf: "B+", label: "Policy Holder Bonus" },
  { icon: "trend", n: 70, suf: "%", label: "Market Share" },
  { icon: "coins", n: 236, suf: "B+", label: "Claim Payment" },
  { icon: "umbrella", n: 180, suf: "M+", label: "Million Pakistanis Served" },
];

// Official product categories (names/slugs from statelife.com.pk; descriptions are our own short summaries).
export const products = [
  { title: "Empower your Life", slug: "empower-your-life", icon: "trend", text: "Plans for goals like a child's education or wedding, and financial peace of mind after retirement." },
  { title: "Protect your Health", slug: "protect-your-health", icon: "heart", text: "Health plans designed to help with medical costs and emergencies." },
  { title: "Takaful Products", slug: "takaful-products", icon: "moon", text: "Shariah-compliant plans based on a community-pooling, shared-risk model." },
  { title: "Secure Your Family", slug: "secure-your-family", icon: "umbrella", text: "Family protection against health emergencies and accidents." },
  { title: "Insurance Through Banks", slug: "insurance-through-banks", icon: "bank", text: "Protection, savings and investment plans offered through partner banks." },
  { title: "Wealth Management", slug: "wealth-management", icon: "coins", text: "Preserve and grow wealth, with life insurance for asset protection and legacy planning." },
  { title: "Retirement Plans", slug: "retirement-plans", icon: "sunset", text: "Plans aimed at financial security and peace of mind in later life." },
  { title: "Protect your Employees", slug: "protect-your-employees", icon: "briefcase", text: "Corporate and group plans for employers and their teams." },
  { title: "Digital Insurance", slug: "digital-insurance", icon: "laptop", text: "Buy selected policies online with a digital proposal and secure online payment." },
  { title: "Gulf Products", slug: "gulf-products", icon: "globe", text: "Plans for Pakistanis living and working in Gulf countries." },
  { title: "Alpha Insurance", slug: "alpha-insurance", icon: "building", text: "State Life's general-insurance subsidiary, incorporated in 1951." },
];
